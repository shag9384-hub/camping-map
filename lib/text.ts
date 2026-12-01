import type { Camp, Region, Sigungu } from "./types";
import { meta, percent } from "./data";
import { SITE } from "./site";

export type Faq = { q: string; a: string };

export const n = (v: number) => v.toLocaleString("ko-KR");

/** 받침 유무에 따라 조사를 고른다 (예: 또올래캠핑장은 / 자라섬 캠핑장은 / 솔밭은·솔밭이) */
export function josa(word: string, withBatchim: string, withoutBatchim: string): string {
  const last = (word || "").trim().slice(-1);
  const code = last.charCodeAt(0);
  if (code < 0xac00 || code > 0xd7a3) return withoutBatchim;
  return (code - 0xac00) % 28 === 0 ? withoutBatchim : withBatchim;
}
export { percent };

export const DATA_NOTE = `캠핑장 정보는 ${meta.sourcePrimary}(공공데이터포털 15037499, 기준일 ${meta.sourcePrimaryDate}) ${n(
  meta.rawRows
)}행을 바탕으로 정리했습니다. 주소가 없거나 이름·주소가 같은 중복 행을 뺀 ${n(meta.camps)}곳을 수록했고, 좌표·전화번호·이용요금은 행정안전부 「전국야영(캠핑)장표준데이터」(기준일 ${meta.sourceSecondaryDate})와 이름·시·군·구가 일치하는 ${n(
  meta.withCoords
)}곳에만 덧붙였습니다.`;

export const RESERVE_NOTE =
  "이 사이트는 캠핑장을 소개하는 정보 서비스로 예약을 받지 않습니다. 요금·예약 가능 여부·운영 중지 여부는 캠핑장이나 지방자치단체 안내를 확인하세요. 등록 정보와 실제 운영이 다른 경우가 있으니 방문 전에 한 번 더 확인하는 것이 안전합니다.";

export function typeLabel(c: Camp): string {
  if (c.types.length === 0) return "야영장(유형 미표기)";
  if (c.types.length === 1) return c.types[0];
  return c.types.join(" · ");
}

export function sitesText(c: Camp): string {
  const parts: string[] = [];
  if (c.general) parts.push(`일반 ${n(c.general)}면`);
  if (c.auto) parts.push(`자동차 ${n(c.auto)}면`);
  if (c.glamping) parts.push(`글램핑 ${n(c.glamping)}동`);
  if (c.caravan) parts.push(`카라반 ${n(c.caravan)}대`);
  return parts.join(" · ");
}

export function sitesTotalText(c: Camp): string {
  if (!c.sites) return "사이트 수 미표기";
  const detail = sitesText(c);
  return detail ? `${n(c.sites)}면 (${detail})` : `${n(c.sites)}면`;
}

export function petText(c: Camp): string {
  if (c.pet === "ok") return "반려동물 동반 가능";
  if (c.pet === "small") return "반려동물 동반 가능(소형견)";
  if (c.pet === "no") return "반려동물 동반 불가";
  return "반려동물 동반 여부 미확인";
}

export function facilityText(c: Camp): string {
  if (!c.facilityLabels.length) return "부대시설 정보 없음";
  return c.facilityLabels.join(" · ");
}

export function safetyText(c: Camp): string | null {
  const parts: string[] = [];
  if (c.safety.extinguisher) parts.push(`소화기 ${n(c.safety.extinguisher)}`);
  if (c.safety.fireWater) parts.push(`방화수 ${n(c.safety.fireWater)}`);
  if (c.safety.fireSand) parts.push(`방화사 ${n(c.safety.fireSand)}`);
  if (c.safety.heatDetector) parts.push(`화재감지기 ${n(c.safety.heatDetector)}`);
  return parts.length ? parts.join(" · ") : null;
}

export function shortSummary(c: Camp): string {
  const bits: string[] = [];
  const types = c.types.length ? c.types.join("·") : "야영장";
  bits.push(types);
  if (c.sites) bits.push(`${n(c.sites)}면`);
  if (c.electric) bits.push("전기");
  if (c.pool) bits.push("물놀이장");
  if (c.pet === "ok") bits.push("반려동물");
  else if (c.pet === "small") bits.push("반려동물(소형견)");
  return bits.join(" · ");
}

