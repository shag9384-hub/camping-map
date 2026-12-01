import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { bySitesDesc, campsInSido, facilityCounts, getRegion, petStats, regions, typeCounts } from "@/lib/data";
import { absUrl } from "@/lib/site";
import { DATA_NOTE, RESERVE_NOTE, n, percent, regionFaq, regionIntro } from "@/lib/text";
import Breadcrumb, { breadcrumbJsonLd } from "@/components/Breadcrumb";
import CampCard from "@/components/CampCard";
import Faq, { faqJsonLd } from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import AdSlot from "@/components/AdSlot";
import RegionNav from "@/components/RegionNav";
import { THEMES } from "@/lib/themes";

export const dynamicParams = false;

export function generateStaticParams() {
  return regions.map((r) => ({ sido: r.slug }));
}

type Props = { params: Promise<{ sido: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { sido } = await params;
  const region = getRegion(sido);
  if (!region) return {};
  const title = `${region.name} 캠핑장 ${n(region.count)}곳 — 글램핑 ${n(region.glamping)}·카라반 ${n(region.caravan)}`;
  const description = `${region.name}에 등록된 캠핑장 ${n(region.count)}곳을 시·군·구별로 정리했습니다. 글램핑 ${n(
    region.glamping
  )}곳, 카라반 ${n(region.caravan)}곳, 자동차야영장 ${n(region.auto)}곳, 일반야영장 ${n(
    region.general
  )}곳. 반려동물 동반 ${n(region.petOk)}곳, 전기 사용 ${n(region.electric)}곳.`;
  return {
    title,
    description,
    alternates: { canonical: `/region/${region.slug}` },
    openGraph: { title, description, url: absUrl(`/region/${region.slug}`), type: "article" },
  };
}

export default async function RegionPage({ params }: Props) {
  const { sido } = await params;
  const region = getRegion(sido);
  if (!region) notFound();
  const list = campsInSido(sido);
  const intro = regionIntro(region, list);
  const faqs = regionFaq(region, list);
  const top = [...list].sort(bySitesDesc).slice(0, 6);
  const pets = petStats(list);
  const types = typeCounts(list);
  const facilities = facilityCounts(list).filter((f) => f.count > 0);
  const themed = THEMES.map((t) => ({ t, count: list.filter(t.match).length })).filter((x) => x.count > 0);

  return (
    <div className="wrap py-6 sm:py-8">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "홈", href: absUrl("/") },
            { name: region.name, href: absUrl(`/region/${region.slug}`) },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: `${region.name} 캠핑장 목록`,
            url: absUrl(`/region/${region.slug}`),
            inLanguage: "ko-KR",
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: region.count,
              itemListElement: top.map((c, i) => ({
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

      <Breadcrumb items={[{ name: "홈", href: "/" }, { name: "지역별 찾기", href: "/#regions" }, { name: region.name }]} />

      <header className="mt-3">
        <p className="text-[13px] font-bold text-mint-600">{region.fullName}</p>
        <h1 className="mt-1 text-[25px] font-extrabold leading-tight text-deep-900 sm:text-[34px]">
          {region.name} 캠핑장 {n(region.count)}곳
          <span className="mt-1 block text-[15px] font-semibold text-ink-500 sm:text-[17px]">
            글램핑 {n(region.glamping)} · 카라반 {n(region.caravan)} · 오토캠핑 {n(region.auto)} · 텐트 {n(region.general)}
          </span>
        </h1>
      </header>

      <dl className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { k: "캠핑장", v: `${n(region.count)}곳` },
          { k: "사이트 합계", v: `${n(region.sites)}면` },
          { k: "반려동물 동반", v: `${n(region.petOk)}곳` },
          { k: "전기 사용", v: `${n(region.electric)}곳` },
        ].map((s) => (
          <div key={s.k} className="card px-3 py-3 text-center">
            <dt className="text-[12px] text-ink-500">{s.k}</dt>
            <dd className="mt-0.5 text-[19px] font-extrabold text-deep-900">{s.v}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-6 space-y-3 text-[15px] leading-[1.85] text-ink-700">
        {intro.map((p) => (
          <p key={p.slice(0, 24)}>{p}</p>
        ))}
      </section>

      <AdSlot slot="region-top" />

      <section aria-labelledby="sigungu-heading" className="mt-8">
        <h2 id="sigungu-heading" className="text-[20px] font-extrabold text-deep-900">
          {region.name} 시·군·구별 보기
        </h2>
        <p className="mt-1 text-[13.5px] text-ink-500">
          시·군·구를 선택하면 해당 지역 캠핑장 전체와 사이트 구성, 부대시설을 볼 수 있습니다.
        </p>
        <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {region.sigungu.map((sg) => (
            <li key={sg.slug}>
              <Link
                href={`/region/${region.slug}/${sg.slug}`}
                className="card flex items-center justify-between gap-2 px-3.5 py-3 text-[14px] font-semibold text-deep-900 hover:border-mint-200"
              >
                <span className="truncate">{sg.name}</span>
                <span className="chip bg-ink-100 text-[11.5px] text-ink-700">{n(sg.count)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="composition-heading" className="mt-10">
        <h2 id="composition-heading" className="text-[20px] font-extrabold text-deep-900">
          {region.name} 캠핑장 구성
        </h2>
        <p className="mt-1 text-[13.5px] text-ink-500">
          한 캠핑장이 여러 유형을 함께 운영해 유형별 합계는 전체 캠핑장 수보다 큽니다.
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="card p-4">
            <p className="text-[13.5px] font-bold text-deep-900">유형</p>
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
            <p className="text-[13.5px] font-bold text-deep-900">부대시설 (등록 기준)</p>
            <ul className="mt-2 space-y-1.5">
              {facilities.slice(0, 6).map((f) => (
                <li key={f.key} className="flex items-center gap-2 text-[13.5px]">
                  <span className="min-w-0 flex-1 truncate text-ink-700">{f.label}</span>
                  <span className="shrink-0 font-semibold text-deep-900">{n(f.count)}곳</span>
                  <span className="w-10 shrink-0 text-right text-[12px] text-ink-500">{f.share}%</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-3 text-[13px] leading-relaxed text-ink-500">
          반려동물 동반 가능 {n(pets.ok)}곳, 소형견만 가능 {n(pets.small)}곳, 불가 {n(pets.no)}곳, 미확인{" "}
          {n(pets.unknown)}곳입니다. 전체의 {pets.share}%가 반려동물과 함께 갈 수 있는 곳입니다.
        </p>
      </section>

      <section aria-labelledby="top-heading" className="mt-10">
        <h2 id="top-heading" className="text-[20px] font-extrabold text-deep-900">
          {region.name}에서 사이트가 많은 캠핑장
        </h2>
        <p className="mt-1 text-[13.5px] text-ink-500">
          사이트 수가 등록된 캠핑장을 규모순으로 보여 줍니다. 규모가 크면 부대시설이 다양하고 예약이 수월한 편입니다.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {top.map((c) => (
            <CampCard key={c.slug} c={c} />
          ))}
        </div>
      </section>

      <section aria-labelledby="theme-heading" className="mt-10">
        <h2 id="theme-heading" className="text-[18px] font-extrabold text-deep-900">
          {region.name}에서 유형·시설별로 찾기
        </h2>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {themed.map(({ t, count }) => (
            <li key={t.slug}>
              <Link
                href={`/theme/${t.slug}`}
                className="chip border border-ink-100 bg-white px-2.5 py-1.5 text-ink-700 hover:border-ink-300"
              >
                {t.name}
                <span className="text-ink-500">{n(count)}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[12px] text-ink-500">
          전국 기준 목록이며, 숫자는 {region.name}에서 해당 조건의 캠핑장 수입니다.
        </p>
      </section>

      <AdSlot slot="region-bottom" />

      <section className="mt-10">
        <Faq items={faqs} title={`${region.name} 캠핑장 자주 묻는 질문`} />
      </section>

      <RegionNav current={region.slug} />

      <section className="mt-8 rounded-2xl bg-ink-100/60 p-4 text-[12px] leading-relaxed text-ink-500">
        <p>{DATA_NOTE}</p>
        <p className="mt-1.5">{RESERVE_NOTE}</p>
        <p className="mt-1.5">
          {region.name} 캠핑장 가운데 좌표가 등록된 곳은 {n(region.coords)}곳으로, 나머지는 주소로 지도를 검색합니다.
          반려동물 동반 비율은 {percent(region.petOk, region.count)}%입니다.
        </p>
      </section>
    </div>
  );
}
