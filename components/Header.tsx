import Link from "next/link";
import { SITE } from "@/lib/site";

export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-ink-100 bg-white/95 backdrop-blur">
      <div className="wrap flex h-16 items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2" aria-label={`${SITE.name} 홈`}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-deep-900">
            <TentIcon />
          </span>
          <span className="leading-tight">
            <span className="block text-[16px] font-extrabold text-deep-900">{SITE.name}</span>
            <span className="hidden text-[11px] font-medium text-ink-500 sm:block">전국 캠핑장 찾기</span>
          </span>
        </Link>

        <nav
          aria-label="주요 메뉴"
          className="flex items-center gap-0.5 whitespace-nowrap text-[12.5px] font-semibold text-ink-700 sm:gap-2 sm:text-[14px]"
        >
          <Link href="/#regions" className="rounded-lg px-2 py-2 hover:bg-ink-100">
            지역별
          </Link>
          <Link href="/#themes" className="rounded-lg px-2 py-2 hover:bg-ink-100">
            유형별
          </Link>
          <Link href="/guide" className="rounded-lg px-2 py-2 hover:bg-ink-100">
            가이드
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function TentIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="#a9d6b2" strokeWidth="1.8" aria-hidden="true">
      <path d="M12 4.2 3 19.6h18L12 4.2Z" fill="#a9d6b2" stroke="none" />
      <path d="M12 19.6V11.4l-4.2 8.2" stroke="#12352a" strokeWidth="2.1" strokeLinejoin="round" />
      <path d="M1.8 19.6h20.4" strokeLinecap="round" />
    </svg>
  );
}

export function PinIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z" strokeLinejoin="round" />
      <circle cx="12" cy="10" r="2.6" />
    </svg>
  );
}

export function FireIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <path d="M12 3s4.5 4.2 4.5 8.2a4.5 4.5 0 0 1-9 0C7.5 9 9 7.5 9 7.5s.5 2 1.7 2.6C11 8 12 5.6 12 3Z" strokeLinejoin="round" />
      <path d="M12 21c3.6 0 6-2.4 6-5.6 0-1.2-.3-2.3-.8-3.3" strokeLinecap="round" />
      <path d="M6 21h12" strokeLinecap="round" />
    </svg>
  );
}