function topNames(list: { name: string; count: number }[], take = 3, unit = "곳"): string {
  return list
    .slice(0, take)
    .map((x) => `${x.name} ${n(x.count)}${unit}`)
    .join(", ");
}

function themeTop(list: Camp[], take = 3): { name: string; count: number }[] {
  const map = new Map<string, number>();
  for (const c of list) for (const t of c.themes) map.set(t, (map.get(t) ?? 0) + 1);
  return [...map.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, take);
}

export function regionIntro(region: Region, list: Camp[]): string[] {
  const glamShare = percent(region.glamping, region.count);
  const pet = percent(region.petOk, region.count);
  const electric = percent(region.electric, region.count);
  const avg = region.count ? Math.round(region.sites / region.count) : 0;
  const topSg = [...region.sigungu].sort((a, b) => b.count - a.count).slice(0, 3);
  const theme = themeTop(list, 2);

  const p1 = `${region.fullName}에서 등록된 캠핑장은 ${n(region.count)}곳입니다. 글램핑 사이트를 운영하는 곳이 ${n(
    region.glamping
  )}곳(${glamShare}%), 카라반 ${n(region.caravan)}곳, 자동차야영장(오토캠핑) ${n(region.auto)}곳, 일반야영장(텐트) ${n(
    region.general
  )}곳입니다. 한 곳이 여러 유형을 함께 운영하는 경우가 많아 유형별 합계는 전체 캠핑장 수보다 큽니다. 유형별 사이트를 더하면 ${n(
    region.sites
  )}면으로, 캠핑장 한 곳당 평균 ${n(avg)}면 규모입니다.`;

  const p2 = `캠핑장이 많은 시·군·구는 ${topNames(topSg, 3)} 순입니다. 전국에서 캠핑장이 가장 많은 지역이 여기에도 포함되는 경우가 많아, 주말 예약은 서두르는 편이 좋습니다.`;

  const p3 = `반려동물과 함께 갈 수 있는 곳은 ${n(region.petOk)}곳(${pet}%)이고, 부대시설에 전기가 등록된 곳은 ${n(
    region.electric
  )}곳(${electric}%)입니다.${
    glamShare >= 35
      ? " 글램핑·카라반 비중이 높아 장비 없이 숙박형으로 떠나기에 좋은 지역입니다."
      : " 텐트를 세우는 일반·자동차야영장 비중이 높아 장비를 갖고 떠나는 캠핑에 어울립니다."
  }`;

  const p4 = theme.length
    ? `테마로는 ${theme.map((t) => `${t.name} ${n(t.count)}곳`).join(", ")} 등이 눈에 띕니다. 계절에 맞는 곳을 아래 테마 목록에서 골라 보세요.`
    : `아래 시·군·구 목록에서 지역을 좁히면 캠핑장별 부대시설과 사이트 구성을 함께 볼 수 있습니다.`;

  return [p1, p2, p3, p4];
}

