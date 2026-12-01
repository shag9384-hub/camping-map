import type { Metadata } from "next";
import Link from "next/link";
import { meta } from "@/lib/data";
import { SITE } from "@/lib/site";
import { n } from "@/lib/text";
import Breadcrumb from "@/components/Breadcrumb";
import AdSlot from "@/components/AdSlot";

export const metadata: Metadata = {
  title: "캠핑 준비 가이드 — 유형·예약·준비물·에티켓",
  description:
    "처음 캠핑을 떠날 때 필요한 순서를 정리했습니다. 유형 고르기, 예약 시기와 요금, 준비물 체크리스트, 사이트 고르는 법, 에티켓과 안전까지 한 번에 확인하세요.",
  alternates: { canonical: "/guide" },
};

export default function GuidePage() {
  return (
    <div className="wrap py-6 sm:py-8">
      <Breadcrumb items={[{ name: "홈", href: "/" }, { name: "캠핑 가이드" }]} />
      <h1 className="mt-3 text-[26px] font-extrabold leading-tight text-deep-900 sm:text-[34px]">
        캠핑 준비, 처음이라면 이 순서로
      </h1>
      <p className="mt-2 max-w-3xl text-[14.5px] leading-relaxed text-ink-700">
        캠핑은 유형을 정하는 순간 절반이 끝납니다. 어떤 방식으로 잘지, 언제 예약할지, 무엇을 챙길지만 정리해 두면 처음
        가는 캠핑도 훨씬 수월합니다. {n(meta.camps)}곳의 등록 캠핑장 데이터를 보며 정리한 순서입니다.
      </p>

      <div className="prose-ko mt-6 text-[15px]">
        <h2>1. 유형부터 정하세요</h2>
        <p>
          캠핑장은 크게 텐트를 세우는 <strong>일반야영장</strong>, 차를 사이트 옆에 세우는{" "}
          <strong>자동차야영장(오토캠핑)</strong>, 완비된 구조물에서 묵는 <strong>글램핑</strong>, 차량형 숙소인{" "}
          <strong>카라반</strong>으로 나뉩니다. 장비가 없거나 처음이라면 글램핑·카라반이 부담이 적고, 장비가 있다면
          오토캠핑이 편합니다.
        </p>
        <div className="mt-3 overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>유형</th>
                <th>특징</th>
                <th>이런 분께</th>
                <th>등록 수</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>글램핑</td>
                <td>텐트·침구가 준비된 구조물</td>
                <td>장비 없이 처음 떠나는 분</td>
                <td>{n(meta.glamping)}곳</td>
              </tr>
              <tr>
                <td>카라반</td>
                <td>차량형 숙소 또는 카라반 사이트</td>
                <td>숙소처럼 편하게 쉬고 싶은 분</td>
                <td>{n(meta.caravan)}곳</td>
              </tr>
              <tr>
                <td>자동차야영장</td>
                <td>차를 사이트 옆에 세울 수 있음</td>
                <td>장비가 많고 짐 옮기기 싫은 분</td>
                <td>{n(meta.auto)}곳</td>
              </tr>
              <tr>
                <td>일반야영장</td>
                <td>주차장에서 걸어서 이동하는 텐트 사이트</td>
                <td>조용하고 한적한 캠핑을 원하는 분</td>
                <td>{n(meta.general)}곳</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[13px] text-ink-500">
          유형별 자세한 차이는 <Link href="/guide/types" className="font-semibold text-deep-900 underline">유형별 차이 가이드</Link>
          에서 확인할 수 있습니다. 여러 유형을 함께 운영하는 캠핑장도 많아 합계는 전체 캠핑장 수보다 큽니다.
        </p>

        <h2>2. 예약 시기와 요금</h2>
        <p>
          인기 지역의 금요일·토요일은 보통 2~4주 전에 마감됩니다. 성수기(7~8월, 10월 단풍철)에는 최소 2박 조건이 붙거나
          요금이 오르는 곳이 많습니다. 공공예약 시스템을 쓰는 지자체 캠핑장은 오픈 시간이 정해져 있어, 그 시간에 맞춰
          신청해야 원하는 사이트를 잡을 수 있습니다.
        </p>
        <ul>
          <li>주말 예약은 2~4주 전, 연휴는 1~2달 전에 준비하세요.</li>
          <li>사이트 요금 외에 전기 사용료·주차비·반려동물 요금이 따로 붙을 수 있습니다.</li>
          <li>우천 취소 규정과 환불 기준은 캠핑장마다 다릅니다.</li>
        </ul>

        <h2>3. 준비물은 ‘잠·밥·불’ 세 가지로 나눠 보세요</h2>
        <p>처음에는 목록이 길어 보이지만, 실제로 필요한 것은 세 묶음입니다.</p>
        <ul>
          <li>
            <strong>잠</strong> — 텐트, 매트, 침낭(또는 담요), 베개. 밤 기온은 예보보다 낮게 느껴집니다.
          </li>
          <li>
            <strong>밥</strong> — 버너, 코펠, 식기, 식재료, 물. 캠핑장에 마트가 있어도 늦게 닫는 경우가 많습니다.
          </li>
          <li>
            <strong>불</strong> — 랜턴, 화로대, 장작·숯, 라이터. 화로대 사용 규칙과 장작 판매 여부는 캠핑장마다 다릅니다.
          </li>
        </ul>
        <p>
          여기에 모기 기피제, 상비약, 쓰레기봉투, 휴대용 배터리를 더하면 대부분 해결됩니다. 글램핑·카라반은 침구와 식기가
          제공되는 경우가 많으니, 예약할 때 제공 범위를 확인하면 짐을 절반으로 줄일 수 있습니다.
        </p>

        <h2>4. 사이트는 ‘전기·그늘·거리’로 고르세요</h2>
        <p>
          같은 캠핑장에서도 사이트 위치에 따라 만족도가 크게 갈립니다. 예약 화면의 배치도를 보고 세 가지를 확인하세요.
        </p>
        <ul>
          <li>
            <strong>전기</strong> — 전기 사용이 되는 사이트인지, 사용료와 허용 용량은 얼마인지.
          </li>
          <li>
            <strong>그늘</strong> — 여름에는 나무 그늘이 있는지, 겨울에는 햇빛이 드는지.
          </li>
          <li>
            <strong>거리</strong> — 화장실·샤워실·개수대까지의 거리. 아이가 있다면 특히 중요합니다.
          </li>
        </ul>

        <h2>5. 에티켓과 안전</h2>
        <ul>
          <li>밤 10시 이후에는 소리를 낮추는 것이 일반적인 규칙입니다.</li>
          <li>불은 지정된 화로대에서만, 바람이 강한 날은 화기 사용을 삼가세요.</li>
          <li>음식물과 쓰레기는 지정된 곳에 버리고, 남은 음식은 밀폐해 두세요.</li>
          <li>반려동물은 목줄을 착용하고 배변은 반드시 처리하세요.</li>
          <li>일몰 전에 텐트 설치를 마치면 어두운 시간대 이동을 줄일 수 있습니다.</li>
        </ul>

        <h2>6. 아이·반려동물과 함께라면</h2>
        <p>
          아이와 함께라면 놀이터·물놀이장이 있는 곳이 편합니다. 물놀이장은 대부분 여름 성수기에만 운영하고 이용 시간과
          나이 제한이 따로 있습니다. 반려동물은 ‘동반 가능’과 ‘소형견만 가능’이 나뉘어 있으니, 견종·체중 기준을 예약 전에
          확인하세요.
        </p>
        <p>
          <Link href="/theme/kids" className="font-semibold text-deep-900 underline">아이와 함께 가는 캠핑장</Link>,{" "}
          <Link href="/theme/pet" className="font-semibold text-deep-900 underline">반려동물 동반 캠핑장</Link> 목록에서 조건에
          맞는 곳을 먼저 골라 보세요.
        </p>
      </div>

      <AdSlot slot="guide-mid" />

      <section className="mt-10 grid gap-3 sm:grid-cols-2">
        <Link href="/guide/types" className="card p-5 hover:border-mint-200">
          <p className="text-[16px] font-extrabold text-deep-900">유형별 차이 가이드</p>
          <p className="mt-1 text-[13.5px] leading-relaxed text-ink-700">
            일반야영장·오토캠핑·글램핑·카라반의 장단점과 비용 감각, 어떤 사람에게 맞는지 비교합니다.
          </p>
        </Link>
        <Link href="/guide/facility" className="card p-5 hover:border-mint-200">
          <p className="text-[16px] font-extrabold text-deep-900">부대시설 읽는 법</p>
          <p className="mt-1 text-[13.5px] leading-relaxed text-ink-700">
            전기·온수·무선인터넷·덤프스테이션처럼 목록에 적힌 시설이 실제로 무엇을 뜻하는지 정리했습니다.
          </p>
        </Link>
      </section>

      <section className="mt-8 rounded-2xl bg-ink-100/60 p-4 text-[12px] leading-relaxed text-ink-500">
        <p>
          {SITE.name}의 캠핑장 정보는 {meta.sourcePrimary}(기준일 {meta.sourcePrimaryDate})를 바탕으로 정리했습니다. 이
          가이드는 일반적인 캠핑 준비 순서를 안내하는 글로, 개별 캠핑장의 규칙은 캠핑장 안내를 따릅니다.
        </p>
      </section>
    </div>
  );
}
