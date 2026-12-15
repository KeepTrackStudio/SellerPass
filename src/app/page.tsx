import Workspace from "../components/Workspace";

const PAINS = [
  {
    icon: "📑",
    title: "마켓마다 다른 양식",
    body: "수집한 상품 데이터를 스마트스토어·쿠팡 양식에 맞춰 열을 옮기고 이름을 고치느라 반나절이 사라집니다.",
  },
  {
    icon: "🌐",
    title: "외국어·중문 상품명",
    body: "번역기에 한 줄씩 돌려 붙여넣는 사이 과장 문구와 특수문자가 그대로 남아 등록이 반려됩니다.",
  },
  {
    icon: "💸",
    title: "감으로 정하는 판매가",
    body: "환율·수수료·국제배송비를 머리로 계산하다 보면 마진이 남는지 확신이 서지 않습니다.",
  },
];

const STEPS = [
  {
    title: "파일 올리기",
    body: "해외몰에서 내려받은 CSV·XLSX·XLS를 그대로 떨어뜨립니다. 샘플 10건으로 먼저 확인할 수 있습니다.",
  },
  {
    title: "자동 매핑 확인",
    body: "한글·영문·중문 헤더를 읽어 상품명·원가·옵션·이미지 열을 자동으로 잡습니다. 틀린 열은 드롭다운으로 바꿉니다.",
  },
  {
    title: "마진 설정",
    body: "환율·목표 마진율·수수료율·배송비·반올림 단위를 넣으면 판매가가 다시 계산됩니다.",
  },
  {
    title: "정제·번역",
    body: "금지어·특수문자·과다 공백·길이 초과를 자동으로 정리하고 배지로 알려 줍니다. Gemini 키가 있으면 번역까지.",
  },
  {
    title: "엑셀 내려받기",
    body: "고른 마켓 양식 그대로 .xlsx로 저장합니다. 정제 리포트와 설정 안내 시트가 함께 들어갑니다.",
  },
];

const FAQ = [
  {
    q: "상품을 자동으로 수집(스크래핑)해 주나요?",
    a: "v1은 이미 수집한 파일을 변환합니다. 해외몰 페이지 URL을 넣어 상품 정보를 긁어오는 수집 기능은 다음 단계로 잡혀 있습니다. 지금도 엑스카피·윈들리 같은 수집 툴의 결과 파일을 그대로 올리면 됩니다.",
  },
  {
    q: "파일이 서버로 올라가나요?",
    a: "아니요. CSV·엑셀 파싱, 정제, 판매가 계산, .xlsx 생성은 모두 브라우저 안에서 처리됩니다. AI 상품명 최적화를 실행할 때만 상품명·옵션 텍스트가 Gemini API로 전송됩니다.",
  },
  {
    q: "스마트스토어·쿠팡에 그대로 업로드할 수 있나요?",
    a: "이 파일은 상품 데이터 항목을 마켓 양식 순서로 맞춰 주는 도구입니다. 실제 대량등록은 판매자센터·쿠팡 윙이 요구하는 카테고리 코드, 인증·고시정보 같은 필수 항목이 더 필요합니다. 업로드 전 템플릿의 필수 열과 한 번 대조해 주세요.",
  },
  {
    q: "Gemini 키가 없으면 AI 기능이 안 되나요?",
    a: "아니요. 키가 없으면 내장 사전 기반 정제 엔진이 대신 돌아갑니다(중국어·영문 상품 문구를 한국어로 치환 + 금지어 제거). 키를 넣으면 같은 버튼이 Gemini 번역·최적화로 동작합니다.",
  },
];

