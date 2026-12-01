import Link from "next/link";
import type { Camp } from "@/lib/types";
import { kakaoMapUrl, naverMapUrl } from "@/lib/site";
import { n, petText, shortSummary } from "@/lib/text";

function badges(c: Camp) {
  const list: { text: string; cls: string }[] = [];
  if (c.glamping) list.push({ text: `글램핑 ${c.glamping}`, cls: "bg-deep-900 text-mint-200" });
  if (c.caravan) list.push({ text: `카라반 ${c.caravan}`, cls: "bg-deep-800 text-mint-200" });
  if (c.auto) list.push({ text: `오토 ${c.auto}`, cls: "bg-mint-50 text-mint-700 ring-1 ring-mint-200" });
  if (c.general && !c.glamping && !c.caravan && !c.auto)
    list.push({ text: `텐트 ${c.general}`, cls: "bg-mint-50 text-mint-700 ring-1 ring-mint-200" });
  if (c.pool) list.push({ text: "물놀이장", cls: "bg-volt-50 text-volt-700 ring-1 ring-volt-200" });
  if (c.pet === "ok") list.push({ text: "반려동물", cls: "bg-ink-100 text-ink-700" });
  if (c.pet === "small") list.push({ text: "반려동물(소형견)", cls: "bg-ink-100 text-ink-700" });
  return list.slice(0, 4);
}

export default function CampCard({ c, showAddress = true }: { c: Camp; showAddress?: boolean }) {
  return (
    <article className="card flex h-full flex-col p-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {badges(c).map((b) => (
          <span key={b.text} className={`chip ${b.cls}`}>
            {b.text}
          </span>
        ))}
        <span className="ml-auto max-w-[45%] truncate text-[12px] text-ink-500">
          {c.sido} {c.sigungu}
        </span>
      </div>

      <h3 className="mt-2 text-[16.5px] font-extrabold leading-snug text-deep-900">
        {c.detail ? (
          <Link href={`/camp/${c.slug}`} className="hover:underline underline-offset-4">
            {c.name}
          </Link>
        ) : (
          c.name
        )}
      </h3>
      {showAddress && <p className="mt-1 text-[12.5px] leading-relaxed text-ink-500">{c.address}</p>}

      <p className="mt-2 text-[13px] font-semibold text-deep-900">
        {c.sites ? `${n(c.sites)}면` : "사이트 수 미표기"}
        <span className="ml-1.5 font-normal text-ink-500">· {c.types.length ? c.types.join("·") : "유형 미표기"}</span>
      </p>
      <p className="mt-1 text-[12px] leading-relaxed text-ink-500">
        {c.facilityLabels.length ? c.facilityLabels.slice(0, 4).join(" · ") : "부대시설 정보 없음"} · {petText(c)}
      </p>

      <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
        <a
          href={naverMapUrl(c.name, c.address)}
          target="_blank"
          rel="nofollow noopener"
          className="rounded-lg bg-mint-50 px-3 py-2 text-[12.5px] font-bold text-mint-700 ring-1 ring-mint-200"
        >
          네이버지도
        </a>
        <a
          href={kakaoMapUrl(c.name, c.address)}
          target="_blank"
          rel="nofollow noopener"
          className="rounded-lg bg-white px-3 py-2 text-[12.5px] font-bold text-ink-700 ring-1 ring-ink-300"
        >
          카카오맵
        </a>
        {c.detail ? (
          <Link
            href={`/camp/${c.slug}`}
            className="ml-auto self-center px-1 text-[12.5px] font-bold text-deep-900 hover:underline"
          >
            상세 →
          </Link>
        ) : (
          <Link
            href={`/region/${c.sidoSlug}/${c.sigunguSlug}`}
            className="ml-auto self-center px-1 text-[12.5px] font-bold text-ink-500 hover:underline"
          >
            지역 목록 →
          </Link>
        )}
      </div>
    </article>
  );
}

export type CampSlim = Pick<
  Camp,
  "slug" | "name" | "sido" | "sigungu" | "sidoSlug" | "sigunguSlug" | "types" | "sites" | "address" | "pet" | "electric" | "pool" | "detail"
>;

export function CampRow({ c }: { c: CampSlim }) {
  return (
    <li className="flex items-center gap-2.5 px-3.5 py-2.5">
      <div className="min-w-0 flex-1">
        {c.detail ? (
          <Link href={`/camp/${c.slug}`} className="block truncate text-[14.5px] font-bold text-deep-900 hover:underline">
            {c.name}
          </Link>
        ) : (
          <p className="truncate text-[14.5px] font-bold text-deep-900">{c.name}</p>
        )}
        <p className="truncate text-[11.5px] text-ink-500">{shortSummary(c as Camp)}</p>
      </div>
      <span className="shrink-0 text-[12px] font-semibold text-deep-900">{c.sites ? `${n(c.sites)}면` : "—"}</span>
      <a
        href={kakaoMapUrl(c.name, c.address)}
        target="_blank"
        rel="nofollow noopener"
        className="shrink-0 text-[12px] font-bold text-mint-700 hover:underline"
      >
        지도
      </a>
    </li>
  );
}
