import type { OptimizeItem } from "./types";

export const DEFAULT_MODEL = "gemini-3.8-flash";

/**
 * 고성능 모델이 한도(429)·지연(503)·미지원(404) 등으로 실패하면
 * 자동으로 하위(경량) 모델로 내려가며 재시도한다.
 */
export const MODEL_FALLBACK_CHAIN = [
  "gemini-3.8-flash",
  "gemini-3.7-flash",
  "gemini-3.6-flash",
  "gemini-3.5-flash",
  "gemini-3.5-flash-lite",
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-flash-latest",
  "gemini-flash-lite-latest",
] as const;

export function getGeminiModel(): string {
  return (process.env.GEMINI_MODEL ?? "").trim() || DEFAULT_MODEL;
}

export function getGeminiModelChain(): string[] {
  const primary = getGeminiModel();
  return [primary, ...MODEL_FALLBACK_CHAIN.filter((m) => m !== primary)];
}

/** GEMINI_API_KEY 가 설정돼 있는지. 없으면 앱은 규칙 기반 정제로 동작한다. */
export function isGeminiConfigured(): boolean {
  return Boolean((process.env.GEMINI_API_KEY ?? "").trim());
}

const SYSTEM_PROMPT = `당신은 한국 온라인 마켓(네이버 스마트스토어·쿠팡) 상품명을 쓰는 카피라이터입니다.
해외몰(타오바오·알리익스프레스·아마존·라쿠텐)의 중국어/영어/일본어 상품명과 옵션명을 받아, 그대로 등록해도 되는 한국어 상품명으로 바꿉니다.

규칙:
1. 자연스러운 한국어 상품명으로 번역합니다. 브랜드·모델명·숫자·단위는 그대로 둡니다(예: Apple, USB-C, 500ml, 2개입).
2. 검색에 실제로 쓰이는 핵심 키워드(제품 종류, 소재, 용량, 색상, 대상)를 앞쪽에 둡니다.
3. 다음은 반드시 제거합니다: 과장·최상급·보장 표현(최저가, 최고, 1위, 완판, 정품, 공식, 100%, 무조건, 절대, 완벽, 특가, 한정수량 등), 이모지·장식 특수문자(★, 【】, !!!), 원산지 자랑 문구(정품, 原装 등), 도매용 문구(一件代发, 混批, 工厂直销 등).
4. 옵션명이 따로 주어지면 색상/사이즈/용량을 한국어 표기로 다듬어 상품명 뒤에 자연스럽게 붙입니다.
5. 상품명은 공백 포함 {limit}자를 넘지 않습니다.
6. 같은 단어를 반복하지 않고, 상품과 무관한 판매용 문구를 넣지 않습니다.
7. 입력에 없는 기능이나 스펙을 새로 만들지 않습니다. 확신할 수 없는 단어는 원문 음차 대신 일반적인 표현으로 둡니다.

출력은 JSON 하나만: {"items":[{"id":"<입력 id>","name":"<한국어 상품명>"}]}`;

interface GeminiPayload {
  items: { id: string; name: string }[];
}

const SYSTEM_PROMPT_EN = `You write product titles for global marketplaces (Amazon, Shopify, eBay, Etsy).
You are given supplier titles and variant names from wholesale sites and asked to turn them into clean listing titles that can be published as they are.

Rules:
1. Keep the supplier title in English. Keep brand names, model numbers, units and sizes exactly as given (for example Apple, USB-C, 500ml, 2-pack).
2. Put the words buyers actually search for first (product type, material, capacity, colour, target user).
3. Always remove: superlatives and claims (best seller, No.1, 100%, guaranteed, genuine, official, premium quality, hot sale, free shipping, limited time), emojis and decorative symbols (stars, brackets, exclamation marks), wholesale wording (OEM, ODM, factory direct, dropship), and ALL-CAPS shouting.
4. When variant names are supplied, append colour/size/capacity naturally after the title.
5. The title must not exceed {limit} characters including spaces.
6. Do not repeat words and do not invent features that are not in the input.
7. Never mix in Korean, Chinese or Japanese characters: the output is English only.

Output one JSON object only: {"items":[{"id":"<input id>","name":"<listing title>"}]}`;