export function regionFaq(region: Region, list: Camp[]): Faq[] {
  const glamTop = [...region.sigungu].sort((a, b) => b.glamping + b.caravan - (a.glamping + a.caravan))[0];
  const pet = percent(region.petOk, region.count);
  return [
    {
      q: `${region.name}에 캠핑장이 몇 곳인가요?`,
      a: `${region.name}에서 등록된 캠핑장은 ${n(region.count)}곳입니다. 글램핑 ${n(region.glamping)}곳, 카라반 ${n(
        region.caravan
      )}곳, 자동차야영장 ${n(region.auto)}곳, 일반야영장 ${n(region.general)}곳이며, 시·군·구 ${n(
        region.sigungu.length
      )}곳에 나누어 있습니다.`,
    },
    {
      q: "글램핑이나 카라반이 많은 지역은 어디인가요?",
      a: `${region.name}에서는 ${glamTop.name}에 글램핑·카라반을 운영하는 캠핑장이 ${n(
        glamTop.glamping + glamTop.caravan
      )}곳으로 가장 많습니다. 장비 없이 숙박형으로 떠나려면 글램핑·카라반 페이지에서 시설을 비교해 보세요.`,
    },
    {
      q: "반려동물과 함께 갈 수 있는 캠핑장이 있나요?",
      a: `${n(region.petOk)}곳(${pet}%)이 반려동물 동반이 가능하다고 등록되어 있습니다. 이 가운데 소형견만 가능한 곳도 있어, 방문 전 캠핑장에 직접 확인하는 것이 안전합니다.`,
    },
    {
      q: "전기를 쓸 수 있는 캠핑장은 얼마나 되나요?",
      a: `${n(region.electric)}곳(${percent(
        region.electric,
        region.count
      )}%)이 부대시설에 전기를 등록했습니다. 같은 캠핑장이라도 사이트마다 전기 사용이 갈리는 경우가 있으니 예약할 때 사이트 단위로 확인하세요.`,
    },
    {
      q: "예약은 이 사이트에서 할 수 있나요?",
      a: "아니요. 이 사이트는 캠핑장 정보를 정리해 보여 주는 곳으로 예약을 받지 않습니다. 캠핑장 홈페이지나 전화, 지방자치단체의 공공예약 시스템을 이용하세요. 요금과 운영 여부는 캠핑장 안내를 따릅니다.",
    },
    {
      q: "데이터는 언제 기준인가요?",
      a: `${meta.sourcePrimaryDate} 기준 한국관광공사 「전국 야영장 등록 현황」입니다. 이후 새로 등록되거나 폐업한 캠핑장은 반영되지 않았을 수 있습니다.`,
    },
  ];
}

export function sigunguIntro(region: Region, sg: Sigungu, list: Camp[]): string[] {
  const glamShare = percent(sg.glamping, sg.count);
  const pet = percent(sg.petOk, sg.count);
  const avg = sg.count ? Math.round(sg.sites / sg.count) : 0;
  const theme = themeTop(list, 2);
  const pool = list.filter((c) => c.pool).length;

  const p1 = `${region.name} ${sg.name}의 등록 캠핑장은 ${n(sg.count)}곳입니다. 글램핑 ${n(sg.glamping)}곳, 카라반 ${n(
    sg.caravan
  )}곳, 자동차야영장 ${n(sg.auto)}곳, 일반야영장 ${n(sg.general)}곳이고, 사이트를 모두 더하면 ${n(sg.sites)}면입니다.`;

  const p2 = `한 곳당 평균 ${n(avg)}면 규모로 ${
    avg >= 60 ? "큰 편이라 단체·가족 모임에 적합한 곳이 많습니다." : avg >= 30 ? "중간 규모가 많아 조용한 캠핑에 알맞습니다." : "작은 편이라 한적한 곳을 찾는 분께 맞습니다."
  } 반려동물 동반 가능 ${n(sg.petOk)}곳(${pet}%), 물놀이장 보유 ${n(pool)}곳, 전기 사용 가능 ${n(
    sg.electric
  )}곳입니다.`;

  const p3 = theme.length
    ? `테마는 ${theme.map((t) => `${t.name} ${n(t.count)}곳`).join(", ")} 순으로 많습니다. ${
        glamShare >= 40 ? "글램핑·카라반 비중이 높은 지역이라 장비 없이 떠나기 좋습니다." : "텐트 캠핑장 비중이 높아 오토캠핑 장비를 가져가기 좋습니다."
      }`
    : `아래 목록에서 사이트 구성과 부대시설을 캠핑장별로 비교해 보세요.`;

  return [p1, p2, p3];
}

