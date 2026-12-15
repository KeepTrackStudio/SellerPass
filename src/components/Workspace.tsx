"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import AiPanel from "./AiPanel";
import MappingPanel from "./MappingPanel";
import MarketSettings from "./MarketSettings";
import PreviewTable from "./PreviewTable";
import Uploader from "./Uploader";
import { copy, fill } from "../lib/copy";
import { downloadWorkbook } from "../lib/export";
import type { Locale } from "../lib/i18n";
import { autoMap, missingRequired } from "../lib/mapping";
import { formatMoney, formatNumber } from "../lib/money";
import { readSpreadsheetFile } from "../lib/parse";
import { DEFAULT_RATES, DEFAULT_RATES_EN } from "../lib/pricing";
import { defaultPresetFor, getPreset, type PresetId } from "../lib/presets";
import { forbiddenDefaults } from "../lib/sanitize";
import { sampleTable } from "../lib/sample";
import { buildProducts, summarize } from "../lib/transform";
import type {
  CanonicalKey,
  Currency,
  Mapping,
  OptimizeMode,
  OptimizeResponse,
  OptimizeStatus,
  PriceSettings,
  SourceTable,
} from "../lib/types";

function initialSettings(locale: Locale): PriceSettings {
  if (locale === "en") {
    return {
      currency: "USD",
      rates: { ...DEFAULT_RATES_EN },
      sellCurrency: "USD",
      marginRate: 0.35,
      feeRate: 0.15,
      baseShipping: 4.9,
      useSheetShipping: true,
      rounding: "round100",
    };
  }
  return {
    currency: "CNY",
    rates: { ...DEFAULT_RATES },
    sellCurrency: "KRW",
    marginRate: 0.3,
    feeRate: 0.11,
    baseShipping: 3000,
    useSheetShipping: true,
    rounding: "floor100",
  };
}

const EMPTY_TABLE: SourceTable = { headers: [], rows: [] };

