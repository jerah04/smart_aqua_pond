"use client";

import React from "react";

export function Metric({
  title,
  pinBadge,
  value,
  unit,
  subValue,
  icon: Icon,
  note,
  statusOk = true,
  tone = "teal"
}: {
  title: string;
  pinBadge?: string;
  value: string;
  unit: string;
  subValue?: string;
  icon: any;
  note: string;
  statusOk?: boolean;
  tone?: "teal" | "blue" | "amber" | "emerald";
}) {
  const toneClass =
    tone === "blue"
      ? "bg-blue-50 text-blue-600"
      : tone === "amber"
      ? "bg-amber-50 text-amber-600"
      : tone === "emerald"
      ? "bg-emerald-50 text-emerald-600"
      : "bg-ocean-100 text-ocean-600";

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-3.5 shadow-soft sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <span className="block truncate text-xs font-semibold text-slate-600 sm:text-sm sm:text-slate-700">{title}</span>
          {pinBadge && <div className="mt-0.5 text-[11px] font-medium text-slate-400">{pinBadge}</div>}
        </div>
        <span className={`shrink-0 rounded-xl p-2 sm:p-2.5 ${toneClass}`}>
          <Icon size={16} className="sm:h-[18px] sm:w-[18px]" />
        </span>
      </div>
      <div className="mt-3 flex flex-wrap items-baseline gap-1 sm:mt-4 sm:gap-1.5">
        <span className="text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">{value}</span>
        <span className="text-xs font-medium text-slate-500 sm:text-sm">{unit}</span>
        {subValue && (
          <span
            className={`ml-auto rounded-lg px-2 py-0.5 text-[10px] font-semibold sm:px-2.5 sm:text-xs ${
              statusOk ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
            }`}
          >
            {subValue}
          </span>
        )}
      </div>
      <div className="mt-2.5 hidden items-center gap-2 text-xs text-slate-400 sm:flex">
        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusOk ? "bg-emerald-500" : "bg-amber-500"}`} />
        <span className="truncate">{note}</span>
      </div>
    </div>
  );
}
