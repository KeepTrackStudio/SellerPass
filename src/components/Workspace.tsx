"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import AiPanel from "./AiPanel";
import MappingPanel from "./MappingPanel";
import MarketSettings from "./MarketSettings";
import PreviewTable from "./PreviewTable";
import Uploader from "./Uploader";
import { downloadWorkbook } from "../lib/export";
import { autoMap, missingRequired } from "../lib/mapping";
import { readSpreadsheetFile } from "../lib/parse";
import { DEFAULT_RATES, ROUNDING_LABEL } from "../lib/pricing";
import { getPreset, type PresetId } from "../lib/presets";
import { DEFAULT_FORBIDDEN_WORDS } from "../lib/sanitize";
import { SAMPLE_TABLE } from "../lib/sample";
import { buildProducts, summarize } from "../lib/transform";
import type {
  CanonicalKey,
  Mapping,
  OptimizeMode,
  OptimizeResponse,
  OptimizeStatus,
  PriceSettings,
  SourceTable,
} from "../lib/types";

const won = new Intl.NumberFormat("ko-KR");

const INITIAL_SETTINGS: PriceSettings = {
  currency: "CNY",
  rates: { ...DEFAULT_RATES },
  marginRate: 0.3,
  feeRate: 0.11,
  baseShipping: 3000,
  useSheetShipping: true,
  rounding: "floor100",
};

export default function Workspace() {
  const [table, setTable] = useState<SourceTable | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [mapping, setMapping] = useState<Mapping>({});
  const [scores, setScores] = useState<Partial<Record<CanonicalKey, number>>>({});
  const [presetId, setPresetId] = useState<PresetId>("smartstore");
  const [settings, setSettings] = useState<PriceSettings>(INITIAL_SETTINGS);
  const [forbiddenText, setForbiddenText] = useState(
    DEFAULT_FORBIDDEN_WORDS.join("\n")
  );
  const [overrides, setOverrides] = useState<Record<number, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [aiAvailable, setAiAvailable] = useState<boolean | null>(null);
  const [aiModel, setAiModel] = useState("gemini-2.5-flash");
  const [aiStatus, setAiStatus] = useState<"idle" | "running" | "done" | "error">(
    "idle"
  );
  const [aiMode, setAiMode] = useState<OptimizeMode | null>(null);
  const [aiMessage, setAiMessage] = useState<string | null>(null);

  const preset = getPreset(presetId);
  const nameLimit = preset.nameLimit;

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
    });
  }, [table, mapping, settings, nameLimit, forbidden, overrides]);

  const stats = useMemo(() => summarize(products), [products]);
  const missing = useMemo(() => missingRequired(mapping), [mapping]);
  const residualCjk = useMemo(
    () =>
      products.filter(
        (product) => product.optimized && /[\u3400-\u9fff]/.test(product.name)
      ).length,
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
          setError("파일에서 데이터 행을 찾지 못했습니다. 첫 줄이 헤더인지 확인해 주세요.");
          return;
        }
        setFile(picked);
        applyTable(next);
      } catch (caught) {
        const detail = caught instanceof Error ? caught.message : String(caught);
        setError(`파일을 읽지 못했습니다. (${detail})`);
      } finally {
        setBusy(false);
      }
    },
    [applyTable]
  );

  const handleSheet = useCallback(
    async (sheetName: string) => {
      if (!file) return;
      setBusy(true);
      try {
        const next = await readSpreadsheetFile(file, sheetName);
        applyTable(next);
      } catch (caught) {
        setError(`시트를 읽지 못했습니다. (${String(caught)})`);
      } finally {
        setBusy(false);
      }
    },
    [applyTable, file]
  );

  const handleSample = useCallback(() => {
    setFile(null);
    applyTable({ ...SAMPLE_TABLE, rows: SAMPLE_TABLE.rows.map((row) => [...row]) });
    setToast("샘플 상품 10건을 불러왔습니다. 설정을 바꾸면 결과가 바로 갱신됩니다.");
  }, [applyTable]);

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

  const handleMappingChange = useCallback(
    (key: CanonicalKey, index: number | null) => {
      setMapping((prev) => ({ ...prev, [key]: index }));
      setScores((prev) => ({ ...prev, [key]: 0 }));
    },
    []
  );

  const handleAutoMap = useCallback(() => {
    if (!table) return;
    const result = autoMap(table.headers);
    setMapping(result.mapping);
    setScores(result.scores);
    setToast("헤더 이름을 다시 읽어 자동 매핑했습니다.");
  }, [table]);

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
        }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(data.error ?? `요청 실패 (${response.status})`);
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
        data.message ??
          (data.mode === "gemini"
            ? "Gemini로 상품명을 최적화했습니다."
            : null)
      );
      if (data.model) setAiModel(data.model);
    } catch (caught) {
      setAiStatus("error");
      setAiMode(null);
      setAiMessage(
        `상품명 최적화에 실패했습니다. (${caught instanceof Error ? caught.message : String(caught)})`
      );
    }
  }, [forbidden, nameLimit, products, table]);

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
          rounding: ROUNDING_LABEL[settings.rounding],
        },
        fileName: table?.fileName,
        generatedAt: new Date(),
      });
      setToast(`${fileName} 파일을 만들었습니다. 다운로드 폴더를 확인해 주세요.`);
    } catch (caught) {
      setToast(
        `엑셀 생성에 실패했습니다. (${caught instanceof Error ? caught.message : String(caught)})`
      );
    }
  }, [preset, products, settings, table]);

  const canDownload = products.length > 0 && missing.length === 0;

  return (
    <div className="space-y-3 pb-28">
      <Uploader
        table={table}
        file={file}
        busy={busy}
        error={error}
        onFile={handleFile}
        onSheet={handleSheet}
        onSample={handleSample}
        onReset={handleReset}
      />

      {table && (
        <>
          {missing.length > 0 && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
              필수 항목이 매핑되지 않았습니다:{" "}
              <strong>{missing.map((key) => (key === "name" ? "상품명" : "원가")).join(", ")}</strong>
              . 아래 컬럼 매핑에서 직접 지정해 주세요.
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
          />

          <MappingPanel
            headers={table.headers}
            mapping={mapping}
            scores={scores}
            missing={missing}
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
            onRun={handleOptimize}
            onReset={() => {
              setOverrides({});
              setAiStatus("idle");
              setAiMode(null);
              setAiMessage(null);
            }}
          />

          <PreviewTable products={products} nameLimit={nameLimit} />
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
                총 <strong className="text-slate-100">{stats.total}</strong>건
              </span>
              <span>
                경고 <strong className="text-amber-300">{stats.flagged}</strong>건
              </span>
              <span>
                평균 판매가{" "}
                <strong className="text-emerald-300">
                  {won.format(stats.avgPrice)}원
                </strong>
              </span>
              <span className="hidden sm:inline">
                평균 마진율{" "}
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
              {preset.short} 양식 .xlsx 다운로드
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