export default function Workspace({ locale = "ko" }: { locale?: Locale }) {
  const t = copy(locale).workspace;
  const [table, setTable] = useState<SourceTable | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [mapping, setMapping] = useState<Mapping>({});
  const [scores, setScores] = useState<Partial<Record<CanonicalKey, number>>>({});
  const [presetId, setPresetId] = useState<PresetId>(defaultPresetFor(locale));
  const [settings, setSettings] = useState<PriceSettings>(initialSettings(locale));
  const [forbiddenText, setForbiddenText] = useState(forbiddenDefaults(locale).join("\n"));
  const [overrides, setOverrides] = useState<Record<number, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [aiAvailable, setAiAvailable] = useState<boolean | null>(null);
  const [aiModel, setAiModel] = useState("gemini-2.5-flash");
  const [aiStatus, setAiStatus] = useState<"idle" | "running" | "done" | "error">("idle");
  const [aiMode, setAiMode] = useState<OptimizeMode | null>(null);
  const [aiMessage, setAiMessage] = useState<string | null>(null);

  const preset = getPreset(presetId);
  const nameLimit = preset.nameLimit;
  const sellCurrency: Currency = settings.sellCurrency ?? "KRW";

  const forbidden = useMemo(
    () =>
      forbiddenText
        .split(/[\n,]/)
        .map((word) => word.trim())
        .filter((word) => word.length > 0),
    [forbiddenText]
  );

  useEffect(() => {
    let cancelled = false;
    fetch("/api/optimize")
      .then((response) => response.json())
      .then((data: OptimizeStatus) => {
        if (cancelled) return;
        setAiAvailable(Boolean(data.aiAvailable));
        if (data.model) setAiModel(data.model);
      })
      .catch(() => {
        if (!cancelled) setAiAvailable(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const products = useMemo(() => {
    if (!table) return [];
    return buildProducts(table, mapping, settings, {
      limit: nameLimit,
      forbidden,
      overrides,
      locale,
    });
  }, [table, mapping, settings, nameLimit, forbidden, overrides, locale]);

  const stats = useMemo(() => summarize(products), [products]);
  const missing = useMemo(() => missingRequired(mapping), [mapping]);
  const residualCjk = useMemo(
    () => products.filter((product) => /[\u3400-\u9fff]/.test(product.name)).length,
    [products]
  );

  const applyTable = useCallback((next: SourceTable) => {
    setTable(next);
    const result = autoMap(next.headers);
    setMapping(result.mapping);
    setScores(result.scores);
    setOverrides({});
    setAiStatus("idle");
    setAiMode(null);
    setAiMessage(null);
    setError(null);
  }, []);

  const handleFile = useCallback(
    async (picked: File) => {
      setBusy(true);
      setError(null);
      try {
        const next = await readSpreadsheetFile(picked);
        if (next.rows.length === 0) {
          setError(t.readFail);
          return;
        }
        setFile(picked);
        applyTable(next);
      } catch (caught) {
        const detail = caught instanceof Error ? caught.message : String(caught);
        setError(`${t.parseFail} (${detail})`);
      } finally {
        setBusy(false);
      }
    },
    [applyTable, t.readFail, t.parseFail]
  );

  const handleSheet = useCallback(
    async (sheetName: string) => {
      if (!file) return;
      setBusy(true);
      try {
        const next = await readSpreadsheetFile(file, sheetName);
        applyTable(next);
      } catch (caught) {
        setError(`${t.sheetFail} (${String(caught)})`);
      } finally {
        setBusy(false);
      }
    },
    [applyTable, file, t.sheetFail]
  );

  const handleSample = useCallback(() => {
    const sample = sampleTable(locale);
    setFile(null);
    applyTable({ ...sample, rows: sample.rows.map((row) => [...row]) });
    setToast(t.sampleLoaded);
  }, [applyTable, locale, t.sampleLoaded]);

  const handleReset = useCallback(() => {
    setTable(null);
    setFile(null);
    setMapping({});
    setScores({});
    setOverrides({});
    setError(null);
    setAiStatus("idle");
    setAiMode(null);
    setAiMessage(null);
  }, []);

  const handleMappingChange = useCallback((key: CanonicalKey, index: number | null) => {
    setMapping((prev) => ({ ...prev, [key]: index }));
    setScores((prev) => ({ ...prev, [key]: 0 }));
  }, []);

  const handleAutoMap = useCallback(() => {
    if (!table) return;
    const result = autoMap(table.headers);
    setMapping(result.mapping);
    setScores(result.scores);
    setToast(t.remapped);
  }, [table, t.remapped]);

  const handleOptimize = useCallback(async () => {
    if (!table || products.length === 0) return;
    const targets = products.slice(0, 50);
    setAiStatus("running");
    setAiMessage(null);
    try {
      const response = await fetch("/api/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: targets.map((product) => ({
            id: String(product.no),
            title: product.rawName,
            options: product.options,
          })),
          limit: nameLimit,
          forbidden,
          locale,
        }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? `${t.optimizeRequestFail} (${response.status})`);
      }
      const data = (await response.json()) as OptimizeResponse;
      const next: Record<number, string> = {};
      for (const result of data.results) {
        next[Number(result.id) - 1] = result.name;
      }
      setOverrides(next);
      setAiMode(data.mode);
      setAiStatus("done");
      setAiMessage(
        data.message ?? (data.mode === "gemini" ? t.optimizeDoneGemini : null)
      );
      if (data.model) setAiModel(data.model);
    } catch (caught) {
      setAiStatus("error");
      setAiMode(null);
      setAiMessage(
        `${t.optimizeFail} (${caught instanceof Error ? caught.message : String(caught)})`
      );
    }
  }, [forbidden, locale, nameLimit, products, table, t]);

  const handleDownload = useCallback(() => {
    if (products.length === 0) return;
    try {
      const fileName = downloadWorkbook(products, preset, {
        settings: {
          currency: settings.currency,
          rate: settings.rates[settings.currency],
          marginRate: settings.marginRate,
          feeRate: settings.feeRate,
          baseShipping: settings.baseShipping,
          useSheetShipping: settings.useSheetShipping,
          rounding: settings.rounding,
        },
        roundingMode: settings.rounding,
        sellCurrency,
        locale,
        fileName: table?.fileName,
        generatedAt: new Date(),
      });
      setToast(`${fileName} — ${t.downloadDone}`);
    } catch (caught) {
      setToast(
        `${t.downloadFail} (${caught instanceof Error ? caught.message : String(caught)})`
      );
    }
  }, [preset, products, settings, table, sellCurrency, locale, t]);

  const canDownload = products.length > 0 && missing.length === 0;

  return (
    <div className="space-y-3 pb-28">
      <Uploader
        table={table}
        file={file}
        busy={busy}
        error={error}
        locale={locale}
        onFile={handleFile}
        onSheet={handleSheet}
        onSample={handleSample}
        onReset={handleReset}
      />

      {table && (
        <>
          {missing.length > 0 && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
              {t.missingPrefix}
              <strong>
                {missing
                  .map((key) => (key === "name" ? t.missingName : t.missingPrice))
                  .join(", ")}
              </strong>
              {t.missingSuffix}
            </div>
          )}

          <MarketSettings
            presetId={presetId}
            onPreset={setPresetId}
            settings={settings}
            onSettings={setSettings}
            forbiddenText={forbiddenText}
            onForbiddenText={setForbiddenText}
            nameLimit={nameLimit}
            presetNote={preset.note}
            locale={locale}
          />

          <MappingPanel
            headers={table.headers}
            mapping={mapping}
            scores={scores}
            missing={missing}
            locale={locale}
            onChange={handleMappingChange}
            onAuto={handleAutoMap}
          />

          <AiPanel
            available={aiAvailable}
            model={aiModel}
            status={aiStatus}
            mode={aiMode}
            message={aiMessage}
            optimizedCount={Object.keys(overrides).length}
            totalCount={products.length}
            residualCjk={residualCjk}
            disabled={products.length === 0}
            locale={locale}
            onRun={handleOptimize}
            onReset={() => {
              setOverrides({});
              setAiStatus("idle");
              setAiMode(null);
              setAiMessage(null);
            }}
          />

          <PreviewTable
            products={products}
            nameLimit={nameLimit}
            locale={locale}
            sellCurrency={sellCurrency}
          />
        </>
      )}

      {toast && (
        <div className="fixed bottom-24 left-1/2 z-50 w-[min(92vw,32rem)] -translate-x-1/2 rounded-xl border border-white/15 bg-slate-900/95 px-4 py-3 text-center text-xs text-slate-100 shadow-2xl">
          {toast}
        </div>
      )}

      {products.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-slate-950/90 backdrop-blur">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-400">
              <span>
                {t.total}{" "}
                <strong className="text-slate-100">{formatNumber(stats.total, locale)}</strong>
                {t.totalUnit}
              </span>
              <span>
                {t.warning} <strong className="text-amber-300">{stats.flagged}</strong>
                {t.totalUnit}
              </span>
              <span>
                {t.avgPrice}{" "}
                <strong className="text-emerald-300">
                  {formatMoney(stats.avgPrice, locale, sellCurrency)}
                </strong>
              </span>
              <span className="hidden sm:inline">
                {t.avgMargin}{" "}
                <strong className="text-slate-200">
                  {(stats.avgMarginRate * 100).toFixed(1)}%
                </strong>
              </span>
            </div>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!canDownload}
              className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-emerald-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400 disabled:shadow-none"
            >
              {locale === "en"
                ? `${preset.short} ${t.downloadSuffix}`.trim()
                : `${preset.short} ${t.download}`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
