import * as XLSX from "xlsx";
import type { Preset, PresetColumn } from "./presets";
import type { Product } from "./types";

/** 프리셋 열 하나에 들어갈 값 */
export function columnValue(product: Product, column: PresetColumn): string | number {
  if (column.key === "fixed") return column.fixed ?? "";
  switch (column.key) {
    case "name":
      return product.name;
    case "price":
      return product.sellingPrice;
    case "costKRW":
      return product.costKRW ?? 0;
    case "margin":
      return product.marginKRW;
    case "marginRate":
      return `${(product.marginRate * 100).toFixed(1)}%`;
    case "stock":
      return product.stock;
    case "image":
      return product.image;
    case "detailUrl":
      return product.detailUrl;
    case "brand":
      return product.brand;
    case "category":
      return product.category;
    case "option":
      return product.options;
    case "origin":
      return product.origin;
    case "code":
      return product.code;
    case "weight":
      return product.weight;
    case "shipping":
      return product.shippingKRW;
    default:
      return "";
  }
}

export function buildExportRows(
  products: Product[],
  preset: Preset
): (string | number)[][] {
  return products.map((product) =>
    preset.columns.map((column) => columnValue(product, column))
  );
}

export interface WorkbookMeta {
  settings: {
    currency: string;
    rate: number;
    marginRate: number;
    feeRate: number;
    baseShipping: number;
    useSheetShipping: boolean;
    rounding: string;
  };
  fileName?: string;
  generatedAt?: Date;
}

/** 상품등록 · 정제 리포트 · 안내 3개 시트로 워크북을 만든다. */
export function buildWorkbook(
  products: Product[],
  preset: Preset,
  meta: WorkbookMeta
): XLSX.WorkBook {
  const workbook = XLSX.utils.book_new();

  const header = preset.columns.map((column) => column.header);
  const sheet = XLSX.utils.aoa_to_sheet([header, ...buildExportRows(products, preset)]);
  sheet["!cols"] = preset.columns.map((column) => ({ wch: column.width }));
  XLSX.utils.book_append_sheet(workbook, sheet, "상품등록");

  const reportHeader = [
    "No",
    "원본 상품명",
    "정제 상품명",
    "경고",
    "원가(원통화)",
    "원가(KRW)",
    "배송비(KRW)",
    "판매가",
    "마진율",
    "최적화",
  ];
  const reportRows = products.map((product) => [
    product.no,
    product.rawName,
    product.name,
    product.warnings.map((warning) => warning.label).join(" / "),
    product.cost ?? "",
    product.costKRW ?? "",
    product.shippingKRW,
    product.sellingPrice,
    `${(product.marginRate * 100).toFixed(1)}%`,
    product.optimized ? "O" : "-",
  ]);
  const report = XLSX.utils.aoa_to_sheet([reportHeader, ...reportRows]);
  report["!cols"] = [
    { wch: 5 },
    { wch: 50 },
    { wch: 50 },
    { wch: 40 },
    { wch: 12 },
    { wch: 12 },
    { wch: 12 },
    { wch: 12 },
    { wch: 10 },
    { wch: 8 },
  ];
  XLSX.utils.book_append_sheet(workbook, report, "정제 리포트");

  const generatedAt = meta.generatedAt ?? new Date();
  const guideRows: (string | number)[][] = [
    ["SellerPass 변환 안내"],
    ["생성 시각", generatedAt.toISOString().replace("T", " ").slice(0, 19) + " UTC"],
    ["출력 양식", preset.name],
    ["원본 파일", meta.fileName ?? "(샘플 데이터)"],
    ["상품 수", products.length],
    ["원가 통화", meta.settings.currency],
    ["적용 환율", `1 ${meta.settings.currency} = ${meta.settings.rate}원`],
    ["목표 마진율", `${(meta.settings.marginRate * 100).toFixed(1)}%`],
    ["마켓 수수료율", `${(meta.settings.feeRate * 100).toFixed(1)}%`],
    ["배송비", meta.settings.useSheetShipping ? "원본 파일의 상품별 배송비" : `기본 ${meta.settings.baseShipping}원`],
    ["판매가 반올림", meta.settings.rounding],
    [],
    ["안내", preset.note],
    ["안내", "상품명은 금지어·특수문자·과다 공백·길이 기준으로 자동 정제되었습니다. 세부 내역은 '정제 리포트' 시트를 확인하세요."],
    ["안내", "판매가는 (원가 + 배송비) ÷ (1 - 수수료율 - 목표마진율) 로 계산했습니다. 실제 수수료·부가세는 마켓 정책에 따라 다를 수 있습니다."],
  ];
  const guide = XLSX.utils.aoa_to_sheet(guideRows);
  guide["!cols"] = [{ wch: 14 }, { wch: 90 }];
  XLSX.utils.book_append_sheet(workbook, guide, "안내");

  return workbook;
}

export function workbookToBuffer(workbook: XLSX.WorkBook): ArrayBuffer {
  const out = XLSX.write(workbook, { type: "array", bookType: "xlsx" });
  return out as ArrayBuffer;
}

export function buildFileName(preset: Preset, date: Date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  const stamp = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}_${pad(date.getHours())}${pad(date.getMinutes())}`;
  return `SellerPass_${preset.short}_${stamp}.xlsx`;
}

/** 브라우저에서 .xlsx 파일로 저장 */
export function downloadWorkbook(
  products: Product[],
  preset: Preset,
  meta: WorkbookMeta
): string {
  const workbook = buildWorkbook(products, preset, meta);
  const buffer = workbookToBuffer(workbook);
  const fileName = buildFileName(preset, meta.generatedAt ?? new Date());
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return fileName;
}
