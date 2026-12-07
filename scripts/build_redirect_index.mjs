#!/usr/bin/env node
/**
 * 301(308) 리다이렉트용 색인을 만듭니다 — data/redirect-index.json
 *
 * 배경: 공공데이터를 다시 받으면 캠핑장의 상세 페이지 조건(detail)이 바뀌거나,
 *       목록에서 빠지는 곳이 생깁니다. 그러면 예전에 색인된 /camp/[slug] 주소가 404가 됩니다.
 *       엣지 미들웨어는 파일을 읽을 수 없으므로, 빌드 전에 아래 두 가지를 미리 계산해 둡니다.
 *
 *   campSlugs : 실제로 페이지가 있는 상세 페이지 slug 목록 (이 주소는 절대 건드리지 않음)
 *   missing   : 데이터에는 있지만 상세 페이지가 없는 slug -> "시도/시군구" (정확한 매핑)
 *   sigungu   : 시·군·구 slug -> 그 slug를 쓰는 시·도 배열 (데이터에서 완전히 빠진 옛 주소용 추정 근거)
 *
 * 사용: node scripts/build_redirect_index.mjs  (npm run build 시 prebuild에서 자동 실행)
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const dataDir = path.join(root, "data");

function readJson(name) {
  return JSON.parse(fs.readFileSync(path.join(dataDir, name), "utf8"));
}

const camps = readJson("camps.json");
const regions = readJson("regions.json");

/** 시·군·구 slug -> 시·도 slug 배열 (같은 이름의 시·군·구가 여러 도에 있으면 2개 이상) */
const sigungu = {};
/** 실제 페이지가 있는 시·도/시·군·구 조합 */
const validRegion = new Set();
for (const region of regions) {
  for (const sg of region.sigungu ?? []) {
    if (!sg?.slug) continue;
    validRegion.add(`${region.slug}/${sg.slug}`);
    const list = sigungu[sg.slug] ?? (sigungu[sg.slug] = []);
    if (!list.includes(region.slug)) list.push(region.slug);
  }
}

const campSlugs = [];
const missing = {};
for (const camp of camps) {
  if (!camp?.slug) continue;
  if (camp.detail) {
    campSlugs.push(camp.slug);
    continue;
  }
  // 상세 페이지가 없어진(또는 애초에 없던) 캠핑장 — 데이터에 남아 있으니 시·군·구를 정확히 압니다.
  const key = `${camp.sidoSlug}/${camp.sigunguSlug}`;
  if (camp.sidoSlug && camp.sigunguSlug && validRegion.has(key)) missing[camp.slug] = key;
}

const out = { campSlugs, missing, sigungu };
const file = path.join(dataDir, "redirect-index.json");
fs.writeFileSync(file, `${JSON.stringify(out)}\n`, "utf8");

const kb = (fs.statSync(file).size / 1024).toFixed(1);
console.log(
  `[redirect-index] campSlugs ${campSlugs.length} · missing ${Object.keys(missing).length} · sigungu ${Object.keys(sigungu).length} · ${kb}KB`
);