export function sigunguFaq(region: Region, sg: Sigungu, list: Camp[]): Faq[] {
  const biggest = [...list].sort((a, b) => (b.sites ?? -1) - (a.sites ?? -1))[0];
  return [
    {
      q: `${sg.name}에 캠핑장이 몇 곳인가요?`,
      a: `${n(sg.count)}곳이 등록되어 있고, 글램핑 ${n(sg.glamping)}곳, 카라반 ${n(sg.caravan)}곳, 자동차야영장 ${n(
        sg.auto
      )}곳, 일반야영장 ${n(sg.general)}곳입니다. 사이트 합계는 ${n(sg.sites)}면입니다.`,
    },
    {
      q: "가장 큰 캠핑장은 어디인가요?",
      a: biggest && biggest.sites
        ? `${biggest.name}${josa(biggest.name, "이", "가")} ${n(biggest.sites)}면으로 가장 큽니다. 유형은 ${typeLabel(biggest)}입니다.`
        : "사이트 수가 등록된 캠핑장이 많지 않아 규모를 비교하기 어렵습니다.",
    },
    {
      q: "물놀이장이 있는 곳은 몇 곳인가요?",
      a: `${n(list.filter((c) => c.pool).length)}곳이 부대시설에 물놀이장을 등록했습니다. 여름 성수기에는 운영 시간과 이용 조건이 따로 정해지는 경우가 많으니 예약 전에 확인하세요.`,
    },
    {
      q: "반려동물과 함께 갈 수 있나요?",
      a: `${n(sg.petOk)}곳이 반려동물 동반 가능으로 등록되어 있습니다. 소형견만 가능한 곳도 있으니 목록의 표시를 확인하고 캠핑장에 한 번 더 물어보는 것이 좋습니다.`,
    },
    {
      q: "예약과 요금은 어떻게 확인하나요?",
      a: "이 사이트는 정보만 제공하고 예약을 받지 않습니다. 캠핑장 홈페이지·전화 또는 지자체 공공예약 시스템에서 확인하세요.",
    },
  ];
}

export function campOverview(c: Camp): string[] {
  const p1 = `${c.name}${josa(c.name, "은", "는")} ${c.sidoFull} ${c.sigungu}에 있는 ${typeLabel(c)}입니다.${
    c.sites ? ` 사이트는 ${sitesText(c)}로 모두 ${n(c.sites)}면입니다.` : " 등록된 사이트 수는 표기되어 있지 않습니다."
  }`;

  const fac: string[] = [];
  if (c.electric) fac.push("전기");
  if (c.hotWater) fac.push("온수");
  if (c.wifi) fac.push("무선인터넷");
  if (c.pool) fac.push("물놀이장");
  if (c.playground) fac.push("놀이터");
  if (c.mart) fac.push("마트·편의점");
  const p2 = fac.length
    ? `부대시설로는 ${fac.join(", ")} 등이 등록되어 있습니다.${
        c.pet === "ok" ? " 반려동물 동반이 가능합니다." : c.pet === "small" ? " 반려동물은 소형견만 동반할 수 있습니다." : c.pet === "no" ? " 반려동물 동반은 불가능합니다." : ""
      }`
    : `부대시설 정보가 등록되어 있지 않아 방문 전 캠핑장에 확인하는 것이 좋습니다.${
        c.pet === "ok" ? " 반려동물 동반은 가능하다고 등록되어 있습니다." : ""
      }`;

  const p3 = c.themes.length
    ? `주변 환경은 ${c.themes.join(", ")}으로 소개되어 있습니다.${
        c.nearby.length ? ` 가까이에 ${c.nearby.slice(0, 3).join(", ")}을(를) 이용할 수 있습니다.` : ""
      }`
    : c.nearby.length
      ? `가까이에 ${c.nearby.slice(0, 3).join(", ")}을(를) 이용할 수 있습니다.`
      : `위치는 ${c.address}입니다.`;

  return [p1, p2, p3];
}

