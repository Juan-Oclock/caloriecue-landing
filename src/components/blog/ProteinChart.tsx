"use client";

import { useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import {
  chartFilename,
  chartSlug,
  groups,
  ranked,
  serving,
  sizes,
  source,
  type Food,
} from "@/lib/protein-chart/data";

export function ProteinChartDownloads() {
  return (
    <div className="my-6 grid gap-3 sm:grid-cols-2">
      {sizes.map((size) => {
        const file = chartFilename(size);
        return (
          <a
            key={size}
            href={`/downloads/${file}`}
            download={file}
            onClick={() =>
              trackEvent("protein_chart_download", { content_slug: chartSlug, file_name: file })
            }
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#215344] px-4 py-3 text-sm font-bold !text-white !no-underline hover:bg-[#183C32]"
          >
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M10 2v11m-4-4 4 4 4-4M3 13v4h14v-4" />
            </svg>
            Download {size === "LETTER" ? "US Letter" : size} PDF
          </a>
        );
      })}
    </div>
  );
}

const field =
  "mt-1.5 h-11 w-full min-w-0 rounded-xl border border-border-strong bg-white px-3 text-base font-normal text-foreground focus:outline-primary-dark";
const columns = [
  ["name", "Food"],
  ["protein", "Protein"],
  ["kcal", "kcal"],
  ["fat", "Fat"],
] as const;
type Column = (typeof columns)[number][0];
const alphabetic = [...ranked].sort((a, b) => a.name.localeCompare(b.name, "en"));
const chicken = ranked.find((f) => f.fdcId === 171477)!;

export default function ProteinChart() {
  const [food, setFood] = useState(chicken);
  const [weight, setWeight] = useState("120");
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("");
  const [sort, setSort] = useState<Column>("protein");
  const [ascending, setAscending] = useState(false);
  const amount = useRef<HTMLInputElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const grams = Number(weight);
  const result = grams >= 0.01 && grams <= 10000 ? serving(food, grams) : null;
  const terms = query.trim().toLowerCase().split(/\s+/);
  const rows = ranked
    .filter((item) => {
      if (group && group !== item.group) return false;
      const cooked = /roasted|baked|steamed|grilled|browned|boiled/i.test(item.state);
      const text = `${item.name} ${item.state} ${cooked ? "cooked" : ""}`.toLowerCase();
      return terms.every((term) => text.includes(term));
    })
    .sort((a, b) => {
      const order = sort === "name" ? a.name.localeCompare(b.name, "en") : a[sort] - b[sort];
      return ascending ? order : -order;
    });

  function choose(item: Food) {
    setFood(item);
    amount.current?.focus();
    amount.current?.select();
  }

  function resetScroll() {
    if (scroller.current) scroller.current.scrollTop = 0;
  }

  return (
    <section aria-label="Protein chart and portion calculator" className="my-6 text-sm text-foreground">
      <div className="rounded-[20px] border border-[#EADACC] bg-[#FFF8F1] p-4 sm:p-6">
        <div className="mb-4 text-xl font-extrabold">Portion calculator</div>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_9rem]">
          <label className="min-w-0 font-semibold">
            Food and preparation
            <select
              className={field}
              value={food.fdcId}
              onChange={(e) => setFood(ranked.find((item) => item.fdcId === Number(e.target.value))!)}
            >
              {alphabetic.map((item) => (
                <option key={item.fdcId} value={item.fdcId}>
                  {item.name} · {item.state}
                </option>
              ))}
            </select>
          </label>
          <label className="font-semibold">
            Portion (g)
            <input
              ref={amount}
              type="number"
              min="0.01"
              max="10000"
              step="any"
              inputMode="decimal"
              required
              value={weight}
              aria-invalid={!result}
              className={field}
              onChange={(e) => setWeight(e.target.value)}
            />
          </label>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-4 font-semibold text-primary-dark">
          <button
            type="button"
            className="min-h-11 underline underline-offset-2"
            onClick={() => setWeight("100")}
          >
            Use 100 g
          </button>
          {food.portion !== 100 && (
            <button
              type="button"
              className="min-h-11 underline underline-offset-2"
              onClick={() => setWeight(String(food.portion))}
            >
              Try {food.portion} g
            </button>
          )}
          <a
            className="py-2 !text-muted-foreground sm:ml-auto"
            target="_blank"
            rel="noopener noreferrer"
            href={source(food)}
          >
            USDA record ↗
          </a>
        </div>
        <div role="status" className="mt-1 rounded-xl bg-white p-3 sm:p-4">
          {result ? (
            <>
              <div className="mb-3 text-muted-foreground">
                {food.name} · {food.state} · {grams} g
              </div>
              <div className="grid grid-cols-3 gap-1 tabular-nums">
                {[
                  ["Protein", result.protein + " g"],
                  ["Calories", result.kcal],
                  ["Fat", result.fat + " g"],
                ].map(([title, value]) => (
                  <div key={title} className="font-medium first:text-primary-dark">
                    {title}
                    <span className="block text-base font-bold tracking-tight sm:text-2xl">{value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            "Enter a weight from 0.01 to 10,000 grams."
          )}
        </div>
      </div>

      <div className="mb-3 mt-6 grid gap-3 sm:grid-cols-2">
        <label className="font-semibold">
          Search foods
          <input
            className={field}
            type="search"
            placeholder="Try tofu or chicken"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              resetScroll();
            }}
          />
        </label>
        <label className="font-semibold">
          Food group
          <select
            className={field}
            value={group}
            onChange={(e) => {
              setGroup(e.target.value);
              resetScroll();
            }}
          >
            <option value="">All groups</option>
            {groups.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span aria-live="polite">
          {rows.length} of {ranked.length} foods · per 100 g
        </span>
        {(query || group) && (
          <button
            className="py-2 font-semibold text-primary-dark underline"
            type="button"
            onClick={() => {
              setQuery("");
              setGroup("");
              resetScroll();
            }}
          >
            Clear filters
          </button>
        )}
      </div>
      <div
        ref={scroller}
        tabIndex={0}
        role="region"
        aria-label="Scrollable food chart"
        className="max-h-[26rem] overflow-auto rounded-2xl border border-border bg-surface"
      >
        <table className="!my-0 !table !border-separate !border-spacing-0 tabular-nums">
          <caption className="sr-only">
            Nutrients per 100 grams. Choose a food to use it in the calculator.
          </caption>
          <thead>
            <tr>
              {columns.map(([key, title]) => (
                <th
                  key={key}
                  scope="col"
                  className="sticky top-0 !border-0 !bg-foreground !p-0 text-xs text-white sm:text-sm"
                  aria-sort={sort === key ? (ascending ? "ascending" : "descending") : "none"}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setAscending(key === sort ? !ascending : key === "name");
                      setSort(key);
                      resetScroll();
                    }}
                    className={`min-h-11 w-full whitespace-nowrap px-1.5 sm:px-3 ${key === "name" ? "text-left" : "text-right"}`}
                  >
                    {title}{" "}
                    <span aria-hidden="true">{key === sort ? (ascending ? "↑" : "↓") : "↕"}</span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => {
              const per = serving(item, 100);
              return (
                <tr
                  key={item.fdcId}
                  className={`border-border [&>td]:!border-0 [&>td]:!border-b [&>td]:!px-1.5 [&>td]:!py-1 [&>td]:!text-right sm:[&>td]:!px-3 ${food === item ? "bg-primary-100" : "hover:bg-primary-50"}`}
                >
                  <th
                    scope="row"
                    className="!whitespace-normal !border-0 !border-b !bg-transparent !px-2 !py-1 sm:!px-3"
                  >
                    <button
                      type="button"
                      aria-pressed={food === item}
                      className="min-h-11 w-full py-1 text-left"
                      onClick={() => choose(item)}
                    >
                      <span className="font-bold text-primary-dark underline underline-offset-2">
                        {item.name}
                      </span>
                      <span className="block text-xs font-normal text-muted-foreground">
                        {item.state}
                      </span>
                    </button>
                  </th>
                  <td className="font-bold">{per.protein} g</td>
                  <td>{per.kcal}</td>
                  <td>{per.fat} g</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!rows.length && (
          <div className="p-5">No matching foods. Try a shorter name or clear the filters.</div>
        )}
      </div>
    </section>
  );
}
