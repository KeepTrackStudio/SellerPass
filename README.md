# SellerPass (셀러패스)

해외몰(타오바오·알리익스프레스·아마존·라쿠텐) 상품 데이터를 **국내 마켓 업로드 양식 엑셀**로 바꿔 주는 셀러용 웹 툴입니다.
구매대행·위탁판매 셀러가 반복해서 겪는 "열 이름 맞추기 · 중국어 상품명 정리 · 금지어 반려 · 마진 계산"을 한 화면에서 끝냅니다.

- 스택: **Next.js 15 (App Router) + TypeScript + Tailwind CSS v4**, `xlsx`(SheetJS) 로 클라이언트에서 파싱·생성
- 서버가 하는 일: **AI 상품명 최적화 API(`/api/optimize`)** 하나. 파일 파싱·정제·판매가 계산·엑셀 생성은 전부 브라우저에서 처리합니다.
- DB/인증 없이 동작하는 **MVP v1** 입니다. (Supabase 스키마는 `supabase/schema.sql` 에 미리 준비)

## 핵심 기능

1. **업로드** — CSV / XLSX / XLS 드래그&드롭, 여러 시트 선택, UTF-8 BOM·따옴표·줄바꿈 처리, 헤더 없는 표 자동 인식
2. **샘플 체험** — "샘플 데이터로 바로 체험하기" 버튼으로 타오바오/알리/아마존 스타일 상품 10건 즉시 로드
3. **컬럼 자동 매핑** — 중국어·영문·한글 헤더 사전(12개 표준 필드)으로 자동 매핑, 드롭다운으로 수동 변경
4. **마진 계산기** — 통화별 환율, 목표 마진율, 마켓 수수료율, 기본 배송비(또는 상품별 배송비), 10원/100원 절사·반올림 → 판매가 자동 산출
5. **상품명 정제** — 금지어·특수문자/이모지·과다 공백·중복 단어·길이 초과를 자동 처리하고 **경고 배지**로 표시
6. **마켓 프리셋 3종** — 네이버 스마트스토어 / 쿠팡 윙 / 범용 통합 양식(원가·마진 포함)
7. **실시간 미리보기 + 실제 `.xlsx` 다운로드** — `상품등록`·`정제 리포트`·`안내` 3개 시트
8. **AI 상품명 최적화 (Gemini, 선택)** — `GEMINI_API_KEY` 가 있으면 Gemini 번역·최적화, 없으면 내장 규칙 기반 정제 엔진으로 자동 폴백
9. 한국어 UI, 모바일·데스크톱 대응

## 실행

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # 프로덕션 빌드
npm start        # 빌드 결과 실행
npm test         # 변환 파이프라인 검증 (29개 검사)
```

## 환경변수

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `GEMINI_API_KEY` | 선택 | Google AI Studio 에서 발급. 없으면 규칙 기반 정제 모드로 동작 |
| `GEMINI_MODEL` | 선택 | 기본값 `gemini-2.5-flash` |
| `NEXT_PUBLIC_ADSENSE_CLIENT` | 선택 | AdSense 승인 후 발급받은 클라이언트 ID(`ca-pub-...`). 값이 있을 때만 광고 스크립트가 로드됩니다 |

`.env.example` 참고. 로컬에서는 `.env.local`, Vercel 에서는 Project → Settings → Environment Variables 에 넣습니다.

## 폴더 구조

```
src/
  app/
    layout.tsx        메타데이터·글로벌 스타일
    page.tsx          랜딩 + 워크스페이스 섹션
    api/optimize/     상품명 최적화 API (Gemini ↔ 규칙 엔진 폴백)
  components/
    Workspace.tsx     전체 상태·파이프라인 오케스트레이션
    Uploader.tsx      드래그&드롭, 샘플 로드, 시트 선택
    MarketSettings.tsx 프리셋·환율·마진·수수료·반올림·금지어 편집
    MappingPanel.tsx  표준 필드 ↔ 원본 컬럼 매핑
    AiPanel.tsx       AI 상태(연결/미연결)와 실행
    PreviewTable.tsx  변환 결과 표 + 경고 배지
  lib/
    types.ts          공용 타입·표준 필드 정의
    parse.ts          CSV 파서, 워크북 → 표 변환
    mapping.ts        헤더 사전 + 그리디 자동 매핑
    pricing.ts        금액·통화 파싱, 판매가/마진 계산
    sanitize.ts       금지어·특수문자·공백·길이 정제
    rule-engine.ts    키 없을 때 쓰는 사전 기반 번역·정제
    transform.ts      표 + 매핑 + 설정 → 상품 행
    presets.ts        마켓 양식 정의
    export.ts         .xlsx 워크북 생성·다운로드
    gemini.ts         Gemini API 호출
tests/
  verify.ts           파이프라인 전체 검증 스크립트
supabase/
  schema.sql          이후 계정·프로젝트 저장용 스키마
docs/
  PRD.md              MVP 정의·요금제·런칭 시나리오
```

## 배포 (Vercel)

1. 이 저장소를 Vercel 에 연결 (Framework: Next.js 자동 인식, 별도 설정 없음)
2. 환경변수 `GEMINI_API_KEY` 추가 → Redeploy
3. 도메인 연결

Supabase 는 v1 에 필요하지 않습니다. 로그인·프로젝트 저장·사용량 제한(유료 전환)을 붙일 때 `supabase/schema.sql` 을 그대로 실행하면 됩니다.

## 범위와 한계

- v1 은 **이미 수집한 파일의 변환**만 합니다. 해외몰 URL 수집(스크래핑)은 다음 단계입니다.
- 스마트스토어·쿠팡의 실제 대량등록에는 카테고리 코드·인증/고시정보 등 추가 필수 항목이 있습니다. 이 파일은 상품 데이터 항목을 양식에 맞춰 주는 도구이며, 업로드 전 판매자센터 템플릿과 대조가 필요합니다 (앱 안내 문구에도 명시).
- AI 최적화 실행 시에만 상품명·옵션 텍스트가 Gemini API 로 전송됩니다. 그 외 데이터는 브라우저를 벗어나지 않습니다.
