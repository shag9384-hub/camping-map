#!/usr/bin/env python3
"""로컬 빌드 검수: 모바일 390x844 / 데스크톱 1440x900 렌더링·가로 오버플로·콘솔 에러 확인.

사용: NEXT_DIST_DIR=.next-build npx next start -p 3100 &  ->  python3 scripts/qa.py
"""
import json
import os
import sys

from playwright.sync_api import sync_playwright

BASE = os.environ.get("QA_BASE", "http://localhost:3100")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "scripts", "qa")
DOWNLOADS = os.path.join(os.path.dirname(ROOT), "downloads")
os.makedirs(OUT, exist_ok=True)
os.makedirs(DOWNLOADS, exist_ok=True)

VIEWPORTS = [("mobile", 390, 844), ("desktop", 1440, 900)]

DEFAULT_URLS = [
    "/",
    "/region/gyeonggi",
    "/region/gyeonggi/gapyeong-gun",
    "/theme/glamping",
    "/theme/pet",
    "/guide",
    "/guide/types",
    "/about",
]


def find_overflow(page):
    return page.evaluate(
        """() => {
      const w = document.documentElement.clientWidth;
      const bad = [];
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect();
        if (r.width === 0) continue;
        if (r.right > w + 1 || r.left < -1) {
          bad.push({tag: el.tagName, cls: (el.className||'').toString().slice(0,60), left: Math.round(r.left), right: Math.round(r.right)});
        }
      }
      return {clientWidth: w, scrollWidth: document.documentElement.scrollWidth, offenders: bad.slice(0, 6)};
    }"""
    )


def main():
    urls = sys.argv[1:] or DEFAULT_URLS
    report = []
    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--no-sandbox"])
        for name, w, h in VIEWPORTS:
            ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=1, locale="ko-KR")
            for path in urls:
                page = ctx.new_page()
                errors = []
                page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
                page.on("pageerror", lambda e: errors.append(str(e)))
                page.goto(BASE + path, wait_until="networkidle", timeout=45000)
                overflow = find_overflow(page)
                h1 = page.eval_on_selector_all("h1", "els => els.map(e => e.textContent.trim())")
                title = page.title()
                entry = {
                    "viewport": name,
                    "path": path,
                    "title": title,
                    "h1": h1,
                    "overflow": overflow["offenders"],
                    "scrollWidth": overflow["scrollWidth"],
                    "clientWidth": overflow["clientWidth"],
                    "consoleErrors": errors,
                }
                report.append(entry)
                shot = os.path.join(OUT, f"{name}_{path.strip('/').replace('/', '_') or 'home'}.png")
                page.screenshot(path=shot, full_page=False)
                if path == "/":
                    if name == "mobile":
                        page.screenshot(path=os.path.join(DOWNLOADS, "camping-map_모바일_홈.png"), full_page=False)
                        page.screenshot(path=os.path.join(OUT, "mobile_home_full.png"), full_page=True)
                    else:
                        page.screenshot(path=os.path.join(DOWNLOADS, "camping-map_PC_홈.png"), full_page=False)
                elif path == "/region/gyeonggi/gapyeong-gun" and name == "mobile":
                    page.screenshot(path=os.path.join(DOWNLOADS, "camping-map_모바일_가평군.png"), full_page=False)
                page.close()
            ctx.close()
        browser.close()

    bad = [r for r in report if r["overflow"] or r["consoleErrors"] or len(r["h1"]) != 1]
    print(json.dumps(report, ensure_ascii=False, indent=1))
    print("\n=== 요약 ===")
    print(f"검수 페이지 {len(report)}건 / 문제 {len(bad)}건")
    for r in bad:
        print(r["viewport"], r["path"], "overflow:", r["overflow"][:2], "console:", r["consoleErrors"][:2], "h1:", r["h1"])
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