function systemPrompt(locale: "ko" | "en", limit: number, forbidden: string[]): string {
  const forbiddenNote = forbidden.length
    ? locale === "en"
      ? `\nNever include these phrases: ${forbidden.slice(0, 40).join(", ")}`
      : `\n특히 다음 단어는 절대 포함하지 마세요: ${forbidden.slice(0, 40).join(", ")}`
    : "";
  const base = locale === "en" ? SYSTEM_PROMPT_EN : SYSTEM_PROMPT;
  return base.replace("{limit}", String(limit)) + forbiddenNote;
}

function extractJson(text: string): GeminiPayload | null {
  const trimmed = text.trim();
  const candidates = [trimmed];
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start !== -1 && end > start) candidates.push(trimmed.slice(start, end + 1));
  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate) as GeminiPayload;
      if (parsed && Array.isArray(parsed.items)) return parsed;
    } catch {
      // 다음 후보 시도
    }
  }
  return null;
}

async function callOnceWithModel(
  batch: OptimizeItem[],
  opts: { limit: number; forbidden: string[]; locale?: "ko" | "en" },
  model: string
): Promise<Map<string, string>> {
  const apiKey = (process.env.GEMINI_API_KEY ?? "").trim();
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

  const body = {
    systemInstruction: {
      parts: [
        {
          text: systemPrompt(opts.locale ?? "ko", opts.limit, opts.forbidden),
        },
      ],
    },
    contents: [
      {
        role: "user",
        parts: [
          {
            text: JSON.stringify({
              limit: opts.limit,
              items: batch.map((item) => ({
                id: item.id,
                title: item.title,
                options: item.options ?? "",
              })),
            }),
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 2048,
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          items: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                id: { type: "STRING" },
                name: { type: "STRING" },
              },
              required: ["id", "name"],
            },
          },
        },
        required: ["items"],
      },
    },
  };

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20_000),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`Gemini ${response.status}: ${text.slice(0, 300)}`);
  }

  const data = (await response.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text =
    data.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ??
    "";
  const parsed = extractJson(text);
  const result = new Map<string, string>();
  if (!parsed) return result;
  for (const item of parsed.items) {
    if (item && typeof item.id === "string" && typeof item.name === "string") {
      const name = item.name.trim();
      if (name) result.set(item.id, name);
    }
  }
  return result;
}

async function callOnce(
  batch: OptimizeItem[],
  opts: { limit: number; forbidden: string[]; locale?: "ko" | "en" }
): Promise<Map<string, string>> {
  const chain = getGeminiModelChain();
  let lastError: unknown;
  for (const model of chain) {
    try {
      return await callOnceWithModel(batch, opts, model);
    } catch (error) {
      lastError = error;
      const msg = error instanceof Error ? error.message : String(error);
      // 잘못된 API 키(400/401/403)면 다른 모델로 재시도해도 동일하므로 즉시 중단
      if (/API key not valid|API_KEY_INVALID|Gemini 401|Gemini 403/i.test(msg)) {
        throw error;
      }
      // 429(한도), 404, 500/503, 타임아웃 등은 다음 하위 모델로 자동 폴백
    }
  }
  throw lastError instanceof Error ? lastError : new Error("All Gemini models failed");
}

/**
 * Gemini 로 상품명을 한국어 마켓용으로 최적화한다.
 * 배치(20개)로 나눠 호출하고, 상위 모델이 한도 등에 걸리면 하위 모델로 자동 내려간다.
 */
export async function optimizeWithGemini(
  items: OptimizeItem[],
  opts: { limit: number; forbidden: string[]; locale?: "ko" | "en" }
): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  const batchSize = 20;
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    const partial = await callOnce(batch, opts);
    for (const [id, name] of partial) result.set(id, name);
  }
  return result;
}
