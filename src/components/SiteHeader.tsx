import Link from "next/link";

const NAV = [
  { href: "/#why", label: "왜 필요할까" },
  { href: "/#workspace", label: "변환 워크스페이스" },
  { href: "/#how", label: "사용법" },
  { href: "/guide", label: "가이드" },
  { href: "/#faq", label: "FAQ" },
];

/** 홈과 가이드 페이지가 함께 쓰는 상단 내비게이션. 링크는 어느 페이지에서든 동작하도록 루트 기준으로 둔다. */
export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/5 bg-slate-950/70 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-indigo-400 to-emerald-400 text-sm font-black text-slate-950">
            S
          </span>
          <span className="text-sm font-black tracking-tight text-slate-50">SellerPass</span>
          <span className="hidden rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-slate-400 sm:inline">
            MVP v1
          </span>
        </Link>
        <nav className="hidden items-center gap-5 text-xs font-semibold text-slate-400 sm:flex">
          {NAV.map((item) => (
            <Link key={item.href} className="transition hover:text-slate-100" href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/#workspace"
          className="rounded-lg bg-indigo-500 px-3 py-1.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-400"
        >
          무료로 변환하기
        </Link>
      </div>
    </header>
  );
}
