"use client";

import { useState } from "react";

const example = ["40", "180", "4", "60"];
const labels = [
  "Label serving",
  "Calories per serving",
  "Protein per serving (g)",
  "Amount you ate",
];
const format = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });

export default function TrackerPortionCalculator() {
  const [inputs, setInputs] = useState(example);
  const [serving, calories, protein, amount] = inputs.map(Number);
  const ratio = amount / serving;
  const valid =
    inputs.every((value) => value.trim() !== "" && Number(value) >= 0) &&
    serving > 0 &&
    Number.isFinite(calories * ratio) &&
    Number.isFinite(protein * ratio);

  return (
    <section
      aria-label="Portion calculator"
      className="my-8 rounded-[20px] border border-[#EADACC] bg-[#FFF8F1] p-5 sm:p-7"
    >
      <h3 className="!mt-0 mb-2 text-xl font-extrabold text-foreground">Portion calculator</h3>
      <p className="mb-5 text-sm leading-relaxed text-[#604D41]">
        Use the same unit for both amounts. Try changing 60 to 40 to see tomorrow’s granola.
      </p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {labels.map((label, index) => (
          <label key={label} className="flex min-w-0 flex-col gap-1.5 text-sm font-semibold">
            {label}
            <input
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={inputs[index]}
              onChange={(event) => {
                const value = event.target.value;
                setInputs((prev) => prev.map((v, i) => (i === index ? value : v)));
              }}
              className="min-h-11 w-full rounded-lg border border-[#C6B5A9] bg-white px-3 py-2 text-base tabular-nums text-[#29231F] focus:outline-primary"
            />
          </label>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 border-t border-[#EADACC] pt-4">
        <output aria-live="polite" className="min-w-0 break-words text-lg font-bold text-[#215344]">
          {valid
            ? `${format.format(calories * ratio)} calories · ${format.format(protein * ratio)} g protein`
            : "Fill in all four numbers. Use a serving above zero and no negative values."}
        </output>
        <button
          type="button"
          className="min-h-11 text-sm font-semibold underline underline-offset-4"
          onClick={() => setInputs(example)}
        >
          Reset example
        </button>
      </div>
    </section>
  );
}
