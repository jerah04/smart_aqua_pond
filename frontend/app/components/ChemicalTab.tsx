"use client";

import React from "react";
import { FlaskConical } from "lucide-react";
import { Reading } from "../types/dashboard";

export function ChemicalTab({
  r,
  ammoniaInput,
  setAmmoniaInput,
  nitriteInput,
  setNitriteInput,
  nitrateInput,
  setNitrateInput,
  busy,
  saveChemicalTest
}: {
  r: Reading;
  ammoniaInput: string;
  setAmmoniaInput: (v: string) => void;
  nitriteInput: string;
  setNitriteInput: (v: string) => void;
  nitrateInput: string;
  setNitrateInput: (v: string) => void;
  busy: string | null;
  saveChemicalTest: () => void;
}) {
  return (
    <section className="mt-8 rounded-2xl border border-slate-100 bg-white p-5 shadow-soft md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="rounded-xl bg-amber-50 p-2.5 text-amber-600">
            <FlaskConical size={19} />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-slate-800">
                Nitrogen Cycle Parameters (Ammonia, Nitrite, Nitrate)
              </h3>
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                Manual Testing Kits
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Record physical chemical water-testing kit measurements into MySQL.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {[
          { label: "Ammonia (NH₃)", val: r.ammonia_mg_l },
          { label: "Nitrite (NO₂⁻)", val: r.nitrite_mg_l },
          { label: "Nitrate (NO₃⁻)", val: r.nitrate_mg_l }
        ].map(item => (
          <div key={item.label} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
            <span className="text-xs font-medium text-slate-600">{item.label}</span>
            {item.val !== null && item.val !== undefined ? (
              <span className="text-sm font-bold text-slate-800">{Number(item.val).toFixed(2)} mg/L</span>
            ) : (
              <span className="rounded-md bg-amber-100/70 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                Pending Kit
              </span>
            )}
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-4">
        <input
          type="number"
          step="0.01"
          placeholder="Ammonia (mg/L)"
          value={ammoniaInput}
          onChange={e => setAmmoniaInput(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-ocean-500"
        />
        <input
          type="number"
          step="0.01"
          placeholder="Nitrite (mg/L)"
          value={nitriteInput}
          onChange={e => setNitriteInput(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-ocean-500"
        />
        <input
          type="number"
          step="0.01"
          placeholder="Nitrate (mg/L)"
          value={nitrateInput}
          onChange={e => setNitrateInput(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-ocean-500"
        />
        <button
          disabled={busy === "chemical"}
          onClick={saveChemicalTest}
          className="rounded-xl bg-ocean-900 px-4 py-2 text-xs font-semibold text-white hover:bg-ocean-800"
        >
          Save Kit Readings
        </button>
      </div>
    </section>
  );
}
