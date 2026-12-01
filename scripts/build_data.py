#!/usr/bin/env python3
"""
캠핑찾기 사이트용 정제 데이터.

입력
  raw/tour_camping_20260923.csv   한국관광공사 「전국 야영장 등록 현황」(공공데이터포털 15037499)
                                   야영장 1곳 = 1행, 4,672행, 기준일 2026-09-23
  raw/std_camping_15021139.json   행정안전부 「전국야영(캠핑)장표준데이터」 2,209행
                                   좌표·전화·이용요금·이용시간·정원을 덧붙이는 데만 사용

출력
  data/camps.json      사이트에 수록한 캠핑장
  data/regions.json    시·도 / 시·군·구 트리와 집계
  data/themes.json     테마별 건수(페이지 생성 목록은 lib/themes.ts)
  data/meta.json       수록 현황·출처·기준일
  public/data/camp-index.json  브라우저 검색용 색인

규칙
  - 원본 값은 그대로 옮긴다. 없는 값(좌표·전화·요금)은 추정하지 않고 null로 둔다.
  - 표준데이터는 이름이 같은 캠핑장에 좌표·전화·요금을 덧붙이는 데만 쓴다(이름+시·군·구 일치).
  - 주소가 없는 행과 같은 이름·같은 주소의 중복 행은 뺀다.
  - 시·도는 2026년 행정 명칭을 그대로 쓴다(강원특별자치도·전북특별자치도·전남광주통합특별시).
"""
from __future__ import annotations

import csv
import io
import json
import os
import re
from collections import Counter, defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "raw")
DATA = os.path.join(ROOT, "data")
PUBLIC = os.path.join(ROOT, "public", "data")

TOUR_FILE = os.path.join(RAW, "tour_camping_20260923.csv")
STD_FILE = os.path.join(RAW, "std_camping_15021139.json")
TOUR_DATE = "2026-09-23"

SIDO = [
    ("서울특별시", "서울", "seoul"),
    ("부산광역시", "부산", "busan"),
    ("대구광역시", "대구", "daegu"),
    ("인천광역시", "인천", "incheon"),
    ("대전광역시", "대전", "daejeon"),
    ("울산광역시", "울산", "ulsan"),
    ("세종특별자치시", "세종", "sejong"),
    ("경기도", "경기", "gyeonggi"),
    ("강원특별자치도", "강원", "gangwon"),
    ("충청북도", "충북", "chungbuk"),
    ("충청남도", "충남", "chungnam"),
    ("전북특별자치도", "전북", "jeonbuk"),
    ("전남광주통합특별시", "전남·광주", "jeonnam"),
    ("경상북도", "경북", "gyeongbuk"),
    ("경상남도", "경남", "gyeongnam"),
    ("제주특별자치도", "제주", "jeju"),
]
SIDO_MAP = {full: (short, slug) for full, short, slug in SIDO}

CHO = ["g", "kk", "n", "d", "tt", "r", "m", "b", "pp", "s", "ss", "", "j", "jj", "ch", "k", "t", "p", "h"]
JUNG = ["a", "ae", "ya", "yae", "eo", "e", "yeo", "ye", "o", "wa", "wae", "oe", "yo", "u", "wo", "we", "wi", "yu", "eu", "ui", "i"]
JONG = ["", "k", "k", "ks", "n", "nj", "nh", "t", "l", "lk", "lm", "lb", "ls", "lt", "lp", "lh", "m", "p", "ps", "t", "t", "ng", "t", "t", "k", "t", "p", "t"]


