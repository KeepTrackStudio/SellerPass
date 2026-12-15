import * as XLSX from "xlsx";
import type { SourceTable } from "./types";

/** 셀 값을 문자열로 통일한다. (날짜는 YYYY-MM-DD, 숫자는 그대로) */
export function cellToString(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) {
    const iso = value.toISOString();
    return iso.slice(0, 10);
  }
  if (typeof value === "number") return String(value);
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
  return String(value).trim();
}

function countOutsideQuotes(line: string, delimiter: string): number {
  let inQuotes = false;
  let count = 0;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (!inQuotes && char === delimiter) {
      count += 1;
    }
  }
  return count;
}

export function detectDelimiter(text: string): string {
  const line = text.split(/\r?\n/).find((l) => l.trim().length > 0) ?? "";
  const candidates = [",", "\t", ";", "|"];
  let best = ",";
  let bestCount = 0;
  for (const delimiter of candidates) {
    const count = countOutsideQuotes(line, delimiter);
    if (count > bestCount) {
      best = delimiter;
      bestCount = count;
    }
  }
  return best;
}

/** 따옴표·줄바꿈·BOM을 처리하는 CSV/TSV 파서 */
export function parseDelimitedText(input: string): string[][] {
  const text = input.replace(/^\uFEFF/, "");
  const delimiter = detectDelimiter(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }
    if (char === '"') {
      inQuotes = true;
    } else if (char === delimiter) {
      row.push(field.trim());
      field = "";
    } else if (char === "\n") {
      row.push(field.trim());
      rows.push(row);
      row = [];
      field = "";
    } else if (char === "\r") {
      // \r\n 은 \n 에서 처리
    } else {
      field += char;
    }
  }
  row.push(field.trim());
  rows.push(row);

  return rows.filter((r) => r.some((cell) => cell !== ""));
}

function padHeaders(headers: string[], width: number): string[] {
  const seen = new Map<string, number>();
  const result: string[] = [];
  for (let i = 0; i < width; i += 1) {
    let label = cellToString(headers[i]);
    if (!label) label = `컬럼${i + 1}`;
    const count = seen.get(label) ?? 0;
    seen.set(label, count + 1);
    if (count > 0) label = `${label} (${count + 1})`;
    result.push(label);
  }
  return result;
}

function padRow(row: string[], width: number): string[] {
  const cells = row.map(cellToString);
  while (cells.length < width) cells.push("");
  return cells.slice(0, width);
}

/**
 * 2차원 배열을 헤더 + 데이터 행으로 바꾼다.
 * 첫 행이 숫자 위주면 헤더가 없는 파일로 보고 `컬럼1..N` 을 만든다.
 */
export function tableFromAoA(
  input: unknown[][],
  opts: { fileName?: string; sheetName?: string; sheetNames?: string[] } = {}
): SourceTable {
  const rawRows = input
    .filter((row) => Array.isArray(row))
    .map((row) => row.map(cellToString));
  while (rawRows.length > 0 && rawRows[0].every((cell) => !cell)) rawRows.shift();
  if (rawRows.length === 0) {
    return { headers: [], rows: [], ...opts };
  }

  const width = Math.max(1, ...rawRows.map((row) => row.length));
  const head = rawRows[0];
  const nonEmpty = head.filter(Boolean).length;
  const numericLike = head.filter(
    (cell) => cell && /^-?[\d.,]+$/.test(cell.replace(/\s/g, ""))
  ).length;
  const hasHeader = nonEmpty >= 2 && numericLike / Math.max(nonEmpty, 1) < 0.5;

  const headers = hasHeader
    ? padHeaders(head, width)
    : Array.from({ length: width }, (_, i) => `컬럼${i + 1}`);
  const rows = (hasHeader ? rawRows.slice(1) : rawRows)
    .map((row) => padRow(row, width))
    .filter((row) => row.some((cell) => cell !== ""));

  return { headers, rows, ...opts };
}

export function readWorkbookBuffer(
  buffer: ArrayBuffer,
  fileName?: string,
  sheetName?: string
): SourceTable {
  const workbook = XLSX.read(buffer, { type: "array", cellDates: true });
  const names = workbook.SheetNames;
  const target = sheetName && names.includes(sheetName) ? sheetName : names[0];
  const sheet = workbook.Sheets[target];
  const aoa = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    raw: false,
    defval: "",
    blankrows: false,
  });
  return tableFromAoA(aoa, {
    fileName,
    sheetName: target,
    sheetNames: names,
  });
}

export function listSheetNames(buffer: ArrayBuffer): string[] {
  const workbook = XLSX.read(buffer, { type: "array", bookSheets: true });
  return workbook.SheetNames;
}

/** 드래그&드롭으로 받은 파일을 표로 읽는다. (CSV·XLSX·XLS) */
export async function readSpreadsheetFile(
  file: File,
  sheetName?: string
): Promise<SourceTable> {
  const name = (file.name ?? "").toLowerCase();
  const isText =
    name.endsWith(".csv") ||
    name.endsWith(".txt") ||
    name.endsWith(".tsv") ||
    file.type === "text/csv" ||
    file.type === "text/plain" ||
    file.type === "text/tab-separated-values";

  if (isText) {
    const text = await file.text();
    return tableFromAoA(parseDelimitedText(text), {
      fileName: file.name,
      sheetName: sheetName ?? "CSV",
      sheetNames: ["CSV"],
    });
  }

  const buffer = await file.arrayBuffer();
  return readWorkbookBuffer(buffer, file.name, sheetName);
}
