import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { bySitesDesc, campsInSigungu, facilityCounts, getSigungu, petStats, regions, typeCounts } from "@/lib/data";
import type { Camp } from "@/lib/types";
import { absUrl } from "@/lib/site";
import { DATA_NOTE, RESERVE_NOTE, n, percent, sigunguFaq, sigunguIntro } from "@/lib/text";
import Breadcrumb, { breadcrumbJsonLd } from "@/components/Breadcrumb";
import CampCard, { CampRow, type CampSlim } from "@/components/CampCard";
import Faq, { faqJsonLd } from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import AdSlot from "@/components/AdSlot";

export const dynamicParams = false;

const LIST_HEAD = 50;
const LIST_MORE = 120;

const slim = (c: Camp): CampSlim => ({
  slug: c.slug,
  name: c.name,
  sido: c.sido,
  sigungu: c.sigungu,
  sidoSlug: c.sidoSlug,
  sigunguSlug: c.sigunguSlug,
  types: c.types,
  sites: c.sites,
  address: c.address,
  pet: c.pet,
  electric: c.electric,
  pool: c.pool,
  detail: c.detail,
});

function Rows({ items }: { items: CampSlim[] }) {
  return (
    <>
      {items.map((c) => (
        <CampRow key={c.slug} c={c} />
      ))}
    </>
  );
}

export function generateStaticParams() {
  const limit = Number(process.env.SSG_LIMIT || 0);
  const all = regions.flatMap((r) => r.sigungu.map((sg) => ({ sido: r.slug, sigungu: sg.slug })));
  return limit > 0 ? all.slice(0, Math.max(20, Math.ceil(limit / 10))) : all;
}

