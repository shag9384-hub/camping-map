export const SITE = {
  name: "캠핑찾기",
  title: "캠핑찾기 — 전국 캠핑장 찾기 (오토캠핑·글램핑·카라반)",
  description:
    "전국 등록 야영장 4,664곳을 시·도·시·군·구별로 정리했습니다. 오토캠핑·글램핑·카라반 구분과 사이트 수, 전기·온수·무선인터넷·물놀이장 같은 부대시설, 반려동물 동반 가능 여부를 확인하고 지도로 바로 이동하세요.",
  url: process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://camping.gonggongmap.com",
  // 구글 애드센스 게시자 ID — 환경변수를 따로 설정하지 않아도 계정 기본값을 쓴다.
  adsenseId: process.env.NEXT_PUBLIC_ADSENSE_ID || "ca-pub-6276301031742679",
  // 광고 단위(AdSlot)는 실제 광고 슬롯 ID를 넣을 때까지 렌더링하지 않는다.
  adsenseUnitClient: process.env.NEXT_PUBLIC_ADSENSE_UNIT_CLIENT || "",
  repo: "https://github.com/shag9384-hub/camping-map",
  sourceName: "한국관광공사 「전국 야영장 등록 현황」",
  hub: {
    name: "공공맵",
    url: "https://gonggongmap.com",
    note: "공공데이터로 만든 생활 지도 모음",
  },
  siblings: [
    { name: "달빛찾기", desc: "달빛어린이병원 야간·휴일 소아 진료", url: "https://dalbit.gonggongmap.com" },
    { name: "무료주차찾기", desc: "전국 무료 공영주차장", url: "https://parking.gonggongmap.com" },
    { name: "약국찾기", desc: "심야·공휴일 운영 약국", url: "https://pharmacy.gonggongmap.com" },
    { name: "전기차찾기", desc: "전국 급속·완속 충전소", url: "https://ev.gonggongmap.com" },
  ],
};

export function absUrl(path = "/"): string {
  return SITE.url + (path.startsWith("/") ? path : "/" + path);
}

function query(name: string, address: string): string {
  return encodeURIComponent(`${name} ${address}`.trim());
}

export function naverMapUrl(name: string, address: string): string {
  return `https://map.naver.com/p/search/${query(name, address)}`;
}

export function kakaoMapUrl(name: string, address: string): string {
  return `https://map.kakao.com/link/search/${query(name, address)}`;
}

export function directionsUrl(name: string, lat: number | null, lng: number | null, address: string): string {
  if (lat && lng) return `https://map.kakao.com/link/to/${encodeURIComponent(name)},${lat},${lng}`;
  return kakaoMapUrl(name, address);
}
