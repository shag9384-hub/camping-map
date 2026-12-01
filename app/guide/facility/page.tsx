import type { Metadata } from "next";
import Link from "next/link";
import { meta } from "@/lib/data";
import { n } from "@/lib/text";
import Breadcrumb from "@/components/Breadcrumb";
import AdSlot from "@/components/AdSlot";

export const metadata: Metadata = {
  title: "캠핑장 부대시설 읽는 법 — 전기·온수·덤프스테이션·물놀이장",
  description:
    "캠핑장 목록에 적힌 전기, 온수, 무선인터넷, 장작판매, 물놀이장, 놀이터, 운동장, 덤프스테이션이 실제로 무엇을 뜻하는지 정리했습니다. 예약 전에 확인할 점도 함께 안내합니다.",
  alternates: { canonical: "/guide/facility" },
};

export default function FacilityGuidePage() {
  return (
    <div className="wrap py-6 sm:py-8">
      <Breadcrumb items={[{ name: "홈", href: "/" }, { name: "캠핑 가이드", href: "/guide" }, { name: "부대시설 읽는 법" }]} />
      <h1 className="mt-3 text-[26px] font-extrabold leading-tight text-deep-900 sm:text-[34px]">
        부대시설, 이렇게 읽으세요
      </h1>
      <p className="mt-2 max-w-3xl text-[14.5px] leading-relaxed text-ink-700">
        캠핑장 카드에 붙은 시설 이름은 캠핑장이 등록한 목록입니다. 같은 ‘전기’라도 사이트마다 조건이 다르고, ‘온수’가
        샤워실 온수를 뜻하는지 개수대 온수를 뜻하는지도 캠핑장마다 다릅니다. 예약 전에 무엇을 확인해야 하는지 정리했습니다.
      </p>

      <div className="prose-ko mt-6 text-[15px]">
        <h2>전기 — 가장 먼저 확인할 시설</h2>
        <p>
          난방기·전기밥솥·노트북을 쓰려면 전기 사용 가능 여부가 중요합니다. 전체 {n(meta.camps)}곳 가운데{" "}
          {n(meta.electric)}곳이 부대시설에 전기를 등록했습니다. 다만 ‘전기 사용 가능’은 캠핑장 단위 표시이므로, 실제로는
          사이트별로 콘센트가 있고 없고가 갈립니다.
        </p>
        <ul>
          <li>전기 사용료를 별도로 받는 곳이 많습니다(보통 1박 기준).</li>
          <li>허용 용량(W)이 정해져 있어 고출력 기기는 함께 쓸 수 없습니다.</li>
          <li>리드선(연장선) 길이를 확인하세요. 콘센트가 멀면 10m 이상 필요할 수 있습니다.</li>
        </ul>

        <h2>온수 — 샤워와 설거지의 기본</h2>
        <p>
          {n(meta.hotWater)}곳이 온수를 등록했습니다. 샤워실 온수인지, 개수대 온수인지, 겨울에도 나오는지가 캠핑장마다
          다릅니다. 겨울 캠핑이라면 온수 사용 가능 시간과 동파 방지 정책을 함께 확인하세요.
        </p>

        <h2>무선인터넷 — 되지만 느릴 수 있습니다</h2>
        <p>
          {n(meta.wifi)}곳이 무선인터넷을 등록했습니다. 산간 지역은 속도가 느리거나 특정 구역에서만 잡히는 경우가 있으니,
          업무가 걸려 있다면 통신사 신호도 함께 확인하는 편이 좋습니다.
        </p>

        <h2>장작판매 — 불멍 준비</h2>
        <p>
          장작을 현장에서 살 수 있으면 차에 실어 갈 필요가 없습니다. 다만 화로대 대여 여부와 화기 사용 가능 시간은
          캠핑장마다 다르고, 산불 조심 기간에는 화기 사용이 전면 금지되기도 합니다.
        </p>

        <h2>물놀이장 — 여름 한정 시설</h2>
        <p>
          {n(meta.pool)}곳이 물놀이장을 등록했습니다. 대부분 6월 말부터 8월까지만 운영하며, 이용 시간과 나이·신장 제한,
          유아용 풀 유무가 캠핑장마다 다릅니다. 물놀이장이 있는 캠핑장은 여름 주말 예약이 특히 빠릅니다.
        </p>

        <h2>놀이터·트램폴린·운동장 — 아이 동반의 기준</h2>
        <p>
          놀이터가 있는 곳은 {n(meta.playground)}곳입니다. 놀이터가 있어도 야간 이용이 제한되거나, 사이트에서 거리가 먼
          경우가 있습니다. 아이가 어리다면 놀이터와 화장실이 가까운 사이트를 고르는 것이 좋습니다.
        </p>

        <h2>마트·편의점 — 늦게 닫는 곳은 드뭅니다</h2>
        <p>
          {n(meta.mart)}곳이 마트·편의점을 등록했습니다. 규모가 작은 캠핑장은 운영 시간이 짧거나 주말에만 여는 경우가
          있어, 식재료와 물은 미리 준비하는 편이 안전합니다.
        </p>

        <h2>덤프스테이션 — 카라반이라면 필수</h2>
        <p>
          카라반 오수(그레이·블랙워터)를 처리하는 시설입니다. 등록된 곳은 {n(meta.dump)}곳으로 많지 않습니다. 내 카라반을
          끌고 간다면 덤프스테이션 유무를 먼저 확인하세요.
        </p>

        <h2>데이터에 없는 것</h2>
        <p>
          화장실·샤워실 개수, 사이트 바닥 재질, 그늘 유무, 취사 가능 여부, 반려동물 요금처럼 실제로 중요한 정보는 공공데이터에
          담겨 있지 않은 경우가 많습니다. 이 사이트는 등록된 정보까지만 보여 주고, 나머지는 캠핑장 안내를 따르도록
          안내합니다. 예약 전 전화 한 통이 가장 확실합니다.
        </p>
      </div>

      <AdSlot slot="guide-facility" />

      <section className="mt-8 flex flex-wrap gap-1.5">
        {[
          { href: "/theme/electric", label: "전기 사용 캠핑장" },
          { href: "/theme/pool", label: "물놀이장 있는 캠핑장" },
          { href: "/theme/kids", label: "아이와 함께" },
          { href: "/theme/caravan", label: "카라반" },
        ].map((x) => (
          <Link
            key={x.href}
            href={x.href}
            className="chip h-10 border border-ink-100 bg-white px-3.5 text-ink-700 hover:border-ink-300"
          >
            {x.label}
          </Link>
        ))}
      </section>
    </div>
  );
}