def romanize(text: str) -> str:
    out = []
    for ch in text:
        code = ord(ch)
        if 0xAC00 <= code <= 0xD7A3:
            idx = code - 0xAC00
            out.append(CHO[idx // 588] + JUNG[(idx % 588) // 28] + JONG[idx % 28])
        elif ch.isalnum() and ch.isascii():
            out.append(ch.lower())
        else:
            out.append(" ")
    return re.sub(r"\s+", " ", "".join(out)).strip()


def sigungu_slug(name: str) -> str:
    name = name.strip()
    for suf, tail in (("시", "si"), ("군", "gun"), ("구", "gu")):
        if name.endswith(suf) and len(name) > len(suf):
            base = romanize(name[: -len(suf)])
            return f"{base}-{tail}" if base else f"{romanize(name)}-{tail}"
    return romanize(name) or "area"


def clean_name(name: str) -> str:
    s = re.sub(r"\s+", " ", (name or "").strip())
    # 앞뒤 따옴표·마침표 정리
    s = s.strip(" .,·-")
    return s


def norm_key(text: str) -> str:
    s = re.sub(r"\(주\)|주식회사|유한회사|\(유\)|㈜|\(사\)|\(합\)|\(재\)|사단법인|재단법인", "", text or "")
    return re.sub(r"[^0-9A-Za-z가-힣]", "", s).lower()


FACILITIES = [
    ("전기", "전기"),
    ("온수", "온수"),
    ("무선인터넷", "무선인터넷"),
    ("장작판매", "장작판매"),
    ("물놀이장", "물놀이장"),
    ("운동시설", "운동시설"),
    ("놀이터", "놀이터"),
    ("마트.편의점", "마트·편의점"),
    ("산책로", "산책로"),
    ("트렘폴린", "트램폴린"),
    ("운동장", "운동장"),
    ("덤프스테이션", "덤프스테이션"),
]
FACILITY_KEYS = {
    "전기": "electric",
    "온수": "hotWater",
    "무선인터넷": "wifi",
    "장작판매": "firewood",
    "물놀이장": "pool",
    "운동시설": "exercise",
    "놀이터": "playground",
    "마트.편의점": "mart",
    "산책로": "trail",
    "트렘폴린": "trampoline",
    "운동장": "sportsField",
    "덤프스테이션": "dumpStation",
}


def to_int(value) -> int:
    try:
        return int(float(str(value).strip() or 0))
    except (TypeError, ValueError):
        return 0


def main() -> None:
    os.makedirs(DATA, exist_ok=True)
    os.makedirs(PUBLIC, exist_ok=True)

    tour = list(csv.DictReader(io.StringIO(open(TOUR_FILE, "rb").read().decode("cp949"))))
    std = json.load(open(STD_FILE))
    print("원본:", len(tour), "행(관광공사)", len(std), "행(표준데이터)")

    # 표준데이터 인덱스 (좌표 있는 행만)
    std_by_name: dict[str, list[dict]] = defaultdict(list)
    std_by_addr: dict[str, dict] = {}
    for row in std:
        lat, lng = row.get("LATITUDE"), row.get("LONGITUDE")
        if not (lat and lng):
            continue
        std_by_name[norm_key(row.get("CAMPG_NM", ""))].append(row)
        for addr in (row.get("RDNMADR"), row.get("LNMADR")):
            if addr:
                std_by_addr.setdefault(norm_key(addr), row)

    camps: list[dict] = []
    seen: set[tuple[str, str]] = set()
    slugs: set[str] = set()
    dropped = {"noAddress": 0, "duplicate": 0}

    for row in tour:
        name = clean_name(row.get("야영장명", ""))
        addr = re.sub(r"\s+", " ", (row.get("주소") or "").strip())
        if not name or not addr:
            dropped["noAddress"] += 1
            continue
        key = (norm_key(name), norm_key(addr))
        if key in seen:
            dropped["duplicate"] += 1
            continue
        seen.add(key)

        sido_full = (row.get("도") or "").strip()
        sigungu = (row.get("시군구") or "").strip()
        if sido_full not in SIDO_MAP:
            # 도 값이 비었거나 표기가 다르면 주소 첫 토큰으로 보정
            token = addr.split(" ")[0]
            sido_full = token if token in SIDO_MAP else sido_full
        if sido_full not in SIDO_MAP:
            dropped.setdefault("noSido", 0)
            dropped["noSido"] += 1
            continue
        sido_short, sido_slug = SIDO_MAP[sido_full]
        if not sigungu:
            parts = addr.split(" ")
            sigungu = parts[1] if len(parts) > 1 else sido_short
        sg_slug = sigungu_slug(sigungu)

        general = to_int(row.get("주요시설 일반야영장"))
        auto = to_int(row.get("주요시설 자동차야영장"))
        glam = to_int(row.get("주요시설 글램핑"))
        cara_raw = to_int(row.get("주요시설 카라반"))
        cara_personal = to_int(row.get("주요시설 개인 카라반"))
        # 원본 오류 걸러내기: 한 야영장의 시설 수가 1,000을 넘는 값은 집계 오류로 본다
        # (예: 올덴캠핑장 일반 1,652·자동차 1,652·개인 카라반 1,652). 이 경우 수치만 비운다.
        if max(general, auto, glam, cara_raw, cara_personal) > 1000:
            general = auto = glam = cara_raw = cara_personal = 0
        cara = cara_raw + cara_personal
        sites = general + auto + glam + cara

        types = []
        if general:
            types.append("일반야영장")
        if auto:
            types.append("자동차야영장")
        if glam:
            types.append("글램핑")
        if cara:
            types.append("카라반")
        counts = {"일반야영장": general, "자동차야영장": auto, "글램핑": glam, "카라반": cara}
        if types:
            primary = max(types, key=lambda t: counts[t])
        else:
            primary = "야영장"

        raw_fac = [t.strip() for t in re.split(r"[,+]", row.get("부대시설") or "") if t.strip()]
        fac_flags = {}
        for code, _label in FACILITIES:
            key_name = FACILITY_KEYS[code]
            fac_flags[key_name] = code in raw_fac
        fac_labels = [dict(FACILITIES)[t] for t in raw_fac if t in dict(FACILITIES)]

        pet_raw = (row.get("반려동물출입") or "").strip()
        if pet_raw == "가능":
            pet = "ok"
        elif pet_raw.startswith("가능"):
            pet = "small"
        elif pet_raw == "불가능":
            pet = "no"
        else:
            pet = None

        themes = [t.strip() for t in re.split(r"[,+]", row.get("테마환경") or "") if t.strip()]
        nearby = [t.strip() for t in re.split(r"[,+]", row.get("주변이용가능시설") or "") if t.strip()]

        safety = {
            "extinguisher": to_int(row.get("소화기 개수")),
            "fireWater": to_int(row.get("방화수 개수")),
            "fireSand": to_int(row.get("방화사 개수")),
            "heatDetector": to_int(row.get("화재감지기 개수")),
        }

        # 표준데이터 보강 — 이름이 같은 후보 중 시·군·구가 맞는 행을 고른다
        match = None
        exact = std_by_addr.get(norm_key(addr))
        if exact and norm_key(exact.get("CAMPG_NM", "")) == norm_key(name):
            match = exact
        if match is None:
            cands = std_by_name.get(norm_key(name), [])
            for c in cands:
                hay = (c.get("RDNMADR") or "") + " " + (c.get("LNMADR") or "") + " " + (c.get("INSTT_NM") or "")
                if sigungu in hay:
                    match = c
                    break
            if match is None and len(cands) == 1 and sido_short in (cands[0].get("INSTT_NM") or ""):
                match = cands[0]

        lat = lng = None
        phone = capacity = parking = use_time = use_charge = None
        std_safety_note = std_facility_note = None
        std_sites = None
        if match:
            try:
                lat = round(float(match["LATITUDE"]), 6)
                lng = round(float(match["LONGITUDE"]), 6)
            except (TypeError, ValueError):
                lat = lng = None
            phone = (match.get("PHONE_NUMBER") or match.get("OFFICE_PHONE_NUMBER") or "").strip() or None
            capacity = to_int(match.get("DAY_ACMD_CO")) or None
            parking = to_int(match.get("PRKPLCE_CO")) or None
            use_time = (match.get("USE_TIME") or "").strip() or None
            use_charge = (match.get("USE_CHARGE") or "").strip() or None
            std_sites = to_int(match.get("CAMPG_UNIT_SPCE")) or None
            std_safety_note = (match.get("SAFENTL") or "").strip() or None
            std_facility_note = (match.get("CVNTL") or "").strip() or None

        detail_score = sum(
            [
                bool(types),
                bool(fac_labels),
                bool(lat),
                bool(phone),
                bool(themes),
                bool(nearby),
                bool(sites),
                pet is not None,
            ]
        )

        base = romanize(name)[:34].replace(" ", "-") or "camp"
        slug = f"{base}-{sg_slug}"
        if slug in slugs:
            n = 2
            while f"{slug}-{n}" in slugs:
                n += 1
            slug = f"{slug}-{n}"
        slugs.add(slug)

        camps.append(
            {
                "slug": slug,
                "name": name,
                "sido": sido_short,
                "sidoFull": sido_full,
                "sidoSlug": sido_slug,
                "sigungu": sigungu,
                "sigunguSlug": sg_slug,
                "address": addr,
                "types": types,
                "primary": primary,
                "general": general,
                "auto": auto,
                "glamping": glam,
                "caravan": cara,
                "sites": sites or None,
                "stdSites": std_sites,
                "facilityLabels": fac_labels,
                "facilityCodes": [c for c, _ in FACILITIES if c in raw_fac],
                "electric": fac_flags["electric"],
                "hotWater": fac_flags["hotWater"],
                "wifi": fac_flags["wifi"],
                "firewood": fac_flags["firewood"],
                "pool": fac_flags["pool"],
                "exercise": fac_flags["exercise"],
                "playground": fac_flags["playground"],
                "mart": fac_flags["mart"],
                "trail": fac_flags["trail"],
                "trampoline": fac_flags["trampoline"],
                "sportsField": fac_flags["sportsField"],
                "dumpStation": fac_flags["dumpStation"],
                "pet": pet,
                "themes": themes,
                "nearby": nearby,
                "safety": safety,
                "safetyNote": std_safety_note,
                "facilityNote": std_facility_note,
                "lat": lat,
                "lng": lng,
                "phone": phone,
                "capacity": capacity,
                "parking": parking,
                "useTime": use_time,
                "useCharge": use_charge,
                "licensedAt": (row.get("인허가일자") or "").strip() or None,
                # 개별 페이지를 만들 만큼 정보가 있는 캠핑장
                #   좌표가 확인되었거나 사이트가 50면 이상인 곳.
                #   나머지는 지역 목록에서 이름·주소·전화·유형과 지도 링크로 보여 줍니다.
                "detail": bool(lat) or (sites or 0) >= 50,
            }
        )

    camps.sort(key=lambda c: (c["sidoSlug"], c["sigungu"], c["name"]))

    # 지역 집계
    regions = []
    for full, short, slug in SIDO:
        items = [c for c in camps if c["sidoSlug"] == slug]
        sg_map: dict[str, dict] = {}
        for c in items:
            sg = sg_map.setdefault(
                c["sigunguSlug"],
                {
                    "name": c["sigungu"],
                    "slug": c["sigunguSlug"],
                    "count": 0,
                    "glamping": 0,
                    "caravan": 0,
                    "auto": 0,
                    "general": 0,
                    "petOk": 0,
                    "electric": 0,
                    "pool": 0,
                    "sites": 0,
                },
            )
            sg["count"] += 1
            sg["glamping"] += 1 if c["glamping"] else 0
            sg["caravan"] += 1 if c["caravan"] else 0
            sg["auto"] += 1 if c["auto"] else 0
            sg["general"] += 1 if c["general"] else 0
            sg["petOk"] += 1 if c["pet"] in ("ok", "small") else 0
            sg["electric"] += 1 if c["electric"] else 0
            sg["pool"] += 1 if c["pool"] else 0
            sg["sites"] += c["sites"] or 0
        sg_list = sorted(sg_map.values(), key=lambda s: (-s["count"], s["name"]))
        regions.append(
            {
                "name": short,
                "fullName": full,
                "slug": slug,
                "count": len(items),
                "glamping": sum(1 for c in items if c["glamping"]),
                "caravan": sum(1 for c in items if c["caravan"]),
                "auto": sum(1 for c in items if c["auto"]),
                "general": sum(1 for c in items if c["general"]),
                "petOk": sum(1 for c in items if c["pet"] in ("ok", "small")),
                "electric": sum(1 for c in items if c["electric"]),
                "pool": sum(1 for c in items if c["pool"]),
                "coords": sum(1 for c in items if c["lat"]),
                "sites": sum(c["sites"] or 0 for c in items),
                "sigungu": sg_list,
            }
        )
    regions.sort(key=lambda r: -r["count"])

    theme_counts = {
        "glamping": sum(1 for c in camps if c["glamping"]),
        "caravan": sum(1 for c in camps if c["caravan"]),
        "auto": sum(1 for c in camps if c["auto"]),
        "general": sum(1 for c in camps if c["general"]),
        "pet": sum(1 for c in camps if c["pet"] in ("ok", "small")),
        "electric": sum(1 for c in camps if c["electric"]),
        "pool": sum(1 for c in camps if c["pool"]),
        "playground": sum(1 for c in camps if c["playground"]),
        "wifi": sum(1 for c in camps if c["wifi"]),
        "dump": sum(1 for c in camps if c["dumpStation"]),
        "large": sum(1 for c in camps if (c["sites"] or 0) >= 50),
    }

    meta = {
        "sourcePrimary": "한국관광공사 「전국 야영장 등록 현황」",
        "sourcePrimaryUrl": "https://www.data.go.kr/data/15037499/fileData.do",
        "sourcePrimaryDate": TOUR_DATE,
        "sourceSecondary": "행정안전부 「전국야영(캠핑)장표준데이터」",
        "sourceSecondaryUrl": "https://www.data.go.kr/data/15021139/standard.do",
        "sourceSecondaryDate": "2020-06-08",
        "collectedAt": "2026-12-01",
        "rawRows": len(tour),
        "rawStdRows": len(std),
        "camps": len(camps),
        "sidoCount": len([r for r in regions if r["count"]]),
        "sigunguCount": sum(len(r["sigungu"]) for r in regions),
        "withCoords": sum(1 for c in camps if c["lat"]),
        "withPhone": sum(1 for c in camps if c["phone"]),
        "glamping": theme_counts["glamping"],
        "caravan": theme_counts["caravan"],
        "auto": theme_counts["auto"],
        "general": theme_counts["general"],
        "petOk": theme_counts["pet"],
        "petSmall": sum(1 for c in camps if c["pet"] == "small"),
        "petNo": sum(1 for c in camps if c["pet"] == "no"),
        "petUnknown": sum(1 for c in camps if c["pet"] is None),
        "electric": theme_counts["electric"],
        "hotWater": sum(1 for c in camps if c["hotWater"]),
        "wifi": theme_counts["wifi"],
        "pool": theme_counts["pool"],
        "playground": theme_counts["playground"],
        "mart": sum(1 for c in camps if c["mart"]),
        "dump": theme_counts["dump"],
        "large": theme_counts["large"],
        "noType": sum(1 for c in camps if not c["types"]),
        "totalSites": sum(c["sites"] or 0 for c in camps),
        "detailPages": sum(1 for c in camps if c["detail"]),
        "dropped": dropped,
    }

    json.dump(camps, open(os.path.join(DATA, "camps.json"), "w"), ensure_ascii=False)
    json.dump(regions, open(os.path.join(DATA, "regions.json"), "w"), ensure_ascii=False)
    json.dump(theme_counts, open(os.path.join(DATA, "themes.json"), "w"), ensure_ascii=False)
    json.dump(meta, open(os.path.join(DATA, "meta.json"), "w"), ensure_ascii=False, indent=2)

    # 검색 색인: [이름, 시·도, 시·군·구, 글램핑, 카라반, 오토, 일반, 반려동물(0/1/2), 전기, slug]
    index = [
        [
            c["name"],
            c["sido"],
            c["sigungu"],
            c["glamping"],
            c["caravan"],
            c["auto"],
            c["general"],
            2 if c["pet"] == "ok" else 1 if c["pet"] == "small" else 0,
            1 if c["electric"] else 0,
            c["slug"],
            1 if c["detail"] else 0,
            c["sidoSlug"],
            c["sigunguSlug"],
        ]
        for c in camps
    ]
    json.dump(index, open(os.path.join(PUBLIC, "camp-index.json"), "w"), ensure_ascii=False)

    print(json.dumps(meta, ensure_ascii=False, indent=2))
    print("시·도:", [(r["name"], r["count"]) for r in regions])


if __name__ == "__main__":
    main()
