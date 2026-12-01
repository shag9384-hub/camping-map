import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { bySitesDesc, camps, petStats, regions } from "@/lib/data";
import { absUrl } from "@/lib/site";
import { DATA_NOTE, RESERVE_NOTE, n } from "@/lib/text";
import { THEMES, getTheme, themeFaq, themeIntro } from "@/lib/themes";
import Breadcrumb, { breadcrumbJsonLd } from "@/components/Breadcrumb";
import CampCard from "@/components/CampCard";
import Faq, { faqJsonLd } from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import AdSlot from "@/components/AdSlot";

export const dynamicParams = false;

export function generateStaticParams() {
  return THEMES.map((t) => ({ slug: t.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const theme = getTheme(slug);
  if (!theme) return {};
  const list = camps.filter(theme.match);
  return {
    title: `${theme.title} (${n(list.length)}곳)`,
    description: `${theme.description} 모두 ${n(list.length)}곳, 시·도별 분포와 규모가 큰 캠핑장을 확인하세요.`,
    alternates: { canonical: `/theme/${theme.slug}` },
    openGraph: {
      title: `${theme.title} (${n(list.length)}곳)`,
      description: theme.description,
      url: absUrl(`/theme/${theme.slug}`),
      type: "article",
    },
  };
}

export default async function ThemePage({ params }: Props) {
  const { slug } = await params;
  const theme = getTheme(slug);
  if (!theme) notFound();
  const list = camps.filter(theme.match);
  const intro = themeIntro(theme, list);
  const faqs = themeFaq(theme, list);
  const top = [...list].sort(bySitesDesc).slice(0, 12);
  const pets = petStats(list);

  const byRegion = regions
    .map((r) => {
      const items = list.filter((c) => c.sidoSlug === r.slug);
      return { region: r, count: items.length, sites: items.reduce((a, c) => a + (c.sites ?? 0), 0) };
    })
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count);

  return (
    <div className="wrap py-6 sm:py-8">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "홈", href: absUrl("/") },
            { name: "유형별 찾기", href: absUrl("/#themes") },
            { name: theme.name, href: absUrl(`/theme/${theme.slug}`) },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: theme.title,
            url: absUrl(`/theme/${theme.slug}`),
            inLanguage: "ko-KR",
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: list.length,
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

      <Breadcrumb items={[{ name: "홈", href: "/" }, { name: "유형별 찾기", href: "/#themes" }, { name: theme.name }]} />

      <header className="mt-3">
        <h1 className="text-[25px] font-extrabold leading-tight text-deep-900 sm:text-[34px]">
          {theme.h1} {n(list.length)}곳
          <span className="mt-1 block text-[15px] font-semibold text-ink-500 sm:text-[17px]">
            반려동물 동반 {n(pets.ok + pets.small)}곳 · {byRegion.length}개 시·도
          </span>
        </h1>
      </header>

      <section className="mt-5 space-y-3 text-[15px] leading-[1.85] text-ink-700">
        {intro.map((p) => (
          <p key={p.slice(0, 24)}>{p}</p>
        ))}
      </section>

      <AdSlot slot="theme-top" />

      <section className="mt-8">
        <h2 className="text-[20px] font-extrabold text-deep-900">사이트가 많은 캠핑장</h2>
        <p className="mt-1 text-[13.5px] text-ink-500">규모가 큰 순서입니다. 사이트 구성과 부대시설을 함께 확인하세요.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {top.map((c) => (
            <CampCard key={c.slug} c={c} />
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-[20px] font-extrabold text-deep-900">시·도별 분포</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-[14px]">
            <thead>
              <tr className="border-b border-ink-100 text-left text-[12.5px] text-ink-500">
                <th className="py-2 pr-3 font-semibold">시·도</th>
                <th className="py-2 pr-3 font-semibold">캠핑장</th>
                <th className="py-2 pr-3 font-semibold">사이트 합계</th>
                <th className="py-2 font-semibold" />
              </tr>
            </thead>
            <tbody>
              {byRegion.map(({ region, count, sites }) => (
                <tr key={region.slug} className="border-b border-ink-100">
                  <td className="py-2 pr-3 font-semibold text-deep-900">
                    <Link href={`/region/${region.slug}`} className="hover:underline">
                      {region.name}
                    </Link>
                  </td>
                  <td className="py-2 pr-3 text-ink-700">{n(count)}곳</td>
                  <td className="py-2 pr-3 text-ink-700">{n(sites)}면</td>
                  <td className="py-2 text-right">
                    <Link href={`/region/${region.slug}`} className="text-[12.5px] font-semibold text-mint-700 hover:underline">
                      지역 보기
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <AdSlot slot="theme-bottom" />

      <section className="mt-10">
        <Faq items={faqs} title={`${theme.name} 캠핑장 자주 묻는 질문`} />
      </section>

      <section className="mt-8">
        <h2 className="text-[18px] font-extrabold text-deep-900">다른 유형·시설별 목록</h2>
        <ul className="mt-2.5 flex flex-wrap gap-1.5">
          {THEMES.filter((t) => t.slug !== theme.slug).map((t) => (
            <li key={t.slug}>
              <Link
                href={`/theme/${t.slug}`}
                className="chip border border-ink-100 bg-white px-2.5 py-1.5 text-ink-700 hover:border-ink-300"
              >
                {t.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8 rounded-2xl bg-ink-100/60 p-4 text-[12px] leading-relaxed text-ink-500">
        <p>{DATA_NOTE}</p>
        <p className="mt-1.5">{RESERVE_NOTE}</p>
      </section>
    </div>
  );
}
