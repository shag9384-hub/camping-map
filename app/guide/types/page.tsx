import type { Metadata } from "next";
import Link from "next/link";
import { meta } from "@/lib/data";
import { n } from "@/lib/text";
import Breadcrumb from "@/components/Breadcrumb";
import AdSlot from "@/components/AdSlot";

export const metadata: Metadata = {
  title: "캠핑장 유형별 차이 — 일반야영장·오토캠핑·글램핑·카라반",
  description:
    "일반야영장, 자동차야영장(오토캠핑), 글램핑, 카라반의 차이와 장단점, 비용 감각을 비교했습니다. 처음 캠핑을 떠날 때 어떤 유형을 고를지 판단하는 기준을 정리했습니다.",
  alternates: { canonical: "/guide/types" },
};

export default function TypesGuidePage() {
  return (
    <div className="wrap py-6 sm:py-8">
      <Breadcrumb items={[{ name: "홈", href: "/" }, { name: "캠핑 가이드", href: "/guide" }, { name: "유형별 차이" }]} />
      <h1 className="mt-3 text-[26px] font-extrabold leading-tight text-deep-900 sm:text-[34px]">
        캠핑장 유형, 무엇이 다른가요
      </h1>
      <p className="mt-2 max-w-3xl text-[14.5px] leading-relaxed text-ink-700">
        캠핑장 이름 앞에 붙는 ‘일반·자동차·글램핑·카라반’은 잘하는 방식이 다르다는 뜻입니다. 같은 캠핑장이 여러 유형을
        함께 운영하기도 해서, 예약할 때는 ‘캠핑장 유형’이 아니라 ‘내가 묵을 사이트 유형’을 봐야 합니다.
      </p>

      <div className="prose-ko mt-6 text-[15px]">
        <h2>일반야영장 — 텐트를 세우는 기본형</h2>
        <p>
          주차장에 차를 두고 사이트까지 걸어서 이동하는 형태가 많습니다. 사이트 간격이 넓고 조용한 곳이 많아, 캠핑의
          ‘원래 느낌’을 원하는 분께 맞습니다. 등록된 캠핑장 가운데 일반야영장을 운영하는 곳은 {n(meta.general)}곳입니다.
        </p>
        <ul>
          <li>장점: 한적하고 자연과 가깝습니다. 요금이 상대적으로 낮은 편입니다.</li>
          <li>단점: 짐을 옮기는 수고가 있습니다. 비 오는 날 이동이 번거롭습니다.</li>
          <li>확인할 점: 주차장에서 사이트까지 거리, 화장실·개수대 위치.</li>
        </ul>

        <h2>자동차야영장(오토캠핑) — 차를 사이트 옆에</h2>
        <p>
          차량을 사이트 가까이에 세울 수 있어 장비가 많아도 부담이 적습니다. 최근 캠핑의 주류라 주말 예약 경쟁이 가장
          치열한 유형입니다. 등록 캠핑장 가운데 {n(meta.auto)}곳이 자동차야영장을 운영합니다.
        </p>
        <ul>
          <li>장점: 짐 옮기기가 편하고, 차에서 필요한 것을 바로 꺼낼 수 있습니다.</li>
          <li>단점: 사이트 밀도가 높은 곳은 이웃과 가깝게 느껴질 수 있습니다.</li>
          <li>확인할 점: 사이트 바닥(데크·파쇄석·잔디), 전기 콘센트 위치, 차량 통행 가능 시간.</li>
        </ul>

        <h2>글램핑 — 텐트 없이 떠나는 캠핑</h2>
        <p>
          텐트와 침구가 준비된 구조물에서 묵습니다. 장비가 없어도 되고, 비가 와도 비교적 쾌적합니다. 등록 캠핑장 가운데{" "}
          {n(meta.glamping)}곳이 글램핑 사이트를 운영합니다.
        </p>
        <ul>
          <li>장점: 준비물이 적고 초보도 부담이 없습니다. 아이·어르신과 함께 가기 좋습니다.</li>
          <li>단점: 요금이 텐트 캠핑보다 높습니다. 사이트(동) 수가 적어 예약이 빨리 마감됩니다.</li>
          <li>확인할 점: 침구·수건·식기 제공 범위, 난방 방식, 화장실이 실내인지 외부인지.</li>
        </ul>

        <h2>카라반 — 차량형 숙소</h2>
        <p>
          캠핑장이 운영하는 카라반을 빌리는 경우와, 개인이 끌고 온 카라반을 세우는 사이트를 빌리는 경우가 있습니다. 등록
          캠핑장 가운데 {n(meta.caravan)}곳이 카라반 사이트를 운영합니다.
        </p>
        <ul>
          <li>장점: 숙소처럼 편하고, 취침 공간이 분리된 모델도 있습니다.</li>
          <li>단점: 견인형은 차량 조건과 운전 숙련도가 필요합니다.</li>
          <li>확인할 점: 고정형인지 견인형인지, 전기·수도 연결 방식, 오수 처리(덤프스테이션) 유무.</li>
        </ul>

        <h2>비용은 어떻게 다를까요</h2>
        <p>
          같은 지역·같은 시기라도 유형에 따라 요금이 크게 다릅니다. 일반적으로 텐트 사이트가 가장 낮고, 글램핑·카라반이
          높습니다. 다만 글램핑·카라반은 장비 구입비가 들지 않는다는 점을 함께 계산해야 실제 비교가 됩니다. 요금은
          계절·요일·사이트 종류에 따라 달라지므로, 이 사이트에서는 요금을 표시하지 않고 캠핑장 안내를 따르도록 안내합니다.
        </p>

        <h2>어떤 유형을 고를까요</h2>
        <ul>
          <li>장비가 없다 → 글램핑·카라반</li>
          <li>장비가 많고 짐 옮기기 싫다 → 자동차야영장</li>
          <li>조용한 자연을 원한다 → 일반야영장</li>
          <li>아이가 있다 → 놀이터·물놀이장이 있는 오토캠핑이나 글램핑</li>
          <li>반려동물과 함께 → 동반 가능으로 등록된 캠핑장</li>
        </ul>
      </div>

      <AdSlot slot="guide-types" />

      <section className="mt-8 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { href: "/theme/general", label: "일반야영장 보기" },
          { href: "/theme/auto", label: "오토캠핑장 보기" },
          { href: "/theme/glamping", label: "글램핑 보기" },
          { href: "/theme/caravan", label: "카라반 보기" },
        ].map((x) => (
          <Link
            key={x.href}
            href={x.href}
            className="card px-4 py-3.5 text-center text-[14px] font-bold text-deep-900 hover:border-mint-200"
          >
            {x.label}
          </Link>
        ))}
      </section>
    </div>
  );
}
