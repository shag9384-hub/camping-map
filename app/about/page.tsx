import type { Metadata } from "next";
import Link from "next/link";
import { meta } from "@/lib/data";
import { SITE } from "@/lib/site";
import { n } from "@/lib/text";
import Breadcrumb from "@/components/Breadcrumb";

export const metadata: Metadata = {
  title: "서비스 소개와 데이터 출처",
  description:
    "캠핑찾기는 한국관광공사 전국 야영장 등록 현황을 정리해 전국 캠핑장을 보여 주는 정보 서비스입니다. 수록 범위와 출처, 정리 기준, 갱신 기준일을 안내합니다.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="wrap py-6 sm:py-8">
      <Breadcrumb items={[{ name: "홈", href: "/" }, { name: "서비스 소개" }]} />
      <h1 className="mt-3 text-[26px] font-extrabold text-deep-900 sm:text-[32px]">서비스 소개</h1>

      <div className="prose-ko mt-5 space-y-3 text-[15px]">
        <p>
          {SITE.name}는 전국 캠핑장을 시·도와 시·군·구, 유형(오토캠핑·글램핑·카라반·텐트)과 시설(전기·물놀이장·반려동물
          등)로 찾아볼 수 있게 정리한 정보 서비스입니다. 캠핑장마다 주소, 유형별 사이트 수, 부대시설, 반려동물 동반 여부,
          전화번호와 이용 요금(등록된 경우)을 보여 주고 네이버지도·카카오맵으로 연결합니다.
        </p>
        <p>
          캠핑장을 운영하거나 예약을 중개하지 않습니다. 요금·예약 가능 여부·운영 여부는 캠핑장과 지방자치단체 안내를
          따릅니다.
        </p>

        <h2>데이터 출처</h2>
        <ul>
          <li>
            <strong>
              <a href={meta.sourcePrimaryUrl} rel="nofollow noopener" target="_blank">
                {meta.sourcePrimary}
              </a>
            </strong>{" "}
            — 공공데이터포털 파일데이터(15037499), 기준일 {meta.sourcePrimaryDate}. 야영장 1곳 = 1행 {n(meta.rawRows)}행을
            그대로 받아 정리했습니다. 유형별 사이트 수, 부대시설, 반려동물 동반 여부, 테마, 안전시설 수가 담겨 있습니다.
          </li>
          <li>
            <strong>
              <a href={meta.sourceSecondaryUrl} rel="nofollow noopener" target="_blank">
                {meta.sourceSecondary}
              </a>
            </strong>{" "}
            — 공공데이터포털 표준데이터(15021139), 기준일 {meta.sourceSecondaryDate}. 이름과 시·군·구가 일치하는{" "}
            {n(meta.withCoords)}곳에 좌표·전화번호·이용요금·이용시간·수용인원을 덧붙이는 데만 사용했습니다.
          </li>
        </ul>

        <h2>수록 범위</h2>
        <p>
          원본 {n(meta.rawRows)}행 가운데 주소가 없거나 이름·주소가 같은 중복 행을 제외한{" "}
          <strong>{n(meta.camps)}곳</strong>을 수록했습니다. {meta.sidoCount}개 시·도 {n(meta.sigunguCount)}개 시·군·구를
          다루며, 글램핑 사이트가 있는 곳 {n(meta.glamping)}곳, 카라반 {n(meta.caravan)}곳, 자동차야영장{" "}
          {n(meta.auto)}곳, 일반야영장 {n(meta.general)}곳입니다. 유형별 사이트 수를 더하면 {n(meta.totalSites)}면입니다.
        </p>
        <p>
          유형이 함께 표기된 캠핑장은 모두 해당 목록에 넣었습니다. 원본에 유형·사이트 수가 없는 캠핑장이{" "}
          {n(meta.noType)}곳 있는데, 이 경우에도 목록에는 남기고 유형을 ‘미표기’로 표시했습니다.
        </p>
        <p>
          개별 캠핑장 페이지는 좌표가 확인되었거나 사이트가 50면 이상인{" "}
          <strong>{n(meta.detailPages)}곳</strong>에 만들었습니다. 나머지 {n(meta.camps - meta.detailPages)}곳은 시·군·구
          목록에서 이름·주소·유형·사이트 수와 지도 링크로 보여 주며, 검색 결과에서도 찾을 수 있습니다.
        </p>

        <h2>정리 기준</h2>
        <ul>
          <li>시·도 명칭은 원본 표기를 따랐습니다(강원특별자치도·전북특별자치도·전남광주통합특별시).</li>
          <li>‘카라반’ 사이트 수는 원본의 주요시설 카라반과 개인 카라반을 합한 값입니다.</li>
          <li>반려동물은 원본 값 ‘가능’·‘가능(소형견)’·‘불가능’을 구분해 표시하고, 빈 값은 ‘미확인’으로 둡니다.</li>
          <li>부대시설은 원본 목록을 그대로 옮겼습니다. 없는 시설을 추정해 넣지 않았습니다.</li>
          <li>좌표·전화번호·요금은 표준데이터와 일치한 경우에만 표시하며, 없으면 비워 둡니다.</li>
        </ul>

        <h2>한계</h2>
        <p>
          원본이 지방자치단체 인허가 등록 정보를 가공한 자료라, 이후 폐업하거나 새로 등록된 캠핑장은 반영되지 않았을 수
          있습니다. 화장실·샤워실 개수, 사이트 바닥, 그늘, 취사 가능 여부, 실제 요금처럼 공공데이터에 없는 정보는 표시하지
          않습니다. 방문 전 캠핑장에 확인하는 것이 가장 정확합니다.
        </p>

        <h2>광고와 제휴</h2>
        <p>
          서비스 운영을 위해 구글 애드센스 광고를 게재하고, 일부 페이지에 쿠팡 파트너스 제휴 상품을 소개합니다. 제휴 상품
          링크를 통해 구매가 이루어지면 일정액의 수수료를 받습니다. 광고와 제휴 여부는 화면에 표시하며, 캠핑장 정보의
          정렬이나 노출은 광고비와 무관합니다.
        </p>

        <p className="text-[13px] text-ink-500">
          정보 기준일 {meta.sourcePrimaryDate} · 페이지 제작 {meta.collectedAt} ·{" "}
          <Link href="/guide" className="underline">
            캠핑 가이드 보기
          </Link>
        </p>
      </div>
    </div>
  );
}