export function campTips(c: Camp): { title: string; body: string }[] {
  const tips: { title: string; body: string }[] = [];

  if (c.glamping) {
    tips.push({
      title: "글램핑은 침구·취사를 확인하세요",
      body: `글램핑 ${n(c.glamping)}동을 운영합니다. 텐트·침구·식기 제공 범위가 시설마다 달라, 무엇을 챙겨야 하는지 예약 전에 확인하면 짐을 줄일 수 있습니다.`,
    });
  }
  if (c.caravan) {
    tips.push({
      title: "카라반은 차량 연결 방식을 확인하세요",
      body: `카라반 ${n(c.caravan)}대를 운영합니다. 견인형과 고정형이 있어 직접 끌고 가는 방식인지 미리 확인해야 합니다.`,
    });
  }
  if (c.auto) {
    tips.push({
      title: "오토캠핑은 전기·배수 위치를 확인하세요",
      body: `자동차야영장 ${n(c.auto)}면이 있습니다. 사이트마다 전기 콘센트와 배수 위치가 달라, 리드선 길이와 전기 사용료를 함께 확인하면 편합니다.`,
    });
  }
  if (c.pool) {
    tips.push({
      title: "물놀이장은 운영 기간이 따로 있습니다",
      body: "물놀이장이 있는 캠핑장입니다. 대부분 여름 성수기에만 운영하고, 이용 시간과 나이 제한이 따로 정해지므로 방문 시기를 정하기 전에 확인하세요.",
    });
  }
  if (c.pet === "ok" || c.pet === "small") {
    tips.push({
      title: "반려동물은 목줄과 배변봉투를 챙기세요",
      body:
        c.pet === "small"
          ? "소형견만 동반할 수 있는 캠핑장입니다. 견종·체중 기준이 있어 예약 전에 확인하는 것이 좋습니다."
          : "반려동물 동반이 가능한 캠핑장입니다. 다른 이용객이 있으므로 목줄과 배변 처리는 필수입니다.",
    });
  }
  if (c.electric) {
    tips.push({
      title: "전기 사용료는 사이트마다 다릅니다",
      body: "부대시설에 전기가 등록되어 있습니다. 전기 사용료를 따로 받는 곳이 많으니 예약할 때 사이트 단위로 확인하세요.",
    });
  }
  if (c.safety.extinguisher || c.safety.heatDetector) {
    tips.push({
      title: "화기 사용은 지정된 곳에서",
      body: `소화기 ${n(c.safety.extinguisher)}개, 화재감지기 ${n(c.safety.heatDetector)}개가 등록되어 있습니다. 불멍은 캠핑장이 정한 화로대와 장소에서만 즐기세요.`,
    });
  }
  if (tips.length < 2) {
    tips.push({
      title: "예약 전에 운영 여부를 확인하세요",
      body: "공공데이터 기준 정보라 이후 운영이 바뀌었을 수 있습니다. 전화나 홈페이지로 예약 가능 여부와 요금을 확인하는 것이 안전합니다.",
    });
  }
  return tips.slice(0, 4);
}

export function campFaq(c: Camp): Faq[] {
  const faqs: Faq[] = [
    {
      q: `${c.name}${josa(c.name, "은", "는")} 어떤 유형의 캠핑장인가요?`,
      a: c.types.length
        ? `${typeLabel(c)}입니다. ${c.sites ? sitesText(c) + `로 모두 ${n(c.sites)}면입니다.` : "사이트 수는 공공데이터에 표기되어 있지 않습니다."}`
        : "공공데이터에 야영장 유형과 사이트 수가 표기되어 있지 않습니다. 캠핑장에 직접 확인하세요.",
    },
    {
      q: "부대시설은 무엇이 있나요?",
      a: c.facilityLabels.length
        ? `${facilityText(c)}가 등록되어 있습니다. 부대시설은 시설 개보수로 달라질 수 있습니다.`
        : "공공데이터에 부대시설 정보가 없습니다. 전기·온수·샤워실 여부는 캠핑장에 확인하세요.",
    },
    {
      q: "반려동물과 함께 갈 수 있나요?",
      a:
        c.pet === "ok"
          ? "반려동물 동반이 가능하다고 등록되어 있습니다. 목줄 착용과 배변 처리는 기본 예절입니다."
          : c.pet === "small"
            ? "소형견에 한해 동반할 수 있다고 등록되어 있습니다. 견종·체중 기준은 캠핑장에 확인하세요."
            : c.pet === "no"
              ? "반려동물 동반은 불가능하다고 등록되어 있습니다."
              : "공공데이터에 반려동물 동반 여부가 없습니다. 방문 전에 캠핑장에 확인하세요.",
    },
    {
      q: "이용 요금은 얼마인가요?",
      a: c.useCharge
        ? `표준데이터에 등록된 이용 요금은 '${c.useCharge}'입니다. 성수기·비수기 요금이 다르고 이후 바뀌었을 수 있어 예약 시 확인이 필요합니다.`
        : "공공데이터에 요금 정보가 없습니다. 요금은 계절과 사이트 종류에 따라 달라지므로 캠핑장 홈페이지나 전화로 확인하세요.",
    },
    {
      q: "예약은 어떻게 하나요?",
      a: "이 사이트는 예약을 받지 않습니다. 캠핑장 홈페이지·전화, 또는 지방자치단체 공공예약 시스템을 이용하세요.",
    },
    {
      q: "위치와 길찾기는 어떻게 확인하나요?",
      a: `주소는 ${c.address}입니다. ${
        c.lat && c.lng
          ? "좌표가 등록되어 있어 카카오맵 길찾기로 바로 안내받을 수 있습니다."
          : "좌표가 등록되어 있지 않아, 지도에서 캠핑장 이름이나 주소로 검색해 주세요."
      }`,
    },
  ];
  return faqs;
}

