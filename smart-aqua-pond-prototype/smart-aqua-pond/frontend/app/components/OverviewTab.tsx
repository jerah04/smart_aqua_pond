"use client";

import React from "react";
import { Activity, CheckCircle2, Eye, Gauge, Layers, Ruler, Thermometer } from "lucide-react";
import { Metric } from "./Metric";
import { FishStress, Reading } from "../types/dashboard";

export function OverviewTab({
  r,
  fs,
  readingsHistory,
  lastUpdated,
  setActivePage
}: {
  r: Reading;
  fs: FishStress;
  readingsHistory?: Array<Reading & { id?: number }>;
  lastUpdated: string;
  setActivePage: (page: "overview" | "sensors" | "inventory" | "vision" | "controls" | "alerts") => void;
}) {
  const recentSnapshots = ((readingsHistory && readingsHistory.length > 0 ? readingsHistory : [r]) as Reading[])
    .slice(0, 12)
    .reverse();
  return (
    <div className="mt-2 space-y-5 sm:mt-4 sm:space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p suppressHydrationWarning className="text-xs text-slate-400">
          Live readings · Updated {lastUpdated}
        </p>
        <span
          className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
            fs.stressScore < 45 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
          }`}
        >
          <CheckCircle2 size={13} />
          {fs.behavior} ({fs.stressScore}%)
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
        <Metric
          title="Water Temperature"
          value={Number(r.temperature_c).toFixed(1)}
          unit="°C"
          subValue={Number(r.temperature_c) > 30 ? "High (>30°C)" : "Optimal"}
          icon={Thermometer}
          statusOk={Number(r.temperature_c) <= 30}
          note="Recommended habitat range: 26.0°C – 28.5°C"
        />
        <Metric
          title="pH Level"
          value={Number(r.ph).toFixed(2)}
          unit="pH"
          subValue={Number(r.ph) >= 6.5 && Number(r.ph) <= 8.5 ? "Balanced" : "Check pH"}
          icon={Gauge}
          statusOk={Number(r.ph) >= 6.5 && Number(r.ph) <= 8.5}
          note="Safe acidity & alkalinity range: 6.8 – 7.8 pH"
        />
        <Metric
          title="Total Dissolved Solids (TDS)"
          value={Number(r.tds_ppm ?? 245).toFixed(0)}
          unit="ppm"
          subValue={Number(r.tds_ppm ?? 245) < 600 ? "Normal" : "High"}
          icon={Layers}
          tone="emerald"
          statusOk={Number(r.tds_ppm ?? 245) < 600}
          note="Tracks dissolved minerals & organic waste"
        />
        <Metric
          title="Water Clarity (Turbidity)"
          value={Number(r.turbidity_ntu).toFixed(1)}
          unit="NTU"
          subValue={Number(r.turbidity_ntu) <= 25 ? "Clear" : "Cloudy"}
          icon={Eye}
          tone="amber"
          statusOk={Number(r.turbidity_voltage ?? 4.12) >= 2.8}
          note="Monitors suspended particles & water cloudiness"
        />
        <Metric
          title="Tank Water Level"
          value={Number(r.water_level_cm ?? 32.0).toFixed(1)}
          unit="cm"
          subValue={`${Number(r.water_level_pct ?? 91.4).toFixed(0)}% Full`}
          icon={Ruler}
          tone="blue"
          statusOk={Number(r.water_level_pct ?? 91.4) >= 70}
          note="Tracks water depth for automated water changes"
        />

        {/* 6th Card on Overview: Fish Vision Quick Card */}
        <div className="col-span-2 flex flex-col justify-between rounded-2xl bg-gradient-to-br from-ocean-950 via-ocean-800 to-teal-600 p-4 text-white shadow-soft sm:p-5 xl:col-span-1">
          <div>
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-medium backdrop-blur">
                FISH BEHAVIOR MONITOR
              </span>
              <span className="text-xs font-bold text-teal-100">Stress: {fs.stressScore}%</span>
            </div>
            <div className="mt-3 text-lg font-bold">{fs.behavior}</div>
            <p className="mt-1 text-xs text-teal-100/80">{fs.lastAutoAction}</p>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              onClick={() => setActivePage("vision")}
              className="flex-1 rounded-xl bg-white/15 py-2 text-xs font-semibold text-white backdrop-blur hover:bg-white/25"
            >
              Open Camera →
            </button>
            <button
              onClick={() => setActivePage("controls")}
              className="flex-1 rounded-xl bg-white py-2 text-xs font-semibold text-ocean-950 hover:bg-teal-50"
            >
              Pumps & Feeder →
            </button>
          </div>
        </div>
      </div>

      {/* Live Water Quality Trend Bar Chart */}
      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="rounded-xl bg-ocean-50 p-2 text-ocean-700">
              <Activity size={18} />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-800">Water Quality Stability Trend</h3>
              <p className="text-xs text-slate-400">
                Recent snapshots of Temperature, pH Level, and Dissolved Solids ({recentSnapshots.length} readings)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActivePage("alerts")}
            className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            View Full History →
          </button>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {/* Temperature Trend */}
          <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600">Temperature (°C)</span>
              <span className="font-bold text-ocean-700">{Number(r.temperature_c).toFixed(1)} °C</span>
            </div>
            <div className="mt-3 flex h-16 items-end gap-1.5">
              {recentSnapshots.map((snap, i) => {
                const t = Number(snap.temperature_c) || 27;
                const hPct = Math.max(20, Math.min(100, Math.round(((t - 20) / 15) * 100)));
                return (
                  <div
                    key={i}
                    title={`${t.toFixed(1)} °C`}
                    style={{ height: `${hPct}%` }}
                    className={`flex-1 rounded-t transition-all ${
                      t > 30 ? "bg-rose-400" : i === recentSnapshots.length - 1 ? "bg-ocean-600" : "bg-ocean-200"
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* pH Level Trend */}
          <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600">pH Balance</span>
              <span className="font-bold text-teal-700">{Number(r.ph).toFixed(2)} pH</span>
            </div>
            <div className="mt-3 flex h-16 items-end gap-1.5">
              {recentSnapshots.map((snap, i) => {
                const p = Number(snap.ph) || 7.2;
                const hPct = Math.max(20, Math.min(100, Math.round(((p - 5.5) / 3.5) * 100)));
                return (
                  <div
                    key={i}
                    title={`${p.toFixed(2)} pH`}
                    style={{ height: `${hPct}%` }}
                    className={`flex-1 rounded-t transition-all ${
                      p < 6.5 || p > 8.5
                        ? "bg-amber-400"
                        : i === recentSnapshots.length - 1
                        ? "bg-teal-600"
                        : "bg-teal-200"
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Dissolved Solids (TDS) Trend */}
          <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600">Dissolved Solids (TDS)</span>
              <span className="font-bold text-emerald-700">{Number(r.tds_ppm ?? 245).toFixed(0)} ppm</span>
            </div>
            <div className="mt-3 flex h-16 items-end gap-1.5">
              {recentSnapshots.map((snap, i) => {
                const tds = Number(snap.tds_ppm ?? 245);
                const hPct = Math.max(20, Math.min(100, Math.round((tds / 600) * 100)));
                return (
                  <div
                    key={i}
                    title={`${tds.toFixed(0)} ppm`}
                    style={{ height: `${hPct}%` }}
                    className={`flex-1 rounded-t transition-all ${
                      tds > 600
                        ? "bg-amber-400"
                        : i === recentSnapshots.length - 1
                        ? "bg-emerald-600"
                        : "bg-emerald-200"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
