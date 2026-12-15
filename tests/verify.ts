/**
 * SellerPass 변환 파이프라인 검증.
 * 실행: npm test  (tsx tests/verify.ts)
 *
 * 실제 샘플 CSV → 파싱 → 자동 매핑 → 정제 → 판매가 → .xlsx 생성 → 다시 파싱
 * 순서로, 브라우저에서 돌 코드를 Node 에서 그대로 돌려 확인한다.
 */
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import * as XLSX from "xlsx";

import { GET, POST } from "../src/app/api/optimize/route";
import { buildWorkbook, buildExportRows, workbookToBuffer } from "../src/lib/export";
import { autoMap, missingRequired } from "../src/lib/mapping";
import {
  parseDelimitedText,
  readWorkbookBuffer,
  tableFromAoA,
} from "../src/lib/parse";
import {
  DEFAULT_RATES,
  applyRounding,
  computePricing,
  detectCurrency,
  parseAmount,
} from "../src/lib/pricing";
import { getPreset } from "../src/lib/presets";
import { optimizeByRules } from "../src/lib/rule-engine";
import { DEFAULT_FORBIDDEN_WORDS, sanitizeProductName } from "../src/lib/sanitize";
import { SAMPLE_TABLE, sampleAsCsv } from "../src/lib/sample";
import { buildProducts, summarize } from "../src/lib/transform";
import type { PriceSettings } from "../src/lib/types";

let passed = 0;
function check(name: string, fn: () => void | Promise<void>): Promise<void> {
  return Promise.resolve()
    .then(fn)
    .then(() => {
      passed += 1;
      console.log(`  ✓ ${name}`);
    })
    .catch((error) => {
      console.error(`  ✗ ${name}`);
      throw error;
    });
}

const SETTINGS: PriceSettings = {
  currency: "CNY",
  rates: { ...DEFAULT_RATES },
  marginRate: 0.3,
  feeRate: 0.1,
  baseShipping: 3000,
  useSheetShipping: true,
  rounding: "floor100",
};

const outDir = resolve(process.cwd(), "tests", "output");
mkdirSync(outDir, { recursive: true });

