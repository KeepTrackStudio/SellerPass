import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "../../components/SiteFooter";

const EFFECTIVE_DATE = "2026년 12월 15일";
const CONTACT_EMAIL = "oyc2902@gmail.com";
const NOTION_DOC_URL =
  "https://pepper-hyssop-169.notion.site/SellerPass-437baf2da3bc8111b7d9c401c4cb17a9";

export const metadata: Metadata = {
  title: "개인정보처리방침 | SellerPass",
  description:
    "SellerPass가 업로드한 CSV·엑셀 파일을 브라우저 안에서만 처리하고 서버에 저장하지 않는 방식, AI 상품명 최적화 시 전송되는 정보, 익명 방문 통계와 Google AdSense 쿠키 사용 및 맞춤형 광고 해제 방법을 안내합니다.",
  alternates: { canonical: "/privacy" },
  robots: { index: true, follow: true },
};

function Section({
  id,
  no,
  title,
  children,
}: {
  id: string;
  no: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="flex items-baseline gap-2 text-base font-black text-slate-100">
        <span className="text-[11px] font-black text-indigo-300">{no}</span>
        {title}
      </h2>
      <div className="mt-2 space-y-2 text-[12.5px] leading-relaxed text-slate-400">
        {children}
      </div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <div className="relative isolate overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-40 -z-10 h-[30rem] bg-[radial-gradient(60%_60%_at_50%_0%,rgba(99,102,241,0.28),transparent_70%)]"
      />

      <header className="sticky top-0 z-30 border-b border-white/5 bg-slate-950/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-indigo-400 to-emerald-400 text-sm font-black text-slate-950">
              S
            </span>
            <span className="text-sm font-black tracking-tight text-slate-50">
              SellerPass
            </span>
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-bold text-slate-200 transition hover:bg-white/5"
          >
            서비스로 돌아가기
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold text-slate-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          시행일 {EFFECTIVE_DATE}
        </p>
        <h1 className="mt-4 text-2xl font-black tracking-tight text-white sm:text-3xl">
          개인정보처리방침
        </h1>
        <p className="mt-3 text-[12.5px] leading-relaxed text-slate-400">
          KeepTrackStudio(이하 &quot;운영자&quot;)는 SellerPass(이하
          &quot;서비스&quot;)를 제공하면서 이용자의 정보를 어떻게 다루는지 아래와
          같이 알려 드립니다. 이 방침은 서비스가 실제로 동작하는 방식만 적었으며,
          업로드한 파일은 서버로 전송되지 않습니다.
        </p>

        <a
          href={NOTION_DOC_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group mt-4 flex items-center justify-between gap-3 rounded-xl border border-indigo-500/25 bg-indigo-500/10 px-4 py-3 text-xs font-semibold text-slate-200 transition hover:border-indigo-400/40 hover:bg-indigo-500/15"
        >
          <span>
            <span className="text-slate-100">노션 공식 문서로 보기</span>
            <span className="mt-0.5 block text-[11px] font-normal text-slate-400">
              같은 내용을 노션 페이지에서도 확인할 수 있습니다.
            </span>
          </span>
          <span
            aria-hidden
            className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-slate-200"
          >
            ↗
          </span>
          <span className="sr-only">(새 창)</span>
        </a>

        <div className="mt-6 grid gap-2 sm:grid-cols-3">
          {[
            ["0건", "서버에 저장되는 업로드 파일"],
            ["브라우저", "파싱·정제·엑셀 생성 위치"],
            ["익명", "방문 통계 수집 수준"],
          ].map(([value, label]) => (
            <div
              key={label}
              className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5"
            >
              <p className="text-base font-black text-slate-100">{value}</p>
              <p className="text-[11px] text-slate-400">{label}</p>
            </div>
          ))}
        </div>

        <div className="panel mt-8 space-y-7 p-5 sm:p-6">
          <Section id="file" no="01" title="업로드한 파일의 처리 방식">
            <p>
              이용자가 올리는 CSV·XLSX·XLS 파일은 이용자의 브라우저(기기) 안에서만
              열립니다. 컬럼 자동 매핑, 금지어·특수문자 정제, 환율·수수료를 반영한
              판매가 계산, 마켓 양식 .xlsx 생성까지 모두 브라우저에서 실행되며,
              파일 원본과 변환 결과가 운영자 서버로 업로드되거나 저장되지 않습니다.
            </p>
            <p>
              변환 결과 파일은 이용자의 브라우저에서 직접 내려받아지고, 페이지를
              닫으면 메모리에서 사라집니다. 운영자는 해당 파일의 내용을 보거나 보관할
              수 없습니다.
            </p>
          </Section>

          <Section
            id="ai"
            no="02"
            title="AI 상품명 최적화를 실행할 때 전송되는 정보"
          >
            <p>
              이용자가 &quot;AI 상품명 최적화&quot; 기능을 직접 실행한 경우에만, 정제
              대상인 <strong className="text-slate-200">상품명과 옵션 텍스트</strong>,
              적용할 글자 수 제한, 금지어 목록, 요청 건수가 서비스 서버를 거쳐 Google
              Gemini API로 전송됩니다.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                업로드한 파일 전체, 이미지, 상세페이지 URL, 판매가·원가 같은 가격
                정보는 전송하지 않습니다.
              </li>
              <li>
                운영자는 AI 요청과 응답을 별도 데이터베이스에 저장하지 않습니다.
                전송된 텍스트는 Google의 Gemini API 약관과 개인정보처리방침에 따라
                처리됩니다.
              </li>
              <li>
                기능을 실행하지 않거나 API 키가 설정되지 않은 경우에는 외부 전송 없이
                브라우저 안의 규칙 기반 정제 엔진만 동작합니다.
              </li>
            </ul>
          </Section>

          <Section id="analytics" no="03" title="방문 통계 (Vercel Web Analytics)">
            <p>
              서비스는 방문자 수와 유입 경로를 파악하기 위해 Vercel Web Analytics를
              사용합니다. 이 도구는 쿠키를 사용하지 않고, 페이지뷰·유입 경로·국가·기기
              종류·브라우저 같은 항목을 개인을 식별할 수 없는 형태로 집계합니다.
            </p>
            <p>
              집계 결과는 서비스 개선 목적으로만 사용하며, 특정 이용자를 추적하거나
              다른 정보와 결합해 개인을 알아내는 데 쓰지 않습니다.
            </p>
          </Section>

          <Section id="adsense" no="04" title="광고 (Google AdSense)와 쿠키">
            <p>
              서비스는 무료로 운영되며, 운영 비용을 충당하기 위해 Google AdSense를
              통한 광고를 게재할 수 있습니다. 광고가 게재되는 경우 Google을 포함한
              제3자 광고 사업자가 이용자의 브라우저에 쿠키를 저장하거나 읽어, 이전
              방문 기록을 바탕으로 관심사에 맞는 광고를 표시할 수 있습니다.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                Google은 광고 쿠키를 사용해 이용자가 이 사이트 및 다른 사이트를
                방문한 기록을 바탕으로 광고를 게재합니다.
              </li>
              <li>
                이용자는{" "}
                <a
                  className="font-semibold text-indigo-300 underline decoration-indigo-400/50 underline-offset-2 transition hover:text-indigo-200"
                  href="https://www.google.com/settings/ads"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Google 광고 설정
                </a>
                에서 맞춤형 광고를 끌 수 있습니다.
              </li>
              <li>
                제3자 광고 사업자의 맞춤형 광고는{" "}
                <a
                  className="font-semibold text-indigo-300 underline decoration-indigo-400/50 underline-offset-2 transition hover:text-indigo-200"
                  href="https://www.aboutads.info/choices/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  aboutads.info
                </a>
                에서 한 번에 해제할 수 있습니다.
              </li>
              <li>
                Google의 광고 관련 데이터 처리 방식은{" "}
                <a
                  className="font-semibold text-indigo-300 underline decoration-indigo-400/50 underline-offset-2 transition hover:text-indigo-200"
                  href="https://policies.google.com/technologies/ads?hl=ko"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Google 광고 정책 안내
                </a>
                에서 확인할 수 있습니다.
              </li>
              <li>
                브라우저 설정에서 쿠키를 차단하거나 삭제할 수 있으며, 이 경우에도
                파일 변환 기능은 그대로 사용할 수 있습니다. 광고는 맞춤형이 아닌
                일반 광고로 표시될 수 있습니다.
              </li>
            </ul>
          </Section>

          <Section id="collect" no="05" title="운영자가 직접 수집하는 정보">
            <p>
              서비스는 회원가입과 로그인을 요구하지 않으며, 이름·연락처·주소 같은
              개인정보를 입력받지 않습니다. 다만 이용자가 문의 메일을 보내는 경우
              메일 주소와 본문 내용이 운영자의 메일함에 남고, 이는 문의 응대가 끝난
              뒤 지체 없이 삭제합니다.
            </p>
            <p>
              서버 운영 과정에서 접속 기록(IP 주소, 요청 시각, 브라우저 정보)이
              호스팅 사업자인 Vercel에 의해 일정 기간 자동 보관될 수 있습니다. 이는
              서비스 안정성과 보안을 위한 최소한의 기록입니다.
            </p>
          </Section>

          <Section id="rights" no="06" title="이용자의 권리">
            <p>
              이용자는 언제든지 운영자가 보유한 자신의 정보에 대해 열람, 정정, 삭제,
              처리 정지를 요청할 수 있습니다. 업로드한 파일은 서버에 저장되지 않으므로
              별도 삭제 요청 없이 브라우저를 닫는 것만으로 사라지며, 문의 메일로 받은
              정보는 요청 시 즉시 삭제합니다.
            </p>
            <p>
              요청은 아래 문의처로 보내 주시면 되고, 운영자는 본인 확인 후 10일 이내에
              처리 결과를 알려 드립니다.
            </p>
          </Section>

          <Section id="children" no="07" title="만 14세 미만 이용자">
            <p>
              서비스는 만 14세 미만 아동을 대상으로 하지 않으며, 아동의 개인정보를
              의도적으로 수집하지 않습니다. 아동의 정보가 수집된 사실을 발견한 경우
              즉시 삭제합니다.
            </p>
          </Section>

          <Section id="change" no="08" title="방침의 변경과 문의처">
            <p>
              이 방침이 바뀌는 경우 시행일 7일 전부터 이 페이지에 변경 내용을
              게시합니다. 이용자에게 중대한 영향을 주는 변경은 30일 전에 알립니다.
            </p>
            <ul className="list-none space-y-1 pl-0">
              <li>
                운영자: <strong className="text-slate-200">KeepTrackStudio</strong>
              </li>
              <li>
                문의:{" "}
                <a
                  className="font-semibold text-indigo-300 underline decoration-indigo-400/50 underline-offset-2 transition hover:text-indigo-200"
                  href={`mailto:${CONTACT_EMAIL}`}
                >
                  {CONTACT_EMAIL}
                </a>
              </li>
              <li>시행일: {EFFECTIVE_DATE}</li>
            </ul>
          </Section>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-[11px] text-slate-400">
          <p>서비스 이용 조건은 이용약관에서 함께 확인할 수 있습니다.</p>
          <div className="flex flex-wrap gap-4 font-semibold">
            <a
              href={NOTION_DOC_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-300 underline decoration-indigo-400/50 underline-offset-2 transition hover:text-indigo-200"
            >
              노션 공식 문서 <span aria-hidden>↗</span>
              <span className="sr-only">(새 창)</span>
            </a>
            <Link
              href="/terms"
              className="text-slate-200 underline decoration-slate-600 underline-offset-2 transition hover:text-white"
            >
              이용약관 보기
            </Link>
            <Link
              href="/"
              className="text-slate-400 underline decoration-slate-600 underline-offset-2 transition hover:text-slate-100"
            >
              메인으로
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
