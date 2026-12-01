import Link from "next/link";
import { SITE } from "@/lib/site";
import { meta } from "@/lib/data";
import { n } from "@/lib/text";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-ink-100 bg-white">
      <div className="wrap py-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-[16px] font-extrabold text-deep-900">{SITE.name}</p>
            <p className="mt-2 text-[13px] leading-relaxed text-ink-500">
              전국 등록 야영장 {n(meta.camps)}곳을 시·도·시·군·구별로 정리했습니다. 오토캠핑·글램핑·카라반 구분과
              사이트 수, 부대시설, 반려동물 동반 여부를 확인하고 지도로 바로 이동하세요.
            </p>
          </div>
          <div>
            <p className="text-[13px] font-bold text-deep-900">바로가기</p>
            <ul className="mt-2 space-y-1.5 text-[13px] text-ink-500">
              <li>
                <Link href="/guide" className="hover:text-deep-900">
                  캠핑 준비 가이드
                </Link>
              </li>
              <li>
                <Link href="/theme/glamping" className="hover:text-deep-900">
                  전국 글램핑 캠핑장
                </Link>
              </li>
              <li>
                <Link href="/theme/auto" className="hover:text-deep-900">
                  오토캠핑장(자동차야영장)
                </Link>
              </li>
              <li>
                <Link href="/theme/pet" className="hover:text-deep-900">
                  반려동물 동반 캠핑장
                </Link>
              </li>
              <li>
                <Link href="/region/gyeonggi" className="hover:text-deep-900">
                  경기 캠핑장
                </Link>
              </li>
              <li>
                <Link href="/region/gangwon" className="hover:text-deep-900">
                  강원 캠핑장
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-[13px] font-bold text-deep-900">같이 쓰는 공공데이터 지도</p>
            <ul className="mt-2 space-y-1.5 text-[13px] text-ink-500">
              <li>
                <a href={SITE.hub.url} className="font-semibold text-deep-900 hover:underline">
                  {SITE.hub.name}
                </a>
                <span className="ml-1 text-[12px] text-ink-500">— {SITE.hub.note}</span>
              </li>
              {SITE.siblings.map((s) => (
                <li key={s.url}>
                  <a href={s.url} className="font-semibold text-deep-900 hover:underline">
                    {s.name}
                  </a>
                  <span className="ml-1 text-[12px] text-ink-500">— {s.desc}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[13px] font-bold text-deep-900">안내</p>
            <ul className="mt-2 space-y-1.5 text-[13px] text-ink-500">
              <li>
                <Link href="/about" className="hover:text-deep-900">
                  서비스 소개 · 데이터 출처
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-deep-900">
                  개인정보처리방침
                </Link>
              </li>
              <li>
                <a
                  href="https://www.data.go.kr/data/15037499/fileData.do"
                  rel="nofollow noopener"
                  target="_blank"
                  className="hover:text-deep-900"
                >
                  공공데이터포털 원본
                </a>
              </li>
              <li>
                <a href="https://gocamping.or.kr" rel="nofollow noopener" target="_blank" className="hover:text-deep-900">
                  고캠핑(한국관광공사)
                </a>
              </li>
            </ul>
          </div>
        </div>
        <p className="mt-8 border-t border-ink-100 pt-6 text-[12px] leading-relaxed text-ink-500">
          {SITE.name}는 공공데이터를 정리해 제공하는 정보 서비스이며 캠핑장을 운영하거나 예약을 중개하지 않습니다. 캠핑장
          정보 기준일 {meta.sourcePrimaryDate}, 좌표·전화번호 일부 {meta.sourceSecondaryDate}. 실제 운영 여부와 요금은
          캠핑장 안내를 따릅니다.
        </p>
      </div>
    </footer>
  );
}