async function main() {
  console.log("\n[1] 파일 파싱");
  await check("BOM·따옴표·줄바꿈이 있는 CSV 를 정확히 나눈다", () => {
    const csv = '\uFEFF상품명,가격\n"무선 이어폰, 화이트",129\n"설명\n둘째줄",200';
    const rows = parseDelimitedText(csv);
    assert.equal(rows.length, 3);
    assert.deepEqual(rows[0], ["상품명", "가격"]);
    assert.equal(rows[1][0], "무선 이어폰, 화이트");
    assert.equal(rows[2][0], "설명\n둘째줄");
  });

  await check("탭 구분 파일도 구분자를 자동 감지한다", () => {
    const rows = parseDelimitedText("a\tb\n1\t2");
    assert.deepEqual(rows, [
      ["a", "b"],
      ["1", "2"],
    ]);
  });

  await check("헤더가 없는 표는 컬럼1..N 으로 채운다", () => {
    const table = tableFromAoA([
      [1, 2],
      [3, 4],
    ]);
    assert.deepEqual(table.headers, ["컬럼1", "컬럼2"]);
    assert.equal(table.rows.length, 2);
  });

  await check("샘플 CSV 를 왕복해도 값이 유지된다", () => {
    const table = tableFromAoA(parseDelimitedText(sampleAsCsv() + "\r\n"), {
      fileName: "sample.csv",
    });
    assert.equal(table.headers.length, SAMPLE_TABLE.headers.length);
    assert.equal(table.rows.length, 10);
    assert.equal(table.rows[0][0], SAMPLE_TABLE.rows[0][0]);
    assert.equal(table.rows[6][0], SAMPLE_TABLE.rows[6][0]);
  });

  await check("XLSX 로 저장한 표를 다시 읽는다", () => {
    const sheet = XLSX.utils.aoa_to_sheet([SAMPLE_TABLE.headers, ...SAMPLE_TABLE.rows]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, "상품수집");
    const buffer = XLSX.write(workbook, { type: "array", bookType: "xlsx" }) as ArrayBuffer;
    const table = readWorkbookBuffer(buffer, "upload.xlsx");
    assert.equal(table.sheetName, "상품수집");
    assert.equal(table.rows.length, 10);
    assert.equal(table.headers[0], "标题(Title)");
  });

  console.log("\n[2] 컬럼 자동 매핑");
  await check("중국어 헤더 10개를 표준 필드로 매핑한다", () => {
    const { mapping, matched } = autoMap(SAMPLE_TABLE.headers);
    assert.equal(mapping.name, 0);
    assert.equal(mapping.price, 1);
    assert.equal(mapping.shipping, 2);
    assert.equal(mapping.option, 3);
    assert.equal(mapping.image, 4);
    assert.equal(mapping.detailUrl, 5);
    assert.equal(mapping.brand, 6);
    assert.equal(mapping.category, 7);
    assert.equal(mapping.stock, 8);
    assert.equal(mapping.code, 9);
    assert.deepEqual(missingRequired(mapping), []);
    assert.ok(matched.length >= 10);
  });

  await check("영문 헤더도 매핑한다", () => {
    const { mapping } = autoMap([
      "Product Name",
      "Price (USD)",
      "Shipping Fee",
      "Image URL",
      "SKU",
      "Brand",
      "Qty",
    ]);
    assert.equal(mapping.name, 0);
    assert.equal(mapping.price, 1);
    assert.equal(mapping.shipping, 2);
    assert.equal(mapping.image, 3);
    assert.equal(mapping.code, 4);
    assert.equal(mapping.brand, 5);
    assert.equal(mapping.stock, 6);
  });

  await check("매핑이 안 되는 파일은 필수 항목 누락을 알린다", () => {
    const { mapping } = autoMap(["메모", "비고"]);
    assert.deepEqual(missingRequired(mapping), ["name", "price"]);
  });

  console.log("\n[3] 금액·통화·마진 계산");
  await check("통화 표기가 섞인 금액을 숫자로 읽는다", () => {
    assert.equal(parseAmount("¥1,299.00"), 1299);
    assert.equal(parseAmount("US $25.99"), 25.99);
    assert.equal(parseAmount("1,980日元"), 1980);
    assert.equal(parseAmount("39.9元"), 39.9);
    assert.equal(parseAmount(""), null);
    assert.equal(parseAmount("품절"), null);
  });

  await check("값에서 통화를 구분한다", () => {
    assert.equal(detectCurrency("US $189.50"), "USD");
    assert.equal(detectCurrency("1,980日元"), "JPY");
    assert.equal(detectCurrency("￥68.80"), "CNY");
    assert.equal(detectCurrency("$9.99"), "USD");
    assert.equal(detectCurrency("12,000원"), "KRW");
  });

  await check("판매가·마진이 식대로 계산된다", () => {
    const result = computePricing({
      cost: 100,
      currencyInValue: "CNY",
      sheetShipping: 10,
      settings: { ...SETTINGS, rounding: "floor100" },
    });
    // 원가 100*195 = 19,500 / 배송 10*195 = 1,950
    assert.equal(result.costKRW, 19500);
    assert.equal(result.shippingKRW, 1950);
    // (19500+1950)/0.6 = 35,750 → 100원 절사 35,700
    assert.equal(result.sellingPrice, 35700);
    // 35,700*0.9 - 21,450 = 10,680
    assert.equal(result.marginKRW, 10680);
    assert.ok(Math.abs(result.marginRate - 10680 / 35700) < 1e-9);
  });

  await check("반올림 모드가 적용된다", () => {
    assert.equal(applyRounding(35750, "none"), 35750);
    assert.equal(applyRounding(35750, "floor10"), 35750);
    assert.equal(applyRounding(35755, "floor10"), 35750);
    assert.equal(applyRounding(35750, "floor100"), 35700);
    assert.equal(applyRounding(35750, "round100"), 35800);
  });

  await check("원가가 없거나 수수료+마진이 100%면 경고하고 0원 처리", () => {
    const noCost = computePricing({
      cost: null,
      currencyInValue: null,
      sheetShipping: null,
      settings: SETTINGS,
    });
    assert.equal(noCost.sellingPrice, 0);
    assert.ok(noCost.warnings.some((warning) => warning.kind === "price"));

    const impossible = computePricing({
      cost: 10,
      currencyInValue: "CNY",
      sheetShipping: null,
      settings: { ...SETTINGS, marginRate: 0.7, feeRate: 0.3 },
    });
    assert.equal(impossible.sellingPrice, 0);
  });

  console.log("\n[4] 상품명 정제");
  await check("금지어·특수문자·과다 공백을 지우고 경고를 남긴다", () => {
    const result = sanitizeProductName("★★ 최저가  무선  이어폰!!! ★★", {
      limit: 100,
      forbidden: DEFAULT_FORBIDDEN_WORDS,
    });
    assert.ok(!result.value.includes("최저가"));
    assert.ok(!/[★!]/.test(result.value));
    assert.ok(!result.value.includes("  "));
    const kinds = result.warnings.map((warning) => warning.kind);
    assert.ok(kinds.includes("forbidden"));
    assert.ok(kinds.includes("special"));
    assert.ok(kinds.includes("space"));
  });

  await check("길이 초과분을 잘라내고 경고한다", () => {
    const long = "가".repeat(150);
    const result = sanitizeProductName(long, {
      limit: 100,
      forbidden: DEFAULT_FORBIDDEN_WORDS,
    });
    assert.equal(result.value.length, 100);
    assert.ok(result.warnings.some((warning) => warning.kind === "length"));
  });

  await check("중복 단어를 한 번만 남긴다", () => {
    const result = sanitizeProductName("무선 무선 이어폰", {
      limit: 100,
      forbidden: DEFAULT_FORBIDDEN_WORDS,
    });
    assert.equal(result.value, "무선 이어폰");
    assert.ok(result.warnings.some((warning) => warning.kind === "duplicate"));
  });

  console.log("\n[5] 샘플 10건 변환");
  const mapping = autoMap(SAMPLE_TABLE.headers).mapping;
  const products = buildProducts(SAMPLE_TABLE, mapping, SETTINGS, {
    limit: 100,
    forbidden: DEFAULT_FORBIDDEN_WORDS,
  });

  await check("10행이 모두 상품으로 변환된다", () => {
    assert.equal(products.length, 10);
    assert.equal(products[0].no, 1);
    assert.ok(products.every((product) => product.name.length > 0));
  });

  await check("통화가 다른 행을 각자의 환율로 환산한다", () => {
    const usd = products[1];
    assert.equal(usd.currency, "USD");
    assert.equal(usd.costKRW, Math.round(189.5 * DEFAULT_RATES.USD));
    const jpy = products[8];
    assert.equal(jpy.currency, "JPY");
    assert.equal(jpy.costKRW, Math.round(1980 * DEFAULT_RATES.JPY));
  });

  await check("긴 상품명은 제한 길이로 잘리고 경고가 붙는다", () => {
    const longRow = products[6];
    assert.ok(longRow.name.length <= 100);
    assert.ok(longRow.warnings.some((warning) => warning.kind === "length"));
  });

  await check("재고가 비어 있으면 100으로 채우고 알린다", () => {
    const blankStock = products[9];
    assert.equal(blankStock.stock, 100);
    assert.ok(blankStock.warnings.some((warning) => warning.kind === "missing"));
  });

  await check("요약 통계가 계산된다", () => {
    const summary = summarize(products);
    assert.equal(summary.total, 10);
    assert.ok(summary.flagged >= 1);
    assert.ok(summary.avgPrice > 0);
  });

  console.log("\n[6] 마켓 양식 .xlsx 생성·재파싱");
  for (const presetId of ["smartstore", "coupang", "generic"] as const) {
    await check(`${presetId} 양식 워크북을 만들고 열 순서를 다시 읽어 확인`, () => {
      const preset = getPreset(presetId);
      const rows = buildExportRows(products, preset);
      assert.equal(rows.length, products.length);
      assert.equal(rows[0].length, preset.columns.length);

      const workbook = buildWorkbook(products, preset, {
        settings: {
          currency: SETTINGS.currency,
          rate: SETTINGS.rates[SETTINGS.currency],
          marginRate: SETTINGS.marginRate,
          feeRate: SETTINGS.feeRate,
          baseShipping: SETTINGS.baseShipping,
          useSheetShipping: SETTINGS.useSheetShipping,
          rounding: SETTINGS.rounding,
        },
        fileName: "sample_taobao_10items.csv",
        generatedAt: new Date("2026-12-15T00:00:00Z"),
      });
      const buffer = workbookToBuffer(workbook);
      const readBack = XLSX.read(buffer, { type: "array" });
      assert.deepEqual(readBack.SheetNames, ["상품등록", "정제 리포트", "안내"]);

      const sheet = XLSX.utils.sheet_to_json<unknown[]>(
        readBack.Sheets["상품등록"],
        { header: 1 }
      );
      assert.deepEqual(sheet[0], preset.columns.map((column) => column.header));
      assert.equal(sheet.length, products.length + 1);

      const priceColumnIndex = preset.columns.findIndex(
        (column) => column.key === "price"
      );
      assert.equal(typeof sheet[1][priceColumnIndex], "number");
      assert.equal(sheet[1][0], products[0].name);

      if (presetId === "smartstore") {
        const path = resolve(outDir, "sample_smartstore.xlsx");
        writeFileSync(path, Buffer.from(buffer));
        console.log(`    → ${path}`);
      }
    });
  }

  console.log("\n[7] 규칙 기반 상품명 정제(키 없을 때 폴백)");
  await check("중국어 상품명을 한국어 단어로 바꾼다", () => {
    const result = optimizeByRules("【爆款】无线蓝牙耳机 降噪 运动防水 (白色/黑色)", {
      limit: 100,
      forbidden: DEFAULT_FORBIDDEN_WORDS,
    });
    assert.ok(result.name.includes("무선"), result.name);
    assert.ok(result.name.includes("이어폰"), result.name);
    assert.ok(result.name.includes("방수"), result.name);
    assert.ok(!result.name.includes("爆款"), result.name);
    assert.ok(!result.name.includes("【"), result.name);
    assert.ok(result.replaced >= 4);
  });

  await check("영문 상품명의 판매 문구를 지우고 모델명은 남긴다", () => {
    const result = optimizeByRules(
      "Apple AirPods Pro 2nd Gen USB-C 原装 正品 特价!!!",
      { limit: 100, forbidden: DEFAULT_FORBIDDEN_WORDS }
    );
    assert.ok(result.name.includes("Apple"), result.name);
    assert.ok(result.name.includes("세대"), result.name);
    assert.ok(!result.name.includes("正品"), result.name);
    assert.ok(!result.name.includes("!!!"), result.name);
  });

  console.log("\n[8] /api/optimize 라우트");
  await check("키가 없으면 규칙 모드로 응답한다 (GET/POST)", async () => {
    delete process.env.GEMINI_API_KEY;
    const getResponse = await GET();
    const status = (await getResponse.json()) as {
      aiAvailable: boolean;
      mode: string;
    };
    assert.equal(status.aiAvailable, false);
    assert.equal(status.mode, "rule");

    const response = await POST(
      new Request("http://localhost/api/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: [
            { id: "1", title: "【爆款】无线蓝牙耳机 降噪 运动防水 (白色/黑色)" },
            { id: "2", title: "Apple AirPods Pro 2nd Gen 原装 正品 特价!!!" },
          ],
          limit: 100,
          forbidden: DEFAULT_FORBIDDEN_WORDS,
        }),
      })
    );
    const data = (await response.json()) as {
      mode: string;
      reason?: string;
      results: { id: string; name: string }[];
    };
    assert.equal(data.mode, "rule");
    assert.equal(data.reason, "no_api_key");
    assert.equal(data.results.length, 2);
    assert.ok(data.results[0].name.includes("무선"));
    assert.ok(data.results[1].name.includes("Apple"));
  });

  await check("키가 있어도 호출이 실패하면 규칙 모드로 폴백한다", async () => {
    process.env.GEMINI_API_KEY = "dummy-key-for-fallback-test";
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () => {
      throw new Error("network down");
    }) as typeof fetch;
    try {
      const response = await POST(
        new Request("http://localhost/api/optimize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: [{ id: "1", title: "无线蓝牙耳机 降噪" }],
            limit: 100,
            forbidden: DEFAULT_FORBIDDEN_WORDS,
          }),
        })
      );
      const data = (await response.json()) as {
        mode: string;
        reason?: string;
        results: { name: string }[];
      };
      assert.equal(data.mode, "rule");
      assert.equal(data.reason, "gemini_error");
      assert.ok(data.results[0].name.includes("블루투스"));
    } finally {
      globalThis.fetch = originalFetch;
      delete process.env.GEMINI_API_KEY;
    }
  });

  await check("빈 요청은 400으로 거절한다", async () => {
    const response = await POST(
      new Request("http://localhost/api/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: [] }),
      })
    );
    assert.equal(response.status, 400);
  });

  console.log(`\n완료: ${passed}개 검사 통과\n`);
}

main().catch((error) => {
  console.error("\n검증 실패:", error);
  process.exit(1);
});
