#!/usr/bin/env python3
"""
캠핑찾기 원본 데이터 수집 (공공데이터포털, 로그인·인증키 없이 내려받는 자료).

1) 한국관광공사 「전국 야영장 등록 현황」 — 파일데이터 15037499, 기준일 2026-09-23
   https://www.data.go.kr/data/15037499/fileData.do
   내려받기 화면이 쓰는 경로 그대로 호출한다.
     /tcs/dss/selectFileDataDownload.do (atchFileId 조회) -> /cmm/cmm/fileDownload.do (CSV)

2) 행정안전부 「전국야영(캠핑)장표준데이터」 — 표준데이터 15021139 (좌표·전화·요금 보강용)
   https://www.data.go.kr/data/15021139/standard.do
     /download/columList.json?pk=15021139&ext=csv  -> 컬럼·건수
     /download/standard.json?publicDataPk=...&colNmList=...&page=N

결과: raw/tour_camping_YYYYMMDD.csv, raw/std_camping_15021139.json
"""
from __future__ import annotations

import json
import os
import re
import time
import urllib.parse
import urllib.request
from datetime import date

BASE = "https://www.data.go.kr"
UA = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "raw")

TOUR_PK = "15037499"
TOUR_UDDI = "uddi:adf7c061-042d-4965-9b7c-87585251862b"
STD_PK = "15021139"
STD_TABLE = "tn_pubr_public_campg_svc"


def get(url: str, referer: str, accept: str = "*/*") -> bytes:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": UA,
            "Referer": referer,
            "X-Requested-With": "XMLHttpRequest",
            "Accept": accept,
        },
    )
    with urllib.request.urlopen(req, timeout=240) as r:
        return r.read()


def fetch_tour() -> str:
    referer = f"{BASE}/data/{TOUR_PK}/fileData.do"
    meta = json.loads(get(f"{BASE}/tcs/dss/selectFileDataDownload.do?publicDataPk={TOUR_PK}"
                          f"&publicDataDetailPk={TOUR_UDDI}&publicDataTyCode=PR0051", referer).decode("utf-8"))
    if not meta.get("status"):
        raise SystemExit("파일 다운로드 정보를 받지 못했습니다.")
    atch = meta["atchFileId"]
    sn = meta["fileDetailSn"]
    data_nm = meta["dataSetFileDetailInfo"]["dataNm"]  # 예: 한국관광공사 전국 야영장 등록 현황_20260923
    url = (f"{BASE}/cmm/cmm/fileDownload.do?atchFileId={atch}&fileDetailSn={sn}"
           f"&dataNm={urllib.parse.quote(data_nm)}")
    body = get(url, referer)
    m = re.search(r"(\d{8})", data_nm)
    stamp = m.group(1) if m else date.today().strftime("%Y%m%d")
    path = os.path.join(OUT, f"tour_camping_{stamp}.csv")
    open(path, "wb").write(body)
    print("관광공사:", os.path.basename(path), len(body), "bytes")
    return os.path.basename(path)


def fetch_std() -> None:
    referer = f"{BASE}/data/{STD_PK}/standard.do"
    col = json.loads(get(f"{BASE}/download/columList.json?pk={STD_PK}&ext=csv", referer,
                         "application/json, text/javascript, */*; q=0.01"))
    cols = [c["columCode"] for c in col["columList"]]
    params = (
        [("colNmList", c) for c in cols]
        + [("totalCount", str(col["totalCount"])), ("svcTableNm", STD_TABLE), ("perPage", "10000")]
    )
    rows: list[dict] = []
    page = 1
    while True:
        url = f"{BASE}/download/standard.json?publicDataPk={STD_PK}&" + urllib.parse.urlencode(
            params + [("page", str(page))]
        )
        batch = json.loads(get(url, referer, "application/json, text/javascript, */*; q=0.01") or b"[]")
        if not batch:
            break
        rows.extend(batch)
        print(f"표준데이터 page {page}: {len(batch)}행 (누적 {len(rows)})")
        page += 1
        time.sleep(0.3)
    json.dump(rows, open(os.path.join(OUT, f"std_camping_{STD_PK}.json"), "w"), ensure_ascii=False)
    json.dump(col, open(os.path.join(OUT, f"std_camping_columns.json"), "w"), ensure_ascii=False)
    print("표준데이터:", len(rows), "행")


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    fetch_tour()
    fetch_std()
