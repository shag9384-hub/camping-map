import Link from "next/link";
import type { Metadata } from "next";
import { camps, meta, regions } from "@/lib/data";
import { SITE } from "@/lib/site";
import { DATA_NOTE, RESERVE_NOTE, homeFaq, n, percent } from "@/lib/text";
import { THEMES } from "@/lib/themes";
import SearchWidget from "@/components/SearchWidget";
import CampCard from "@/components/CampCard";
import PartnerPicks from "@/components/PartnerPicks";
import Faq, { faqJsonLd } from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import AdSlot from "@/components/AdSlot";

export const metadata: Metadata = {
  title: SITE.title,
  description: SITE.description,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const faqs = homeFaq();
  const glamCamps = camps.filter((c) => c.glamping + c.caravan > 0).sort((a, b) => (b.sites ?? 0) - (a.sites ?? 0)).slice(0, 6);
  const bigSigungu = regions
    .flatMap((r) => r.sigungu.map((sg) => ({ ...sg, sido: r.name, sidoSlug: r.slug })))
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: SITE.name,
            url: SITE.url,
            description: SITE.description,
            inLanguage: "ko-KR",
            publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
          },
          faqJsonLd(faqs),
        ]}
      />

      <section className="bg-deep-900 pb-8 pt-10 text-white sm:pt-14">
        <div className="wrap">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[12px] font-semibold text-mint-200">
            공공데이터 기반 · {meta.sourcePrimaryDate} 기준 캠핑장 {n(meta.camps)}곳
          </p>
          <h1 className="mt-4 text-[27px] font-extrabold leading-[1.32] tracking-tight sm:text-[40px]">
            이번 주말 갈 캠핑장,
            <br />
            <span className="text-mint-200">유형과 시설</span>로 한눈에
          </h1>
          <p className="mt-3 max-w-2xl text-[14.5px] leading-relaxed text-white/75 sm:text-[16px]">
            전국 등록 야영장 {n(meta.camps)}곳을 정리했습니다. 오토캠핑·글램핑·카라반 구분과 사이트 수, 전기·온수·물놀이장
            같은 부대시설, 반려동물 동반 여부를 확인하고 지도로 바로 이동하세요.
          </p>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-white/80">
            <span>
              글램핑 <strong className="text-[17px] text-white">{n(meta.glamping)}</strong>곳
            </span>
            <span>
              카라반 <strong className="text-[17px] text-white">{n(meta.caravan)}</strong>곳
            </span>
            <span>
              오토캠핑 <strong className="text-[17px] text-white">{n(meta.auto)}</strong>곳
            </span>
            <span>
              텐트 <strong className="text-[17px] text-white">{n(meta.general)}</strong>곳
            </span>
            <span>
              <strong className="text-[17px] text-white">{meta.sidoCount}</strong>개 시·도 {meta.sigunguCount}개 시·군·구
            </span>
          </div>
        </div>
      </section>

      <div className="wrap -mt-4">
        <SearchWidget regions={regions.map((r) => ({ name: r.name, slug: r.slug, count: r.count }))} />
      </div>

      <div className="wrap mt-10 space-y-14">
        <AdSlot slot="home-top" />

        <section id="regions" aria-labelledby="regions-heading">
          <h2 id="regions-heading" className="text-[22px] font-extrabold text-deep-900">
            시·도별 캠핑장
          </h2>
          <p className="mt-1 text-[14px] text-ink-500">
            우리 지역을 선택하면 시·군·구별 캠핑장과 유형·시설 구성을 볼 수 있습니다.
          </p>
          <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {regions.map((r) => (
              <li key={r.slug}>
                <Link
                  href={`/region/${r.slug}`}
                  className="card flex h-full flex-col justify-between p-4 transition hover:-translate-y-0.5 hover:border-mint-200 hover:shadow-sm"
                >
                  <span className="text-[16px] font-extrabold text-deep-900">{r.name}</span>
                  <span className="mt-1 text-[12.5px] text-ink-500">
                    캠핑장 {n(r.count)}곳 · 글램핑 {n(r.glamping)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section id="themes" aria-labelledby="themes-heading">
          <h2 id="themes-heading" className="text-[22px] font-extrabold text-deep-900">
            유형·시설별로 찾기
          </h2>
          <p className="mt-1 text-[14px] text-ink-500">
            숙박형으로 떠날지, 텐트를 세울지, 아이와 물놀이를 할지 먼저 정하면 고르기 쉽습니다.
          </p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {THEMES.map((t) => {
              const count = camps.filter(t.match).length;
              return (
                <li key={t.slug}>
                  <Link
                    href={`/theme/${t.slug}`}
                    className="card flex items-center justify-between gap-2 px-4 py-3.5 hover:border-mint-200"
                  >
                    <span className="text-[14.5px] font-bold text-deep-900">{t.name}</span>
                    <span className="chip bg-ink-100 text-[11.5px] text-ink-700">{n(count)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="sigungu-heading">
          <h2 id="sigungu-heading" className="text-[22px] font-extrabold text-deep-900">
            캠핑장이 가장 많은 시·군·구
          </h2>
          <p className="mt-1 text-[14px] text-ink-500">
            전국에서 등록된 캠핑장이 많은 지역입니다. 주말 예약은 이 지역부터 마감되기 쉽습니다.
          </p>
          <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {bigSigungu.map((sg) => (
              <li key={`${sg.sidoSlug}-${sg.slug}`}>
                <Link
                  href={`/region/${sg.sidoSlug}/${sg.slug}`}
                  className="card flex items-center justify-between gap-2 px-3.5 py-3 text-[14px] font-semibold text-deep-900 hover:border-mint-200"
                >
                  <span className="truncate">
                    {sg.name}
                    <span className="ml-1 text-[11.5px] font-normal text-ink-500">{sg.sido}</span>
                  </span>
                  <span className="chip bg-ink-100 text-[11.5px] text-ink-700">{n(sg.count)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="glamping-heading">
          <h2 id="glamping-heading" className="text-[22px] font-extrabold text-deep-900">
            장비 없이 떠나는 글램핑·카라반
          </h2>
          <p className="mt-1 text-[14px] text-ink-500">
            사이트 수가 많은 순서입니다. 침구·식기 제공 범위는 캠핑장마다 달라 예약 전에 확인하세요.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {glamCamps.map((c) => (
              <CampCard key={c.slug} c={c} />
            ))}
          </div>
          <p className="mt-3 text-[13px] text-ink-500">
            글램핑·카라반 캠핑장 {n(meta.glamping + meta.caravan - camps.filter((c) => c.glamping && c.caravan).length)}곳
            가운데 일부입니다.{" "}
            <Link href="/theme/glamping" className="font-semibold text-deep-900 underline">
              글램핑 전체 보기
            </Link>
          </p>
        </section>

        <AdSlot slot="home-mid" />

        <PartnerPicks />

        <section aria-labelledby="how-heading">
          <h2 id="how-heading" className="text-[22px] font-extrabold text-deep-900">
            캠핑장, 이렇게 고르세요
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              {
                t: "먼저 유형을 정하세요",
                d: `글램핑 ${n(meta.glamping)}곳, 카라반 ${n(meta.caravan)}곳은 장비 없이 떠날 수 있고, 오토캠핑 ${n(
                  meta.auto
                )}곳은 차를 사이트 옆에 세울 수 있습니다. 텐트를 세우려면 일반야영장 ${n(meta.general)}곳을 보세요.`,
              },
              {
                t: "시설은 사이트 단위로 확인",
                d: `전기 사용이 등록된 곳은 ${n(meta.electric)}곳이지만, 같은 캠핑장에서도 사이트별로 전기 사용이 갈립니다. 사용료와 허용 용량을 함께 확인하세요.`,
              },
              {
                t: "예약은 2~4주 전에",
                d: "인기 지역의 금·토요일은 가장 빨리 마감됩니다. 성수기에는 최소 2박 조건이 붙는 곳도 있으니 일정을 먼저 정하세요.",
              },
            ].map((c) => (
              <div key={c.t} className="card p-5">
                <p className="text-[16px] font-extrabold text-deep-900">{c.t}</p>
                <p className="mt-1.5 text-[14px] leading-relaxed text-ink-700">{c.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="card overflow-hidden bg-gradient-to-br from-deep-900 to-deep-800 p-6 text-white sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-[20px] font-extrabold">처음 캠핑 가시나요?</h2>
              <p className="mt-1.5 max-w-xl text-[14px] leading-relaxed text-white/75">
                유형별 차이, 준비물, 예약 시기, 부대시설 읽는 법까지 5분이면 확인할 수 있습니다.
              </p>
            </div>
            <Link href="/guide" className="btn-call shrink-0 !bg-white !text-deep-900">
              캠핑 가이드 보기
            </Link>
          </div>
        </section>

        <Faq items={faqs} />

        <section className="rounded-2xl bg-ink-100/60 p-5 text-[13px] leading-relaxed text-ink-500">
          <h2 className="text-[15px] font-bold text-deep-900">데이터 안내</h2>
          <p className="mt-1.5">{DATA_NOTE}</p>
          <p className="mt-1.5">{RESERVE_NOTE}</p>
          <p className="mt-1.5">
            출처: {meta.sourcePrimary}({meta.sourcePrimaryDate}), {meta.sourceSecondary}({meta.sourceSecondaryDate}). 반려동물
            동반 가능 비율은 {percent(meta.petOk, meta.camps)}%입니다.
          </p>
        </section>
      </div>
    </>
  );
}