export function homeFaq(): Faq[] {
  return [
    {
      q: "오토캠핑장과 일반야영장은 무엇이 다른가요?",
      a: "자동차야영장(오토캠핑장)은 차를 사이트 옆에 세울 수 있어 장비를 옮기기 편합니다. 일반야영장은 주차장에서 사이트까지 걸어서 이동하는 경우가 많아, 짐이 많다면 오토캠핑이 편합니다. 두 유형을 함께 운영하는 캠핑장도 많습니다.",
    },
    {
      q: "글램핑과 카라반은 장비가 없어도 되나요?",
      a: "대부분 그렇습니다. 글램핑은 텐트·침구가 준비된 형태가 많고, 카라반은 차량형 숙소입니다. 다만 식기·수건·취사도구 제공 범위가 시설마다 달라 예약 전에 확인하는 것이 좋습니다.",
    },
    {
      q: "반려동물과 함께 갈 수 있는 캠핑장은 어떻게 찾나요?",
      a: `전체 ${n(meta.camps)}곳 가운데 ${n(meta.petOk)}곳이 반려동물 동반 가능으로 등록되어 있습니다. 이 중 ${n(
        meta.petSmall
      )}곳은 소형견만 가능합니다. 목록의 '반려동물' 표시를 확인하고, 견종·체중 기준은 캠핑장에 확인하세요.`,
    },
    {
      q: "전기가 들어오는 캠핑장인지 미리 알 수 있나요?",
      a: `네. 부대시설에 전기가 등록된 곳은 ${n(meta.electric)}곳입니다. 다만 같은 캠핑장에서도 사이트별로 전기 사용이 갈리고 사용료가 따로 붙는 경우가 많으니 예약할 때 사이트 단위로 확인하세요.`,
    },
    {
      q: "예약은 이 사이트에서 할 수 있나요?",
      a: "아니요. 캠핑찾기는 공공데이터로 캠핑장 정보를 정리해 보여 주는 곳이며 예약을 중개하지 않습니다. 캠핑장 홈페이지·전화 또는 지자체 공공예약 시스템을 이용하세요.",
    },
    {
      q: "데이터는 언제 기준이고 얼마나 자주 갱신되나요?",
      a: `${meta.sourcePrimaryDate} 기준 한국관광공사 「전국 야영장 등록 현황」입니다. 원본은 반기 단위로 갱신되며, 이후 새로 등록되거나 폐업한 캠핑장은 반영되지 않았을 수 있습니다.`,
    },
  ];
}

export const GUIDE_TIP_ORDER = [
  "예약은 보통 2~4주 전에 열립니다. 인기 지역은 금요일·토요일이 가장 빨리 마감됩니다.",
  "성수기에는 사이트 요금이 오르고 최소 2박 조건이 붙는 곳이 많습니다.",
  "취사 가능 여부와 화로대 사용 규칙은 캠핑장마다 다릅니다.",
  "밤 기온이 내려가므로 여름에도 얇은 긴팔과 담요를 챙기면 좋습니다.",
  `${SITE.name}의 정보는 공공데이터 기준이라, 방문 전 캠핑장 안내를 한 번 더 확인하세요.`,
];
