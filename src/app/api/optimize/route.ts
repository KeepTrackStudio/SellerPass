import { NextResponse } from "next/server";
import {
  getGeminiModel,
  isGeminiConfigured,
  optimizeWithGemini,
} from "../../../lib/gemini";
import { optimizeByRulesFor } from "../../../lib/rule-engine";
import type { OptimizeItem, OptimizeResponse } from "../../../lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RequestBody {
  items?: OptimizeItem[];
  limit?: number;
  forbidden?: string[];
  /** 화면 언어 (기본 ko) */
  locale?: "ko" | "en";
}

function ruleResults(
  items: OptimizeItem[],
  limit: number,
  forbidden: string[],
  locale: "ko" | "en" = "ko"
): Map<string, string> {
  const map = new Map<string, string>();
  for (const item of items) {
    const result = optimizeByRulesFor(item.title, { limit, forbidden }, locale);
    map.set(item.id, result.name || item.title.trim());
  }
  return map;
}

/** 현재 어떤 최적화 모드로 동작하는지 UI 가 확인한다. */
export async function GET() {
  const configured = isGeminiConfigured();
  return NextResponse.json({
    aiAvailable: configured,
    model: getGeminiModel(),
    mode: configured ? "gemini" : "rule",
  });
}

export async function POST(request: Request) {
  let body: RequestBody;
  try {
    body = (await request.json()) as RequestBody;
  } catch {
    return NextResponse.json(
      { error: "요청 본문이 올바른 JSON 이 아닙니다." },
      { status: 400 }
    );
  }

  const rawItems = Array.isArray(body.items) ? body.items : [];
  const items: OptimizeItem[] = rawItems
    .filter(
      (item): item is OptimizeItem =>
        Boolean(item) &&
        typeof item.id === "string" &&
        typeof item.title === "string" &&
        item.title.trim().length > 0
    )
    .slice(0, 50)
    .map((item) => ({
      id: item.id,
      title: item.title.slice(0, 300),
      options:
        typeof item.options === "string" ? item.options.slice(0, 200) : undefined,
    }));

  if (items.length === 0) {
    return NextResponse.json(
      { error: "최적화할 상품명(items)이 없습니다." },
      { status: 400 }
    );
  }

  const limit = Math.min(Math.max(Number(body.limit) || 100, 20), 200);
  const locale: "ko" | "en" = body.locale === "en" ? "en" : "ko";
  const forbidden = Array.isArray(body.forbidden)
    ? body.forbidden
        .filter((word): word is string => typeof word === "string")
        .map((word) => word.trim())
        .filter((word) => word.length > 0 && word.length <= 30)
        .slice(0, 60)
    : [];

  // 1) 키가 없으면 내장 규칙 엔진으로 100% 동작
  if (!isGeminiConfigured()) {
    const map = ruleResults(items, limit, forbidden, locale);
    const response: OptimizeResponse = {
      mode: "rule",
      model: getGeminiModel(),
      reason: "no_api_key",
      message:
        locale === "en"
          ? "No GEMINI_API_KEY is configured, so the built-in rule engine cleaned the titles."
          : "GEMINI_API_KEY 가 설정되지 않아 내장 규칙 기반 정제 엔진으로 처리했습니다.",
      results: items.map((item) => ({
        id: item.id,
        name: map.get(item.id) ?? item.title,
      })),
    };
    return NextResponse.json(response);
  }

  // 2) 키가 있으면 Gemini 호출, 실패한 항목은 규칙 엔진으로 폴백
  try {
    const map = await optimizeWithGemini(items, { limit, forbidden, locale });
    const fallback = ruleResults(
      items.filter((item) => !map.has(item.id)),
      limit,
      forbidden,
      locale
    );
    for (const [id, name] of fallback) map.set(id, name);

    const response: OptimizeResponse = {
      mode: "gemini",
      model: getGeminiModel(),
      results: items.map((item) => ({
        id: item.id,
        name: map.get(item.id) ?? item.title,
      })),
    };
    if (map.size < items.length) {
      response.reason = "gemini_partial";
      response.message =
        locale === "en"
          ? "Some rows were filled in by the rule engine."
          : "일부 항목은 규칙 기반 정제로 채웠습니다.";
    }
    return NextResponse.json(response);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    const map = ruleResults(items, limit, forbidden, locale);
    const response: OptimizeResponse = {
      mode: "rule",
      model: getGeminiModel(),
      reason: "gemini_error",
      message:
        locale === "en"
          ? `The Gemini call failed, so the rule engine was used instead. (${detail.slice(0, 160)})`
          : `Gemini 호출에 실패해 규칙 기반 정제로 대체했습니다. (${detail.slice(0, 160)})`,
      results: items.map((item) => ({
        id: item.id,
        name: map.get(item.id) ?? item.title,
      })),
    };
    return NextResponse.json(response);
  }
}
