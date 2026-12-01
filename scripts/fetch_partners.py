#!/usr/bin/env python3
"""
쿠팡 파트너스 추천 상품 갱신.

자취가격(jachwi-price)의 쿠팡 파트너스 Open API 프록시에서 캠핑 필수품 3종을 검색해
실제 상품명·가격·이미지·파트너스 링크(lptag=AF6171758 포함)를 그대로 받아 둔다.

결과: data/partners.json
"""
from __future__ import annotations

import json
import os
import urllib.parse
import urllib.request

API = "https://jachwi-price.vercel.app/api/search"
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data", "partners.json")

# (검색어, 뽑을 상품 id, 추천 이유)
PICKS = [
    (
        "캠핑 의자",
        "8322712211",
        "2개 한 세트로 오는 접이식 릴렉스 체어입니다. 사이트에 앉아 불멍하기 좋은 각도 조절형입니다.",
    ),
    (
        "캠핑 랜턴",
        "9629611143",
        "태양광과 C타입 충전을 함께 쓰는 LED 랜턴입니다. 메인등과 측면등을 동시에 켤 수 있어 텐트 안팎에 두기 좋습니다.",
    ),
    (
        "캠핑 매트",
        "7521141650",
        "3단으로 접히는 발포 매트로, 텐트 바닥과 차박 공간에 깔기 좋습니다. 보관 가방이 함께 옵니다.",
    ),
]


def search(keyword: str) -> list[dict]:
    url = f"{API}?keyword={urllib.parse.quote(keyword)}"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        data = json.loads(r.read().decode("utf-8"))
    return data.get("products", [])


def main() -> None:
    picks = []
    for keyword, pid, reason in PICKS:
        products = search(keyword)
        found = next((p for p in products if str(p.get("id")) == pid), None)
        if not found:
            found = next((p for p in products if p.get("isRocket")), products[0] if products else None)
        if not found:
            raise SystemExit(f"상품을 찾지 못했습니다: {keyword}")
        picks.append(
            {
                "keyword": keyword,
                "id": str(found["id"]),
                "name": found["name"],
                "price": found["price"],
                "image": found["image"],
                "url": found["url"],
                "reason": reason,
            }
        )
        print(f"{keyword}: {found['name'][:40]} {found['price']:,}원")
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    json.dump(
        {
            "updated": "2026-12-01",
            "disclosure": "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.",
            "heading": "캠핑 갈 때 챙기면 좋은 것",
            "intro": "의자·랜턴·매트는 캠핑장에서 가장 먼저 부족해지는 물건입니다. 로켓배송 상품 가운데 가격과 후기를 보고 골랐습니다.",
            "picks": picks,
        },
        open(OUT, "w"),
        ensure_ascii=False,
        indent=2,
    )
    print("saved", OUT)


if __name__ == "__main__":
    main()