export default function Home() {
  return (
    <div className="relative isolate overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-40 -z-10 h-[32rem] bg-[radial-gradient(60%_60%_at_50%_0%,rgba(99,102,241,0.35),transparent_70%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[28rem] -z-10 h-[26rem] bg-[radial-gradient(50%_50%_at_80%_0%,rgba(16,185,129,0.16),transparent_70%)]"
      />

      <header className="sticky top-0 z-30 border-b border-white/5 bg-slate-950/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <a href="#top" className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-indigo-400 to-emerald-400 text-sm font-black text-slate-950">
              S
            </span>
            <span className="text-sm font-black tracking-tight text-slate-50">
              SellerPass
            </span>
            <span className="hidden rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-slate-400 sm:inline">
              MVP v1
            </span>
          </a>
          <nav className="hidden items-center gap-5 text-xs font-semibold text-slate-400 sm:flex">
            <a className="transition hover:text-slate-100" href="#why">
              왜 필요할까
            </a>
            <a className="transition hover:text-slate-100" href="#workspace">
              변환 워크스페이스
            </a>
            <a className="transition hover:text-slate-100" href="#how">
              사용법
            </a>
            <a className="transition hover:text-slate-100" href="#faq">
              FAQ
            </a>
          </nav>
          <a
            href="#workspace"
            className="rounded-lg bg-indigo-500 px-3 py-1.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-400"
          >
            무료로 변환하기
          </a>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-6xl px-4">
        <section className="py-12 sm:py-16">
          <a
            href="https://keeptrackstudio.github.io/"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold text-slate-300 transition hover:border-white/20 hover:bg-white/10 hover:text-slate-100"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            KeepTrackStudio 제공 · 구매대행·위탁판매 셀러를 위한 데이터 변환 툴
            <span
              aria-hidden
              className="text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-slate-200"
            >
              ↗
            </span>
            <span className="sr-only">KeepTrackStudio 소개 보기 (새 창)</span>
          </a>
          <h1 className="mt-4 max-w-3xl text-3xl font-black leading-[1.15] tracking-tight text-white sm:text-5xl">
            해외몰 상품 데이터,
            <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-indigo-300 via-sky-300 to-emerald-300 bg-clip-text text-transparent">
              국내 마켓 엑셀
            </span>
            로 3분 만에.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
            타오바오·알리·아마존에서 내려받은 CSV·엑셀을 올리면 컬럼 자동 매핑,
            상품명·금지어 정제, 마진 반영 판매가 계산, 스마트스토어·쿠팡 업로드용{" "}
            <strong className="text-slate-200">.xlsx</strong> 다운로드까지 한 화면에서
            끝납니다.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <a
              href="#workspace"
              className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-950 shadow-xl shadow-black/30 transition hover:bg-slate-100"
            >
              샘플로 바로 체험하기
            </a>
            <a
              href="#how"
              className="rounded-xl border border-white/15 px-5 py-3 text-sm font-bold text-slate-200 transition hover:bg-white/5"
            >
              어떻게 동작하나요?
            </a>
          </div>
          <dl className="mt-8 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["3", "마켓 프리셋"],
              ["7", "정제 규칙"],
              ["0", "서버 파일 저장"],
              ["1", "실제 xlsx 파일"],
            ].map(([value, label]) => (
              <div
                key={label}
                className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5"
              >
                <dt className="text-lg font-black text-slate-100">{value}</dt>
                <dd className="text-[11px] text-slate-400">{label}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="why" className="scroll-mt-20 pb-4">
          <h2 className="text-lg font-black text-slate-100">
            셀러가 반복해서 겪는 세 가지
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            실제 셀러 커뮤니티에서 77건 넘게 반복된 불만을 기준으로 기능을 정리했습니다.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {PAINS.map((pain) => (
              <div key={pain.title} className="panel p-4">
                <span className="text-xl" aria-hidden>
                  {pain.icon}
                </span>
                <h3 className="mt-2 text-sm font-bold text-slate-100">{pain.title}</h3>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                  {pain.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section id="workspace" className="scroll-mt-20 py-8">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-black text-slate-100">
                변환 워크스페이스
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                1 파일 → 2 양식·마진 → 3 매핑 → 4 AI 정제 → 5 미리보기·다운로드
              </p>
            </div>
            <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-300 ring-1 ring-emerald-500/25">
              설치·회원가입 없이 바로 사용
            </span>
          </div>
          <Workspace />
        </section>

        <section id="how" className="scroll-mt-20 py-8">
          <h2 className="text-lg font-black text-slate-100">이렇게 동작합니다</h2>
          <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {STEPS.map((step, index) => (
              <li key={step.title} className="panel p-4">
                <span className="text-[11px] font-black text-indigo-300">
                  0{index + 1}
                </span>
                <h3 className="mt-1 text-sm font-bold text-slate-100">{step.title}</h3>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section id="faq" className="scroll-mt-20 py-8">
          <h2 className="text-lg font-black text-slate-100">자주 묻는 질문</h2>
          <div className="mt-4 space-y-2">
            {FAQ.map((item) => (
              <details
                key={item.q}
                className="group rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3"
              >
                <summary className="cursor-pointer list-none text-sm font-semibold text-slate-100 marker:hidden">
                  <span className="mr-2 text-indigo-300">Q.</span>
                  {item.q}
                </summary>
                <p className="mt-2 pl-6 text-[11px] leading-relaxed text-slate-400">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        <section className="my-8 rounded-2xl border border-indigo-500/25 bg-gradient-to-br from-indigo-500/15 via-slate-900/40 to-emerald-500/10 p-6 text-center">
          <h2 className="text-lg font-black text-white">
            이번 주 소싱 리스트, 엑셀 정리에 쓰지 마세요
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-xs leading-relaxed text-slate-300">
            파일을 올리고 프리셋만 고르면 마켓 양식 엑셀이 나옵니다. 다음 단계로는
            상품 URL 자동 수집과 마켓 등록 연동을 준비하고 있습니다.
          </p>
          <a
            href="#workspace"
            className="mt-4 inline-block rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-950 shadow-xl shadow-black/30 transition hover:bg-slate-100"
          >
            지금 변환하기
          </a>
        </section>
      </main>

      <footer className="border-t border-white/5 py-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            <a
              href="https://keeptrackstudio.github.io/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-slate-400 underline decoration-slate-600 underline-offset-2 transition hover:text-slate-100 hover:decoration-slate-300"
            >
              KeepTrackStudio 소개 <span aria-hidden>↗</span>
              <span className="sr-only">(새 창)</span>
            </a>{" "}
            · © 2026 KeepTrackStudio · SellerPass MVP v1
          </p>
          <p className="text-slate-500">
            SellerPass는 파일을 서버에 저장하지 않습니다.
          </p>
        </div>
      </footer>
    </div>
  );
}
