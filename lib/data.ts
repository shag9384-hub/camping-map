import fs from "node:fs";
import path from "node:path";
import type { Camp, Meta, Region, ThemeCounts } from "./types";

// 캠핑장 4,600여 건은 타입 추론 비용이 커서 JSON import 대신 파일로 읽습니다.
// 모든 페이지는 빌드 시점에 정적으로 생성되므로 런타임 파일 접근은 일어나지 않습니다.
function readJson<T>(name: string): T {
  const file = path.join(process.cwd(), "data", name);
  return JSON.parse(fs.readFileSync(file, "utf8")) as T;
}

export const camps = readJson<Camp[]>("camps.json");
export const regions = readJson<Region[]>("regions.json");
export const meta = readJson<Meta>("meta.json");
export const themeCounts = readJson<ThemeCounts>("themes.json");

const bySlug = new Map(camps.map((c) => [c.slug, c]));

const bySido = new Map<string, Camp[]>();
const bySigungu = new Map<string, Camp[]>();
for (const c of camps) {
  const sidoArr = bySido.get(c.sidoSlug);
  if (sidoArr) sidoArr.push(c);
  else bySido.set(c.sidoSlug, [c]);
  const key = `${c.sidoSlug}/${c.sigunguSlug}`;
  const sgArr = bySigungu.get(key);
  if (sgArr) sgArr.push(c);
  else bySigungu.set(key, [c]);
}

export function getRegion(sidoSlug: string): Region | undefined {
  return regions.find((r) => r.slug === sidoSlug);
}

export function getSigungu(
  sidoSlug: string,
  sigunguSlug: string
): { region: Region; sigungu: Region["sigungu"][number] } | undefined {
  const region = getRegion(sidoSlug);
  if (!region) return undefined;
  const sigungu = region.sigungu.find((s) => s.slug === sigunguSlug);
  if (!sigungu) return undefined;
  return { region, sigungu };
}

export function campsInSido(sidoSlug: string): Camp[] {
  return bySido.get(sidoSlug) ?? [];
}

export function campsInSigungu(sidoSlug: string, sigunguSlug: string): Camp[] {
  return bySigungu.get(`${sidoSlug}/${sigunguSlug}`) ?? [];
}

export function getCamp(slug: string): Camp | undefined {
  return bySlug.get(slug);
}

export function percent(part: number, total: number): number {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}

/** 같은 시·군·구에서 가까운 캠핑장 — 좌표가 있으면 거리순, 없으면 이름순 */
export function nearbyCamps(p: Camp, limit = 6): Camp[] {
  const pool = campsInSigungu(p.sidoSlug, p.sigunguSlug).filter((c) => c.slug !== p.slug);
  if (p.lat && p.lng) {
    const withCoords = pool.filter((c) => c.lat && c.lng);
    if (withCoords.length >= limit) {
      return withCoords
        .map((c) => ({ c, d: distanceKm(p.lat!, p.lng!, c.lat!, c.lng!) }))
        .sort((a, b) => a.d - b.d)
        .slice(0, limit)
        .map((v) => v.c);
    }
  }
  return [...pool].sort((a, b) => a.name.localeCompare(b.name, "ko")).slice(0, limit);
}

export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

/** 사이트 수가 많은 순 (모르는 곳은 뒤로) */
export function bySitesDesc(a: Camp, b: Camp): number {
  return (b.sites ?? -1) - (a.sites ?? -1) || a.name.localeCompare(b.name, "ko");
}

/** 글램핑·카라반 사이트가 많은 순 — 장비 없이 갈 수 있는 곳 */
export function byGlampingFirst(a: Camp, b: Camp): number {
  return b.glamping + b.caravan - (a.glamping + a.caravan) || bySitesDesc(a, b);
}

export function countBy<T>(list: T[], pick: (item: T) => string | null | undefined): { name: string; count: number }[] {
  const map = new Map<string, number>();
  for (const item of list) {
    const key = pick(item);
    if (!key) continue;
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "ko"));
}

export const FACILITY_FIELDS = [
  ["electric", "전기"],
  ["hotWater", "온수"],
  ["wifi", "무선인터넷"],
  ["firewood", "장작판매"],
  ["pool", "물놀이장"],
  ["playground", "놀이터"],
  ["exercise", "운동시설"],
  ["mart", "마트·편의점"],
  ["trail", "산책로"],
  ["trampoline", "트램폴린"],
  ["sportsField", "운동장"],
  ["dumpStation", "덤프스테이션"],
] as const;

export function facilityCounts(list: Camp[]): { key: string; label: string; count: number; share: number }[] {
  return FACILITY_FIELDS.map(([key, label]) => {
    const count = list.filter((c) => c[key]).length;
    return { key, label, count, share: percent(count, list.length) };
  });
}

export function typeCounts(list: Camp[]): { key: string; label: string; count: number; share: number }[] {
  const defs: [keyof Camp, string, string][] = [
    ["glamping", "glamping", "글램핑"],
    ["caravan", "caravan", "카라반"],
    ["auto", "auto", "자동차야영장(오토캠핑)"],
    ["general", "general", "일반야영장(텐트)"],
  ];
  return defs.map(([key, id, label]) => {
    const count = list.filter((c) => (c[key] as number) > 0).length;
    return { key: id, label, count, share: percent(count, list.length) };
  });
}

export function petStats(list: Camp[]): { ok: number; small: number; no: number; unknown: number; share: number } {
  const ok = list.filter((c) => c.pet === "ok").length;
  const small = list.filter((c) => c.pet === "small").length;
  const no = list.filter((c) => c.pet === "no").length;
  return { ok, small, no, unknown: list.length - ok - small - no, share: percent(ok + small, list.length) };
}
