# 캠핑찾기 (camping.gonggongmap.com)

공공데이터로 만든 전국 캠핑장 찾기 사이트입니다. 오토캠핑(자동차야영장)·글램핑·카라반·텐트 캠핑장을
시·도, 시·군·구, 유형, 시설(전기·물놀이장·반려동물)별로 보여 주고 정적 페이지 약 1,700개를 생성합니다.

## 데이터

| 파일 | 출처 | 기준일 | 규모 |
| --- | --- | --- | --- |
| `raw/tour_camping_20260923.csv` | 한국관광공사 「전국 야영장 등록 현황」(공공데이터포털 15037499) | 2026-09-23 | 야영장 4,672행 |
| `raw/std_camping_15021139.json` | 행정안전부 「전국야영(캠핑)장표준데이터」(공공데이터포털 15021139) | 2020-06-08 | 야영장 2,209행 |

`npm run fetch` 로 원본을 다시 받고, `npm run data` 로 다음을 만듭니다.

- `data/camps.json` — 수록 캠핑장 4,664곳 (이름·주소가 같은 중복 3행, 주소 없는 5행 제외)
- `data/regions.json` — 16개 시·도 / 204개 시·군·구 집계
- `data/meta.json` — 수록 현황·출처·기준일
- `public/data/camp-index.json` — 브라우저 검색용 색인
- `data/partners.json` — `npm run partners` 로 갱신하는 쿠팡 파트너스 추천 상품 3종

정리 원칙은 `scripts/build_data.py` 상단 주석에 적어 두었습니다. 없는 값(좌표·전화·요금)은 추정하지 않고,
표준데이터와 이름·시·군·구가 일치하는 1,199곳에만 덧붙입니다. 원본의 시설 수가 1,000을 넘는 집계 오류 행은
수치를 비웁니다.

## 페이지

- `/` 홈 · `/region/[sido]` 16 · `/region/[sido]/[sigungu]` 204 · `/theme/[slug]` 14
- `/camp/[slug]` 개별 캠핑장 1,477곳 (좌표가 확인되었거나 사이트가 50면 이상인 곳)
- `/guide`, `/guide/types`, `/guide/facility`, `/about`, `/privacy`
- `/sitemap.xml`, `/robots.txt`, `/ads.txt`

## 개발

```bash
npm install
npm run dev
npm run build && npm start
python3 scripts/qa.py            # 390x844 / 1440x900 렌더링 검수 (서버가 떠 있어야 함)
```

## 환경변수

`.env.example` 참고. 애드센스 게시자 ID는 코드 기본값(`ca-pub-6276301031742679`)이 있어 설정하지 않아도 되고,
광고 단위 ID(`NEXT_PUBLIC_ADSENSE_UNIT_CLIENT`)를 넣어야 실제 광고 슬롯이 렌더링됩니다.
검색엔진 소유확인 값은 도메인마다 다르므로 `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`,
`NEXT_PUBLIC_NAVER_SITE_VERIFICATION`으로 넣습니다.
