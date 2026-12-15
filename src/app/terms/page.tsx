import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "../../components/SiteFooter";

const EFFECTIVE_DATE = "2026년 12월 15일";
const CONTACT_EMAIL = "oyc2902@gmail.com";

export const metadata: Metadata = {
  title: "이용약관 | SellerPass",
  description:
    "SellerPass 무료 변환 도구의 제공 범위, 이용자의 책임, 판매자센터·쿠팡 윙 업로드 전 필수 열 확인 안내, KeepTrackStudio의 면책 및 문의처를 정리한 이용약관입니다.",
  alternates: { canonical: "/terms" },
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

export default function TermsPage() {
  return (
    <div className="relative isolate overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-40 -z-10 h-[30rem] bg-[radial-gradient(60%_60%_at_50%_0%,rgba(16,185,129,0.22),transparent_70%)]"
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
          이용약관
        </h1>
        <p className="mt-3 text-[12.5px] leading-relaxed text-slate-400">
          이 약관은 KeepTrackStudio(이하 &quot;운영자&quot;)가 무료로 제공하는
          SellerPass(이하 &quot;서비스&quot;)의 이용 조건을 정합니다. 서비스를
          사용하면 이 약관에 동의한 것으로 봅니다.
        </p>

        <div className="panel mt-8 space-y-7 p-5 sm:p-6">
          <Section id="purpose" no="01" title="목적과 적용 범위">
            <p>
              이 약관은 운영자가 제공하는 상품 데이터 변환 도구의 이용에 적용됩니다.
              운영자는 별도 공지 없이 약관을 개정할 수 있으며, 개정된 약관은 이
              페이지에 게시된 시점부터 효력이 발생합니다. 이용자에게 불리한 변경은
              시행일 7일 전에 미리 알립니다.
            </p>
          </Section>

          <Section id="service" no="02" title="서비스의 내용">
            <p>
              서비스는 해외몰에서 내려받은 상품 데이터(CSV·XLSX·XLS)를 국내 마켓 등록
              양식으로 바꿔 주는 무료 도구입니다. 회원가입이나 설치 없이 사용할 수
              있으며, 현재 제공하는 범위는 다음과 같습니다.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>파일 안의 열(컬럼)을 상품명·원가·옵션·이미지 등으로 자동 매핑</li>
              <li>금지어·특수문자·과다 공백·길이 초과 정리</li>
              <li>환율·수수료율·배송비·목표 마진율을 반영한 판매가 계산</li>
              <li>스마트스토어·쿠팡 및 범용 양식의 .xlsx 파일 생성과 다운로드</li>
              <li>선택 기능: Gemini 기반 상품명 번역·최적화 (API 키가 설정된 경우)</li>
            </ul>
            <p>
              모든 변환은 이용자의 브라우저 안에서 처리되며, 운영자는 업로드한 파일을
              전송받거나 보관하지 않습니다. 수집하는 정보의 범위는{" "}
              <Link
                className="font-semibold text-indigo-300 underline decoration-indigo-400/50 underline-offset-2 transition hover:text-indigo-200"
                href="/privacy"
              >
                개인정보처리방침
              </Link>
              에서 확인할 수 있습니다.
            </p>
          </Section>

          <Section id="limits" no="03" title="변환 결과의 한계와 업로드 전 최종 확인">
            <p>
              서비스가 만드는 파일은 상품 데이터 항목을 마켓 양식의 열 순서와 형식에
              맞춰 주는 보조 도구입니다. 실제 판매 등록은 판매자센터와 쿠팡 윙이
              요구하는 항목을 모두 충족해야 완료됩니다.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                판매자센터·쿠팡 윙이 요구하는 필수 열을 다운로드한 파일과 반드시 한 번
                대조해 주세요.
              </li>
              <li>
                카테고리 코드, 인증 정보, 고시정보, 배송·반품 조건처럼 마켓이 별도로
                요구하는 항목은 이용자가 직접 채워야 합니다.
              </li>
              <li>
                AI 번역·정제 결과에는 오역이나 의미가 달라진 표현이 섞일 수 있으므로,
                등록 전 상품명과 옵션을 확인해 주세요.
              </li>
              <li>
                마켓의 등록 정책과 금지 품목 기준은 수시로 바뀝니다. 업로드 결과와
                등록 가능 여부에 대한 최종 판단과 책임은 이용자에게 있습니다.
              </li>
            </ul>
          </Section>

          <Section id="duty" no="04" title="이용자의 의무">
            <ul className="list-disc space-y-1 pl-5">
              <li>
                이용자는 자신이 적법하게 보유한 데이터만 서비스에 올려야 하며, 타인의
                저작권·상표권·초상권을 침해하는 내용을 변환해서는 안 됩니다.
              </li>
              <li>
                허위 상품 정보, 판매 금지 품목, 관계 법령이나 마켓 정책을 위반하는
                상품의 등록을 목적으로 서비스를 사용할 수 없습니다.
              </li>
              <li>
                자동화된 수단으로 과도한 요청을 보내거나 서비스의 정상 운영을 방해하는
                행위를 할 수 없습니다.
              </li>
            </ul>
          </Section>

          <Section id="ip" no="05" title="지식재산권">
            <p>
              서비스의 화면, 코드, 문구, 마켓 양식 프리셋 등 운영자가 만든 요소에 대한
              권리는 운영자에게 있습니다. 이용자가 올린 데이터와 그 변환 결과에 대한
              권리는 이용자에게 있으며, 운영자는 이를 사용하지 않습니다.
            </p>
          </Section>

          <Section id="fee" no="06" title="요금과 광고">
            <p>
              서비스는 현재 무료로 제공됩니다. 운영 비용을 충당하기 위해 광고를 게재할
              수 있으며, 광고에 관한 쿠키 사용과 해제 방법은 개인정보처리방침에
              안내합니다. 향후 유료 기능을 도입하는 경우에는 대상 기능과 요금을 미리
              공지하고, 무료로 제공하던 범위를 이용자에게 불리하게 축소하지 않습니다.
            </p>
          </Section>

          <Section id="change" no="07" title="서비스의 변경과 중단">
            <p>
              운영자는 서비스의 내용을 개선하거나 일부 기능을 변경·중단할 수 있습니다.
              점검, 장애, 호스팅 사업자의 사정으로 서비스가 일시 중단될 수 있으며,
              중단 전에 가능한 범위에서 이 페이지나 서비스 화면으로 알립니다.
            </p>
          </Section>

          <Section id="disclaimer" no="08" title="면책">
            <p>
              운영자는 서비스를 있는 그대로 제공하며, 다음 사항에 대해 책임을 지지
              않습니다.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                변환 결과의 정확성, 완전성, 특정 마켓 등록 성공 여부를 보증하지
                않습니다.
              </li>
              <li>
                판매 실적, 마진, 노출 순위 등 서비스 이용과 관련해 발생한 영업상
                결과에 대해 책임지지 않습니다.
              </li>
              <li>
                이용자의 기기 문제, 브라우저 종료, 파일 자체의 손상으로 변환 결과를
                잃은 경우 책임지지 않습니다. 브라우저에서 처리되는 특성상 원본 파일은
                이용자가 보관해 주세요.
              </li>
              <li>
                천재지변, 통신 장애, 외부 API(Google Gemini, 호스팅 사업자) 장애처럼
                운영자의 통제를 벗어난 사유로 생긴 손해에 대해 책임지지 않습니다.
              </li>
              <li>
                무료로 제공되는 서비스와 관련해 운영자의 고의 또는 중대한 과실이 없는
                한 손해배상 책임을 지지 않습니다.
              </li>
            </ul>
          </Section>

          <Section id="law" no="09" title="준거법과 분쟁 해결">
            <p>
              이 약관은 대한민국 법령에 따라 해석되고 적용됩니다. 서비스 이용과 관련해
              분쟁이 생긴 경우 운영자와 이용자는 성실히 협의해 해결하며, 협의가 이루어지지
              않으면 민사소송법이 정한 관할 법원에 제기합니다.
            </p>
          </Section>

          <Section id="contact" no="10" title="문의처">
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
          <p>개인정보 처리 방식은 개인정보처리방침에서 확인할 수 있습니다.</p>
          <div className="flex gap-4 font-semibold">
            <Link
              href="/privacy"
              className="text-slate-200 underline decoration-slate-600 underline-offset-2 transition hover:text-white"
            >
              개인정보처리방침 보기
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
