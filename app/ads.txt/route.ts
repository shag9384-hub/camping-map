import { SITE } from "@/lib/site";

/**
 * 애드센스 ads.txt.
 * 계정 기본 게시자 ID로 항상 애드센스 공식 형식의 응답을 돌려줍니다.
 */
export const dynamic = "force-static";

const GOOGLE_TAG_ID = "f08c47fec0942fa0";
const DEFAULT_ADSENSE_ID = "ca-pub-6276301031742679";

function toPublisherId(adsenseId: string): string {
  const trimmed = adsenseId.trim();
  return trimmed.startsWith("ca-") ? trimmed.slice(3) : trimmed;
}

export function GET() {
  const adsenseId = (SITE.adsenseId || DEFAULT_ADSENSE_ID).trim();
  const body = `google.com, ${toPublisherId(adsenseId)}, DIRECT, ${GOOGLE_TAG_ID}\n`;

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600",
    },
  });
}
