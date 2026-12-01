import fs from "node:fs";
import path from "node:path";

// 쿠팡 파트너스 추천 상품 — 캠핑필수품 3종.
// 상품명·가격·이미지·링크는 쿠팡 파트너스 Open API(자취가격 프록시) 검색 결과를 그대로 옮겼습니다.
// 가격과 재고는 수시로 바뀌므로 화면에 기준일을 함께 표시합니다.
// 갱신: python3 scripts/fetch_partners.py

export type PartnerPick = {
  keyword: string;
  id: string;
  name: string;
  price: number;
  image: string;
  url: string;
  reason: string;
};

type PartnerFile = {
  updated: string;
  disclosure: string;
  heading: string;
  intro: string;
  picks: PartnerPick[];
};

const file = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "partners.json"), "utf8")) as PartnerFile;

export const PARTNER_HEADING = file.heading;
export const PARTNER_INTRO = file.intro;
export const PARTNER_UPDATED = file.updated;
/** 공정거래위원회 표시광고 심사지침에 따른 경제적 이해관계 고지 문구 */
export const PARTNER_DISCLOSURE = file.disclosure;
export const PARTNER_PICKS = file.picks;
