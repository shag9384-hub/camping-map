import { NextResponse, type NextRequest } from "next/server";
import redirectIndex from "./data/redirect-index.json";

/**
 * 데이터 갱신으로 사라진 캠핑장 상세 페이지(/camp/[slug])를 그 시·군·구 목록(/region/[시도]/[시군구])으로
 * 영구 리다이렉트합니다. 페이지 렌더링 방식(정적 생성, dynamicParams=false)은 그대로 두고 엣지에서만 처리합니다.
 * 색인은 빌드 전 scripts/build_redirect_index.mjs 가 data/redirect-index.json 으로 만들어 둡니다.
 * 여기서는 fs·node API를 쓰지 않고 정적 JSON만 읽습니다.
 */
type RedirectIndex = {
  campSlugs?: string[];
  missing?: Record<string, string>;
  sigungu?: Record<string, string[]>;
};

const index = redirectIndex as RedirectIndex;
const knownSlugs = new Set(index.campSlugs ?? []);
const missingRegions = index.missing ?? {};
const sigunguSidos = index.sigungu ?? {};
const hasIndex = knownSlugs.size > 0 || Object.keys(missingRegions).length > 0;

/** 리다이렉트할 시·도/시·군·구를 찾습니다. 확실하지 않으면 null(= 404 그대로). */
function resolveRegion(slug: string): string | null {
  // 1) 데이터에 남아 있는 캠핑장 — 시·군·구를 정확히 압니다.
  const exact = missingRegions[slug];
  if (exact) return exact;

  // 2) 데이터에서 완전히 빠진 옛 주소 — slug 끝의 시·군·구 이름으로 추정합니다.
  const tokens = slug.split("-").filter(Boolean);
  for (const size of [2, 3]) {
    if (tokens.length < size + 1) continue; // 적어도 이름 한 토큰 + 시·군·구 토큰
    const candidate = tokens.slice(-size).join("-");
    const sidos = sigunguSidos[candidate];
    if (sidos && sidos.length === 1) return `${sidos[0]}/${candidate}`;
    if (sidos && sidos.length > 1) return null; // 같은 이름의 시·군·구가 여러 도 → 추측하지 않음
  }
  return null;
}

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (!hasIndex) return NextResponse.next();

  const slug = pathname.replace(/^\/camp\//, "").replace(/\/+$/, "");
  if (!slug || slug.includes("/")) return NextResponse.next(); // /camp/ 자체나 하위 경로는 건드리지 않음

  if (knownSlugs.has(slug)) return NextResponse.next(); // 정상 페이지 — 절대 리다이렉트 금지

  const region = resolveRegion(slug);
  if (!region) return NextResponse.next(); // 확실하지 않으면 기존 404(not-found) 그대로

  return NextResponse.redirect(new URL(`/region/${region}${search}`, request.url), 308);
}

export const config = {
  matcher: ["/camp/:path*"],
};
