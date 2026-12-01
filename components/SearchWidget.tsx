"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";

type Row = [string, string, string, number, number, number, number, number, number, string, number, string, string];

type Props = {
  regions: { name: string; slug: string; count: number }[];
};

const MAX = 12;

type Filter = "all" | "glamping" | "caravan" | "auto" | "general";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "전체" },
  { key: "glamping", label: "글램핑" },
  { key: "caravan", label: "카라반" },
  { key: "auto", label: "오토캠핑" },
  { key: "general", label: "텐트" },
];

const INDEX_OF: Record<Exclude<Filter, "all">, number> = {
  glamping: 3,
  caravan: 4,
  auto: 5,
  general: 6,
};

export default function SearchWidget({ regions }: Props) {
  const [data, setData] = useState<Row[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState("");
  const [sido, setSido] = useState("all");
  const [type, setType] = useState<Filter>("all");
  const [petOnly, setPetOnly] = useState(false);
  const [electricOnly, setElectricOnly] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const started = useRef(false);

  const load = () => {
    if (started.current) return;
    started.current = true;
    setLoading(true);
    fetch("/data/camp-index.json")
      .then((r) => r.json())
      .then((rows: Row[]) => setData(rows))
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  };

  const active = q || sido !== "all" || type !== "all" || petOnly || electricOnly;

  useEffect(() => {
    if (active) load();
  }, [active, q, sido, type, petOnly, electricOnly]);

  const results = useMemo(() => {
    if (!data) return [];
    const needle = q.trim().toLowerCase();
    const idx = type === "all" ? null : INDEX_OF[type];
    const out: Row[] = [];
    for (const row of data) {
      if (sido !== "all" && row[1] !== sido) continue;
      if (idx !== null && row[idx] === 0) continue;
      if (petOnly && row[7] === 0) continue;
      if (electricOnly && row[8] === 0) continue;
      if (needle) {
        const words = [
          row[0],
          row[1],
          row[2],
          row[3] ? "글램핑" : "",
          row[4] ? "카라반" : "",
          row[5] ? "오토캠핑 자동차야영장" : "",
          row[6] ? "텐트 일반야영장" : "",
          row[7] ? "반려동물" : "",
          row[8] ? "전기" : "",
        ];
        if (!words.join(" ").toLowerCase().includes(needle)) continue;
      }
      out.push(row);
      if (out.length >= 300) break;
    }
    return out;
  }, [data, q, sido, type, petOnly, electricOnly]);

  const shown = expanded ? results.slice(0, 60) : results.slice(0, MAX);
  const idle = !active;

  return (
    <section aria-label="캠핑장 검색" className="card p-4 sm:p-5">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          load();
        }}
      >
        <label htmlFor="q" className="text-[13px] font-bold text-deep-900">
          캠핑장 이름·지역으로 찾기
        </label>
        <div className="mt-1.5 flex gap-2">
          <input
            id="q"
            type="search"
            value={q}
            onFocus={load}
            onChange={(e) => {
              setQ(e.target.value);
              setExpanded(false);
            }}
            placeholder="예: 가평, 글램핑, 솔밭"
            className="h-12 w-full rounded-xl border border-ink-300 bg-white px-3.5 text-[15px] text-ink-900 placeholder:text-ink-500/70 focus:border-mint-500 focus:outline-none"
            autoComplete="off"
          />
          <button type="submit" className="btn-call shrink-0 !px-4">
            검색
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <select
            aria-label="시·도 선택"
            value={sido}
            onChange={(e) => {
              setSido(e.target.value);
              setExpanded(false);
            }}
            className="h-10 rounded-xl border border-ink-300 bg-white px-2.5 text-[13.5px] font-semibold text-ink-700"
          >
            <option value="all">전국</option>
            {regions.map((r) => (
              <option key={r.slug} value={r.name}>
                {r.name} ({r.count.toLocaleString("ko-KR")})
              </option>
            ))}
          </select>

          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => {
                setType(f.key);
                setExpanded(false);
              }}
              aria-pressed={type === f.key}
              className={`chip h-10 border px-3 ${
                type === f.key ? "border-deep-900 bg-deep-900 text-white" : "border-ink-300 bg-white text-ink-700"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setPetOnly((v) => !v);
              setExpanded(false);
            }}
            aria-pressed={petOnly}
            className={`chip h-9 border px-3 ${
              petOnly ? "border-mint-600 bg-mint-600 text-white" : "border-ink-300 bg-white text-ink-700"
            }`}
          >
            반려동물 동반
          </button>
          <button
            type="button"
            onClick={() => {
              setElectricOnly((v) => !v);
              setExpanded(false);
            }}
            aria-pressed={electricOnly}
            className={`chip h-9 border px-3 ${
              electricOnly ? "border-volt-600 bg-volt-600 text-white" : "border-ink-300 bg-white text-ink-700"
            }`}
          >
            전기 사용
          </button>
        </div>
      </form>

      <div aria-live="polite" className="mt-3">
        {loading && <p className="text-[13px] text-ink-500">캠핑장 목록을 불러오는 중…</p>}
        {!loading && idle && (
          <p className="text-[13px] leading-relaxed text-ink-500">
            지역 이름(예: 가평)이나 캠핑장 이름, 유형(글램핑·카라반)을 입력하면 전국 캠핑장을 찾아 줍니다.
          </p>
        )}
        {!loading && !idle && results.length === 0 && (
          <p className="text-[13px] text-ink-500">
            조건에 맞는 캠핑장이 없습니다. 아래 지역별 페이지에서 시·군·구를 골라 보세요.
          </p>
        )}
        {shown.length > 0 && (
          <ul className="divide-y divide-ink-100 overflow-hidden rounded-xl border border-ink-100">
            {shown.map((row, i) => {
              const [name, sidoName, sigungu, glam, cara, auto, general, pet, electric, slug, detail, sidoSlug, sigunguSlug] = row;
              const href = detail ? `/camp/${slug}` : `/region/${sidoSlug}/${sigunguSlug}`;
              const types = [
                glam ? `글램핑 ${glam}` : "",
                cara ? `카라반 ${cara}` : "",
                auto ? `오토 ${auto}` : "",
              ]
                .filter(Boolean)
                .join(" · ");
              return (
                <li key={`${slug}-${i}`}>
                  <Link href={href} className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-mint-50">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14.5px] font-bold text-deep-900">{name}</p>
                      <p className="truncate text-[12px] text-ink-500">
                        {sidoName} {sigungu}
                        {types ? ` · ${types}` : general ? ` · 텐트 ${general}` : ""}
                        {pet > 0 ? " · 반려동물" : ""}
                        {electric ? " · 전기" : ""}
                      </p>
                    </div>
                    <span className="shrink-0 text-[12px] text-ink-500">{detail ? "상세 →" : "지역 →"}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
        {results.length > MAX && !expanded && (
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="mt-2 w-full rounded-xl border border-ink-100 bg-white py-2.5 text-[13px] font-semibold text-deep-900"
          >
            결과 {results.length >= 300 ? "300+" : results.length}곳 더 보기
          </button>
        )}
      </div>
    </section>
  );
}
