import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { camps, getCamp, nearbyCamps } from "@/lib/data";
import { absUrl, directionsUrl, kakaoMapUrl, naverMapUrl } from "@/lib/site";
import {
  DATA_NOTE,
  RESERVE_NOTE,
  campFaq,
  campOverview,
  campTips,
  facilityText,
  n,
  petText,
  safetyText,
  sitesText,
} from "@/lib/text";
import { THEMES } from "@/lib/themes";
import Breadcrumb, { breadcrumbJsonLd } from "@/components/Breadcrumb";
import CampCard from "@/components/CampCard";
import Faq, { faqJsonLd } from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import AdSlot from "@/components/AdSlot";

export const dynamicParams = false;

export function generateStaticParams() {
  // 로컬 검수에서 페이지 수를 줄여 빌드할 때만 쓰는 탈출구. 배포 환경에서는 전체를 생성합니다.
  const limit = Number(process.env.CAMP_LIMIT || 0);
  const detail = camps.filter((c) => c.detail);
  const list = limit > 0 ? detail.slice(0, limit) : detail;
  return list.map((c) => ({ slug: c.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = getCamp(slug);
  if (!c) return {};
  const type = c.types.length ? c.types.join("·") : "야영장";
  const title = `${c.name} — ${c.sido} ${c.sigungu} ${type}${c.sites ? ` ${n(c.sites)}면` : ""}`;
  const description = `${c.name}(${c.sido} ${c.sigungu}) ${type} 캠핑장 안내. ${
    c.sites ? `사이트 ${sitesText(c)}, ` : ""
  }부대시설 ${facilityText(c)}. ${petText(c)}. 주소 ${c.address}. 지도 위치와 이용 팁을 확인하세요.`;
  return {
    title,
    description,
    alternates: { canonical: `/camp/${c.slug}` },
    openGraph: { title, description, url: absUrl(`/camp/${c.slug}`), type: "article" },
  };
}

export default async function CampPage({ params }: Props) {
  const { slug } = await params;
  const c = getCamp(slug);
  if (!c) notFound();
  const overview = campOverview(c);
  const tips = campTips(c);
  const faqs = campFaq(c);
  const near = nearbyCamps(c, 6);
  const safety = safetyText(c);
  const themes = THEMES.filter((t) => t.match(c));

  const facts: { k: string; v: string; href?: string }[] = [
    { k: "유형", v: c.types.length ? c.types.join(" · ") : "유형 미표기" },
    { k: "사이트", v: c.sites ? sitesText(c) || `${n(c.sites)}면` : "미표기" },
    { k: "반려동물", v: petText(c) },
    { k: "부대시설", v: c.facilityLabels.length ? `${c.facilityLabels.length}종` : "정보 없음" },
  ];
  if (c.capacity) facts.push({ k: "1일 수용인원", v: `${n(c.capacity)}명` });
  if (c.parking) facts.push({ k: "주차면", v: `${n(c.parking)}면` });
  if (c.phone) facts.push({ k: "전화", v: c.phone, href: `tel:${c.phone.replace(/[^0-9+]/g, "")}` });
  if (c.useTime) facts.push({ k: "이용 시간", v: c.useTime });
  if (c.useCharge) facts.push({ k: "이용 요금", v: c.useCharge });
  if (c.licensedAt) facts.push({ k: "인허가일", v: c.licensedAt });

  return (
    <div className="wrap py-6 sm:py-8">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "홈", href: absUrl("/") },
            { name: c.sido, href: absUrl(`/region/${c.sidoSlug}`) },
            { name: c.sigungu, href: absUrl(`/region/${c.sidoSlug}/${c.sigunguSlug}`) },
            { name: c.name, href: absUrl(`/camp/${c.slug}`) },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "Campground",
            name: c.name,
            url: absUrl(`/camp/${c.slug}`),
            address: {
              "@type": "PostalAddress",
              streetAddress: c.address,
              addressRegion: c.sidoFull,
              addressLocality: c.sigungu,
              addressCountry: "KR",
            },
            ...(c.lat && c.lng ? { geo: { "@type": "GeoCoordinates", latitude: c.lat, longitude: c.lng } } : {}),
            ...(c.phone ? { telephone: c.phone } : {}),
            ...(c.pet === "ok" || c.pet === "small" ? { petsAllowed: true } : c.pet === "no" ? { petsAllowed: false } : {}),
            amenityFeature: c.facilityLabels.map((label) => ({
              "@type": "LocationFeatureSpecification",
              name: label,
              value: true,
            })),
            isAccessibleForFree: false,
          },
          faqJsonLd(faqs),
        ]}
      />

      <Breadcrumb
        items={[
          { name: "홈", href: "/" },
          { name: c.sido, href: `/region/${c.sidoSlug}` },
          { name: c.sigungu, href: `/region/${c.sidoSlug}/${c.sigunguSlug}` },
          { name: c.name },
        ]}
      />

      <header className="mt-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {c.types.map((t) => (
            <span key={t} className="chip bg-deep-900 text-mint-200">
              {t}
            </span>
          ))}
          {c.pet === "ok" && <span className="chip bg-mint-50 text-mint-700 ring-1 ring-mint-200">반려동물 동반</span>}
          {c.pet === "small" && <span className="chip bg-mint-50 text-mint-700 ring-1 ring-mint-200">반려동물(소형견)</span>}
          {c.pool && <span className="chip bg-volt-50 text-volt-700 ring-1 ring-volt-200">물놀이장</span>}
          {c.electric && <span className="chip bg-ink-100 text-ink-700">전기</span>}
        </div>
        <h1 className="mt-2 text-[26px] font-extrabold leading-tight text-deep-900 sm:text-[34px]">{c.name}</h1>
        <p className="mt-1 text-[14px] font-semibold text-ink-500">
          {c.sidoFull} {c.sigungu} · {c.sites ? `${n(c.sites)}면` : "사이트 수 미표기"}
        </p>
        <p className="mt-1 text-[13.5px] leading-relaxed text-ink-500">{c.address}</p>
      </header>

      <div className="mt-4 flex flex-wrap gap-1.5">
        <a
          href={naverMapUrl(c.name, c.address)}
          target="_blank"
          rel="nofollow noopener"
          className="btn-call !min-h-11 !px-4 !py-2.5"
        >
          네이버지도
        </a>
        <a
          href={directionsUrl(c.name, c.lat, c.lng, c.address)}
          target="_blank"
          rel="nofollow noopener"
          className="btn-ghost !min-h-11 !px-4 !py-2.5"
        >
          카카오맵 길찾기
        </a>
        {c.phone && (
          <a href={`tel:${c.phone.replace(/[^0-9+]/g, "")}`} className="btn-ghost !min-h-11 !px-4 !py-2.5">
            전화 {c.phone}
          </a>
        )}
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {facts.slice(0, 8).map((f) => (
          <div key={f.k} className="card px-3 py-2.5">
            <dt className="text-[11.5px] text-ink-500">{f.k}</dt>
            <dd className="mt-0.5 text-[13.5px] font-bold leading-snug text-deep-900">
              {f.href ? (
                <a href={f.href} className="hover:underline">
                  {f.v}
                </a>
              ) : (
                f.v
              )}
            </dd>
          </div>
        ))}
      </dl>

      <section className="mt-6 space-y-3 text-[15px] leading-[1.85] text-ink-700">
        {overview.map((p) => (
          <p key={p.slice(0, 24)}>{p}</p>
        ))}
      </section>

      <AdSlot slot="camp-top" />

      <section className="mt-8">
        <h2 className="text-[20px] font-extrabold text-deep-900">부대시설</h2>
        {c.facilityLabels.length ? (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {c.facilityLabels.map((f) => (
              <li key={f} className="chip border border-mint-200 bg-mint-50 px-3 py-1.5 text-mint-700">
                {f}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-[14px] leading-relaxed text-ink-700">
            공공데이터에 부대시설 정보가 등록되어 있지 않습니다. 전기·온수·샤워실 이용 여부는 캠핑장에 직접 확인하세요.
            {c.facilityNote ? ` 표준데이터 기재: ${c.facilityNote}` : ""}
          </p>
        )}
        <p className="mt-2 text-[12.5px] leading-relaxed text-ink-500">
          부대시설은 캠핑장이 등록한 목록 기준입니다. 개보수로 달라질 수 있고, 같은 캠핑장에서도 사이트마다 이용 조건이
          다를 수 있습니다.
        </p>
        {safety && (
          <p className="mt-2 text-[13px] leading-relaxed text-ink-700">
            <span className="font-bold text-deep-900">안전시설</span> — {safety}
            {c.safetyNote ? ` (표준데이터: ${c.safetyNote})` : ""}
          </p>
        )}
      </section>

      <section className="mt-8">
        <h2 className="text-[20px] font-extrabold text-deep-900">위치</h2>
        <p className="mt-2 text-[14.5px] leading-relaxed text-ink-700">{c.address}</p>
        {c.lat && c.lng ? (
          <p className="mt-1 text-[13px] text-ink-500">
            좌표 {c.lat.toFixed(5)}, {c.lng.toFixed(5)} 기준입니다. 캠핑장 입구와 사이트 위치는 지도에서 한 번 더
            확인하세요.
          </p>
        ) : (
          <p className="mt-1 text-[13px] text-ink-500">
            좌표가 등록되지 않아 주소로 지도를 검색합니다. 캠핑장 이름을 함께 넣으면 더 정확합니다.
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-1.5">
          <a
            href={naverMapUrl(c.name, c.address)}
            target="_blank"
            rel="nofollow noopener"
            className="rounded-lg bg-mint-50 px-3 py-2 text-[12.5px] font-bold text-mint-700 ring-1 ring-mint-200"
          >
            네이버지도에서 보기
          </a>
          <a
            href={kakaoMapUrl(c.name, c.address)}
            target="_blank"
            rel="nofollow noopener"
            className="rounded-lg bg-white px-3 py-2 text-[12.5px] font-bold text-ink-700 ring-1 ring-ink-300"
          >
            카카오맵에서 보기
          </a>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-[20px] font-extrabold text-deep-900">이용 팁</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {tips.map((t) => (
            <div key={t.title} className="card p-4">
              <p className="text-[14.5px] font-extrabold text-deep-900">{t.title}</p>
              <p className="mt-1 text-[13.5px] leading-relaxed text-ink-700">{t.body}</p>
            </div>
          ))}
        </div>
      </section>

      {themes.length > 0 && (
        <section className="mt-8">
          <h2 className="text-[18px] font-extrabold text-deep-900">이 캠핑장이 속한 목록</h2>
          <ul className="mt-2.5 flex flex-wrap gap-1.5">
            {themes.map((t) => (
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
      )}

      {near.length > 0 && (
        <section className="mt-10">
          <h2 className="text-[20px] font-extrabold text-deep-900">{c.sigungu}의 다른 캠핑장</h2>
          <p className="mt-1 text-[13.5px] text-ink-500">
            {c.lat && c.lng ? "가까운 순서" : "이름순"}입니다. 사이트 구성과 부대시설을 비교해 보세요.
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {near.map((x) => (
              <CampCard key={x.slug} c={x} />
            ))}
          </div>
          <p className="mt-3 text-[13px] text-ink-500">
            <Link href={`/region/${c.sidoSlug}/${c.sigunguSlug}`} className="font-semibold text-deep-900 underline">
              {c.sigungu} 캠핑장 전체 보기
            </Link>
          </p>
        </section>
      )}

      <AdSlot slot="camp-bottom" />

      <section className="mt-10">
        <Faq items={faqs} title={`${c.name} 자주 묻는 질문`} />
      </section>

      <section className="mt-8 rounded-2xl bg-ink-100/60 p-4 text-[12px] leading-relaxed text-ink-500">
        <p>{DATA_NOTE}</p>
        <p className="mt-1.5">{RESERVE_NOTE}</p>
      </section>
    </div>
  );
}