type Props = { params: Promise<{ sido: string; sigungu: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { sido, sigungu } = await params;
  const found = getSigungu(sido, sigungu);
  if (!found) return {};
  const list = campsInSigungu(sido, sigungu);
  const title = `${found.sigungu.name} 캠핑장 ${n(found.sigungu.count)}곳 — 글램핑 ${n(found.sigungu.glamping)}·오토캠핑 ${n(
    found.sigungu.auto
  )}`;
  const description = `${found.region.name} ${found.sigungu.name} 캠핑장 ${n(found.sigungu.count)}곳. 글램핑 ${n(
    found.sigungu.glamping
  )}곳, 카라반 ${n(found.sigungu.caravan)}곳, 자동차야영장 ${n(found.sigungu.auto)}곳, 일반야영장 ${n(
    found.sigungu.general
  )}곳. ${list
    .slice(0, 3)
    .map((c) => c.name)
    .join(", ")}${list.length > 3 ? " 등" : ""} 부대시설과 지도 위치를 확인하세요.`;
  return {
    title,
    description,
    alternates: { canonical: `/region/${found.region.slug}/${found.sigungu.slug}` },
    openGraph: { title, description, url: absUrl(`/region/${found.region.slug}/${found.sigungu.slug}`), type: "article" },
  };
}

export default async function SigunguPage({ params }: Props) {
  const { sido, sigungu } = await params;
  const found = getSigungu(sido, sigungu);
  if (!found) notFound();
  const { region, sigungu: sg } = found;
  const list = campsInSigungu(sido, sigungu);
  const intro = sigunguIntro(region, sg, list);
  const faqs = sigunguFaq(region, sg, list);
  const others = region.sigungu.filter((s) => s.slug !== sg.slug);
  const top = [...list].sort(bySitesDesc).slice(0, 6);
  const pets = petStats(list);
  const types = typeCounts(list);
  const facilities = facilityCounts(list).filter((f) => f.count > 0).slice(0, 6);

  const sorted = [...list].sort((a, b) => a.name.localeCompare(b.name, "ko")).map(slim);
  const head = sorted.slice(0, LIST_HEAD);
  const rest = sorted.slice(LIST_HEAD, LIST_HEAD + LIST_MORE);
  const named = sorted.slice(LIST_HEAD + LIST_MORE);

  return (
    <div className="wrap py-6 sm:py-8">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "홈", href: absUrl("/") },
            { name: region.name, href: absUrl(`/region/${region.slug}`) },
            { name: sg.name, href: absUrl(`/region/${region.slug}/${sg.slug}`) },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: `${sg.name} 캠핑장 목록`,
            url: absUrl(`/region/${region.slug}/${sg.slug}`),
            inLanguage: "ko-KR",
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: list.length,
              itemListElement: list.slice(0, 40).map((c, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: c.name,
                url: absUrl(`/camp/${c.slug}`),
              })),
            },
          },
          faqJsonLd(faqs),
        ]}
      />

      <Breadcrumb
        items={[{ name: "홈", href: "/" }, { name: region.name, href: `/region/${region.slug}` }, { name: sg.name }]}
      />

      <header className="mt-3">
        <p className="text-[13px] font-bold text-mint-600">
          <Link href={`/region/${region.slug}`} className="hover:underline">
            {region.name}
          </Link>
        </p>
        <h1 className="mt-1 text-[25px] font-extrabold leading-tight text-deep-900 sm:text-[32px]">
          {sg.name} 캠핑장 {n(sg.count)}곳
          <span className="mt-1 block text-[15px] font-semibold text-ink-500 sm:text-[17px]">
            글램핑 {n(sg.glamping)} · 카라반 {n(sg.caravan)} · 오토캠핑 {n(sg.auto)} · 텐트 {n(sg.general)}
          </span>
        </h1>
      </header>

      <section className="mt-5 space-y-3 text-[15px] leading-[1.85] text-ink-700">
        {intro.map((p) => (
          <p key={p.slice(0, 24)}>{p}</p>
        ))}
      </section>

      <dl className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { k: "캠핑장", v: `${n(sg.count)}곳` },
          { k: "사이트 합계", v: `${n(sg.sites)}면` },
          { k: "반려동물 동반", v: `${n(sg.petOk)}곳` },
          { k: "전기 사용", v: `${n(sg.electric)}곳` },
        ].map((s) => (
          <div key={s.k} className="card px-3 py-3 text-center">
            <dt className="text-[12px] text-ink-500">{s.k}</dt>
            <dd className="mt-0.5 text-[19px] font-extrabold text-deep-900">{s.v}</dd>
          </div>
        ))}
      </dl>

      <AdSlot slot="sigungu-top" />

      <section className="mt-6">
        <h2 className="text-[19px] font-extrabold text-deep-900">사이트가 많은 캠핑장</h2>
        <p className="mt-1 text-[13.5px] text-ink-500">규모가 큰 순서입니다. 사이트 구성과 부대시설을 함께 확인하세요.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {top.map((c) => (
            <CampCard key={c.slug} c={c} />
          ))}
        </div>
      </section>

      <section className="mt-8 grid gap-3 sm:grid-cols-2">
        <div className="card p-4">
          <p className="text-[13.5px] font-bold text-deep-900">유형 구성</p>
          <ul className="mt-2 space-y-1.5">
            {types.map((t) => (
              <li key={t.key} className="flex items-center gap-2 text-[13.5px]">
                <span className="min-w-0 flex-1 truncate text-ink-700">{t.label}</span>
                <span className="shrink-0 font-semibold text-deep-900">{n(t.count)}곳</span>
                <span className="w-10 shrink-0 text-right text-[12px] text-ink-500">{t.share}%</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-4">
          <p className="text-[13.5px] font-bold text-deep-900">많이 등록된 부대시설</p>
          <ul className="mt-2 space-y-1.5">
            {facilities.map((f) => (
              <li key={f.key} className="flex items-center gap-2 text-[13.5px]">
                <span className="min-w-0 flex-1 truncate text-ink-700">{f.label}</span>
                <span className="shrink-0 font-semibold text-deep-900">{n(f.count)}곳</span>
                <span className="w-10 shrink-0 text-right text-[12px] text-ink-500">{f.share}%</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <p className="mt-3 text-[13px] leading-relaxed text-ink-500">
        반려동물 동반 가능 {n(pets.ok)}곳, 소형견만 가능 {n(pets.small)}곳, 불가 {n(pets.no)}곳입니다.
      </p>

      <section className="mt-8">
        <h2 className="text-[19px] font-extrabold text-deep-900">{sg.name} 캠핑장 전체 목록</h2>
        <p className="mt-1 text-[13.5px] text-ink-500">
          가나다순입니다. ‘지도’를 누르면 카카오맵에서 위치를 확인할 수 있습니다. 이름을 누르면 사이트 구성과 부대시설,
          이용 팁을 볼 수 있습니다.
        </p>
        <ul className="mt-3 divide-y divide-ink-100 overflow-hidden rounded-2xl border border-ink-100 bg-white">
          <Rows items={head} />
        </ul>
        {rest.length > 0 && (
          <details className="mt-3 overflow-hidden rounded-2xl border border-ink-100 bg-white">
            <summary className="cursor-pointer list-none px-4 py-3 text-[14px] font-semibold text-deep-900 marker:hidden">
              나머지 {n(rest.length + named.length)}곳 더 보기 <span className="text-ink-500">▾</span>
            </summary>
            <ul className="divide-y divide-ink-100 border-t border-ink-100">
              <Rows items={rest} />
            </ul>
            {named.length > 0 && (
              <div className="border-t border-ink-100 px-4 py-3">
                <p className="text-[12.5px] text-ink-500">이름순 나머지 {n(named.length)}곳</p>
                <ul className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1 sm:grid-cols-3">
                  {named.map((c) => (
                    <li key={c.slug} className="truncate text-[12.5px]">
                      {c.detail ? (
                        <Link href={`/camp/${c.slug}`} className="text-ink-700 hover:text-deep-900 hover:underline">
                          {c.name}
                        </Link>
                      ) : (
                        <span className="text-ink-700">{c.name}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </details>
        )}
      </section>

      <section className="mt-8">
        <Faq items={faqs} title={`${sg.name} 캠핑장 자주 묻는 질문`} />
      </section>

      <section className="mt-8">
        <h2 className="text-[18px] font-extrabold text-deep-900">{region.name}의 다른 시·군·구</h2>
        <ul className="mt-2.5 flex flex-wrap gap-1.5">
          {others.map((s) => (
            <li key={s.slug}>
              <Link
                href={`/region/${region.slug}/${s.slug}`}
                className="chip border border-ink-100 bg-white px-2.5 py-1.5 text-ink-700 hover:border-ink-300"
              >
                {s.name}
                <span className="text-ink-500">{n(s.count)}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[13.5px] leading-relaxed text-ink-500">
          처음 캠핑을 떠나신다면 <Link href="/guide" className="font-semibold text-deep-900 underline">캠핑 가이드</Link>에서
          유형별 차이와 준비물, 예약 시기를 확인하세요. 반려동물과 함께라면{" "}
          <Link href="/theme/pet" className="font-semibold text-deep-900 underline">반려동물 동반 캠핑장</Link> 목록이
          편합니다.
        </p>
      </section>

      <section className="mt-8 rounded-2xl bg-ink-100/60 p-4 text-[12px] leading-relaxed text-ink-500">
        <p>{DATA_NOTE}</p>
        <p className="mt-1.5">{RESERVE_NOTE}</p>
        <p className="mt-1.5">반려동물 동반 비율은 {percent(sg.petOk, sg.count)}%입니다.</p>
      </section>
    </div>
  );
}
