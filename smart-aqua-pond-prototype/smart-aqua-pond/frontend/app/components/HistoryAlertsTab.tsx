"use client";

import React from "react";
import { AlertTriangle, Clock, Download, RefreshCw, Trash2 } from "lucide-react";
import { AlertItem, FeedingEvent, Reading, SensorSummary30m } from "../types/dashboard";

export function HistoryAlertsTab({
  mounted,
  historyTypeFilter,
  setHistoryTypeFilter,
  historyTimeFilter,
  setHistoryTimeFilter,
  historyConditionFilter,
  setHistoryConditionFilter,
  historySearch,
  setHistorySearch,
  filteredSensorHistory,
  filteredAlertsHistory,
  filteredFeedingHistory,
  summaries30m = [],
  summaryProgress,
  saveSummaryNow,
  savingSummary = false,
  exportFilteredHistoryCsv,
  clearAlertsHistory,
  clearFeedingHistory,
  load
}: {
  mounted: boolean;
  historyTypeFilter: "ALL" | "SENSORS" | "ALERTS" | "FEEDING";
  setHistoryTypeFilter: (v: "ALL" | "SENSORS" | "ALERTS" | "FEEDING") => void;
  historyTimeFilter: "ALL" | "1H" | "6H" | "24H" | "7D";
  setHistoryTimeFilter: (v: "ALL" | "1H" | "6H" | "24H" | "7D") => void;
  historyConditionFilter: "ALL" | "NORMAL" | "ANOMALY";
  setHistoryConditionFilter: (v: "ALL" | "NORMAL" | "ANOMALY") => void;
  historySearch: string;
  setHistorySearch: (v: string) => void;
  filteredSensorHistory: Array<Reading & { id?: number }>;
  filteredAlertsHistory: AlertItem[];
  filteredFeedingHistory: FeedingEvent[];
  summaries30m?: SensorSummary30m[];
  summaryProgress?: {
    sampleCount: number;
    intervalMinutes: number;
    remainingMinutes: number;
    windowStartedAt: string;
  };
  saveSummaryNow?: () => void;
  savingSummary?: boolean;
  exportFilteredHistoryCsv: () => void;
  clearAlertsHistory?: () => void;
  clearFeedingHistory?: () => void;
  load: () => void;
}) {
  return (
    <div className="mt-2 space-y-5 sm:mt-4 sm:space-y-6">
      {/* Clean Single-Row Filter Bar */}
      <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-soft sm:p-5 md:p-6">
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:items-center">
            {(
              [
                { id: "ALL", label: "All Logs" },
                { id: "SENSORS", label: `Readings (${filteredSensorHistory.length})` },
                { id: "ALERTS", label: `Alerts (${filteredAlertsHistory.length})` },
                { id: "FEEDING", label: `Feeding (${filteredFeedingHistory.length})` }
              ] as const
            ).map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setHistoryTypeFilter(tab.id)}
                className={`rounded-xl px-3 py-2 text-center text-xs font-semibold transition ${
                  historyTypeFilter === tab.id
                    ? "bg-ocean-900 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={exportFilteredHistoryCsv}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-ocean-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-ocean-800 sm:flex-initial"
            >
              <Download size={13} /> Export CSV
            </button>
            <button
              type="button"
              onClick={load}
              className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 sm:flex-initial"
            >
              <RefreshCw size={13} /> Refresh
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
          <select
            value={historyTimeFilter}
            onChange={e => setHistoryTimeFilter(e.target.value as any)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-ocean-500 sm:w-auto"
          >
            <option value="ALL">Time: All Time</option>
            <option value="1H">Time: Last 1 Hour</option>
            <option value="6H">Time: Last 6 Hours</option>
            <option value="24H">Time: Last 24 Hours</option>
            <option value="7D">Time: Last 7 Days</option>
          </select>

          <select
            value={historyConditionFilter}
            onChange={e => setHistoryConditionFilter(e.target.value as any)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-ocean-500 sm:w-auto"
          >
            <option value="ALL">Status: All Readings</option>
            <option value="NORMAL">Status: Normal Only</option>
            <option value="ANOMALY">Status: Warnings Only</option>
          </select>

          <input
            type="text"
            placeholder="Search readings or alerts..."
            value={historySearch}
            onChange={e => setHistorySearch(e.target.value)}
            className="w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs outline-none focus:border-ocean-500 sm:flex-1"
          />
        </div>
      </section>

      {/* 30-Minute Summarized Sensor Reports (Saved Automatically to MySQL every 30 min) */}
      {(historyTypeFilter === "ALL" || historyTypeFilter === "SENSORS") && (
        <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-soft sm:p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
            <div className="flex items-center gap-2.5">
              <span className="rounded-xl bg-ocean-50 p-2 text-ocean-700">
                <Clock size={17} />
              </span>
              <div>
                <h3 className="text-base font-bold text-slate-800">
                  30-Minute Water Quality Summaries ({summaries30m.length})
                </h3>
                <p className="text-xs text-slate-400">
                  Live sensors stream every 1 second · Summarized &amp; saved to MySQL every 30 minutes
                  {summaryProgress
                    ? ` (${summaryProgress.sampleCount} samples collected · next save in ~${summaryProgress.remainingMinutes} min)`
                    : ""}
                </p>
              </div>
            </div>
            {saveSummaryNow && (
              <button
                type="button"
                disabled={savingSummary}
                onClick={saveSummaryNow}
                className="rounded-xl border border-ocean-200 bg-ocean-50 px-3.5 py-2 text-xs font-semibold text-ocean-900 hover:bg-ocean-100 disabled:opacity-50"
              >
                {savingSummary ? "Saving…" : "Save Summary Now"}
              </button>
            )}
          </div>

          <div className="mt-3 max-h-[280px] space-y-2.5 overflow-y-auto pr-1">
            {summaries30m.length > 0 ? (
              summaries30m.map(sum => (
                <div
                  key={sum.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span suppressHydrationWarning className="font-semibold text-slate-700">
                      {mounted
                        ? `${new Date(sum.window_start).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} – ${new Date(sum.window_end).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} (${new Date(sum.window_end).toLocaleDateString()})`
                        : "30-Min Window"}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                        {sum.sample_count} samples
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          sum.overall_status === "CRITICAL"
                            ? "bg-rose-50 text-rose-700"
                            : sum.overall_status === "WARNING"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {sum.overall_status}
                      </span>
                    </div>
                  </div>
                  <p className="mt-1.5 leading-5 text-slate-600">{sum.summary_text}</p>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 py-6 text-center text-xs text-slate-400">
                No 30-minute summaries saved yet. Summaries auto-save every 30 minutes, or click <strong>Save Summary Now</strong> above.
              </div>
            )}
          </div>
        </section>
      )}

      {/* Clean Water Quality Sensor Readings History (Mobile Cards + Desktop Table) */}
      {(historyTypeFilter === "ALL" || historyTypeFilter === "SENSORS") && (
        <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-soft sm:p-5 md:p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-800 sm:text-base">Water Quality Readings History</h3>
              <p className="text-xs text-slate-400">
                Showing {Math.min(40, filteredSensorHistory.length)} of {filteredSensorHistory.length} recorded snapshots
              </p>
            </div>
          </div>

          {/* Mobile Compact Card List (<640px) */}
          <div className="mt-3 max-h-[420px] space-y-2.5 overflow-y-auto sm:hidden">
            {filteredSensorHistory.length > 0 ? (
              filteredSensorHistory.slice(0, 40).map((row, idx) => {
                const tempOk = Number(row.temperature_c) <= 30;
                const phOk = Number(row.ph) >= 6.5 && Number(row.ph) <= 8.5;
                const isNormal = (row.system_state || "NORMAL") === "NORMAL" && tempOk && phOk;

                return (
                  <div key={row.id || idx} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span suppressHydrationWarning className="truncate font-medium text-slate-500">
                        {mounted && row.recorded_at ? new Date(row.recorded_at).toLocaleString() : "—"}
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          isNormal ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {isNormal ? "Normal" : row.system_state || "Check"}
                      </span>
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-1.5 text-center">
                      <div className="rounded-lg bg-white px-2 py-1.5">
                        <div className="text-[10px] text-slate-400">Temp</div>
                        <div className="font-bold text-slate-800">{Number(row.temperature_c).toFixed(1)}°C</div>
                      </div>
                      <div className="rounded-lg bg-white px-2 py-1.5">
                        <div className="text-[10px] text-slate-400">pH</div>
                        <div className="font-bold text-slate-800">{Number(row.ph).toFixed(2)}</div>
                      </div>
                      <div className="rounded-lg bg-white px-2 py-1.5">
                        <div className="text-[10px] text-slate-400">TDS</div>
                        <div className="font-bold text-slate-800">{Number(row.tds_ppm ?? 0).toFixed(0)} ppm</div>
                      </div>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                      <span>Clarity: <strong className="text-slate-700">{Number(row.turbidity_ntu).toFixed(1)} NTU</strong></span>
                      <span>Depth: <strong className="text-slate-700">{Number(row.water_level_cm ?? 30).toFixed(1)} cm ({Number(row.water_level_pct ?? 85).toFixed(0)}%)</strong></span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-8 text-center text-xs text-slate-400">
                No sensor readings match your current filter.
              </div>
            )}
          </div>

          {/* Desktop / Tablet Clean Table (>=640px) */}
          <div className="mt-3 hidden max-h-[380px] overflow-x-auto overflow-y-auto sm:block">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="sticky top-0 bg-white">
                <tr className="border-b border-slate-100 text-slate-400">
                  <th className="py-2.5 pr-3 font-semibold">Date & Time</th>
                  <th className="py-2.5 pr-3 font-semibold">Temperature</th>
                  <th className="py-2.5 pr-3 font-semibold">pH Level</th>
                  <th className="py-2.5 pr-3 font-semibold">Dissolved Solids</th>
                  <th className="py-2.5 pr-3 font-semibold">Water Clarity</th>
                  <th className="py-2.5 pr-3 font-semibold">Water Depth</th>
                  <th className="py-2.5 text-right font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredSensorHistory.length > 0 ? (
                  filteredSensorHistory.slice(0, 40).map((row, idx) => {
                    const tempOk = Number(row.temperature_c) <= 30;
                    const phOk = Number(row.ph) >= 6.5 && Number(row.ph) <= 8.5;
                    const isNormal = (row.system_state || "NORMAL") === "NORMAL" && tempOk && phOk;

                    return (
                      <tr key={row.id || idx} className="hover:bg-slate-50/70">
                        <td suppressHydrationWarning className="py-3 pr-3 font-medium text-slate-500">
                          {mounted && row.recorded_at ? new Date(row.recorded_at).toLocaleString() : "—"}
                        </td>
                        <td className="py-3 pr-3 font-semibold text-slate-800">
                          {Number(row.temperature_c).toFixed(1)} °C
                        </td>
                        <td className="py-3 pr-3 font-semibold text-slate-800">
                          {Number(row.ph).toFixed(2)} pH
                        </td>
                        <td className="py-3 pr-3">
                          {Number(row.tds_ppm ?? 0).toFixed(0)} ppm
                        </td>
                        <td className="py-3 pr-3">
                          {Number(row.turbidity_ntu).toFixed(1)} NTU
                        </td>
                        <td className="py-3 pr-3">
                          {Number(row.water_level_cm ?? 30).toFixed(1)} cm ({Number(row.water_level_pct ?? 85).toFixed(0)}%)
                        </td>
                        <td className="py-3 text-right">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                              isNormal
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {isNormal ? "Normal" : row.system_state || "Check"}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      No sensor readings match your current filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Filtered System & Vision Alerts */}
      {(historyTypeFilter === "ALL" || historyTypeFilter === "ALERTS") && (
        <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-soft sm:p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-800 sm:text-base">
              System &amp; Fish Behavior Alerts ({filteredAlertsHistory.length})
            </h3>
            {clearAlertsHistory && filteredAlertsHistory.length > 0 && (
              <button
                type="button"
                onClick={clearAlertsHistory}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 size={13} /> Clear Alerts
              </button>
            )}
          </div>
          <div className="mt-3 divide-y divide-slate-100">
            {filteredAlertsHistory.length ? (
              filteredAlertsHistory.map(alert => (
                <div key={alert.id} className="flex items-start gap-3 py-3.5">
                  <div
                    className={`mt-0.5 shrink-0 rounded-xl p-2 ${
                      alert.severity === "critical"
                        ? "bg-rose-50 text-rose-600"
                        : alert.severity === "info"
                        ? "bg-blue-50 text-blue-600"
                        : "bg-amber-50 text-amber-600"
                    }`}
                  >
                    <AlertTriangle size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-slate-700 sm:text-sm">{alert.category}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            alert.severity === "critical"
                              ? "bg-rose-50 text-rose-600"
                              : alert.severity === "info"
                              ? "bg-blue-50 text-blue-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {alert.severity}
                        </span>
                      </div>
                      <span suppressHydrationWarning className="text-[11px] text-slate-400">
                        {mounted ? new Date(alert.created_at).toLocaleString() : ""}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-5 text-slate-500">{alert.message}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-6 text-center text-xs text-slate-400">
                No alerts match the selected filter.
              </div>
            )}
          </div>
        </section>
      )}

      {/* Filtered Feeding History */}
      {(historyTypeFilter === "ALL" || historyTypeFilter === "FEEDING") && (
        <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-soft sm:p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-800 sm:text-base">
              Fish Feeding History ({filteredFeedingHistory.length})
            </h3>
            {clearFeedingHistory && filteredFeedingHistory.length > 0 && (
              <button
                type="button"
                onClick={clearFeedingHistory}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 size={13} /> Clear Feeding Logs
              </button>
            )}
          </div>
          <div className="mt-3 max-h-[240px] space-y-2 overflow-y-auto">
            {filteredFeedingHistory.length > 0 ? (
              filteredFeedingHistory.map(ev => (
                <div
                  key={ev.id}
                  className="flex flex-col gap-1 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3"
                >
                  <span className="font-semibold text-slate-700">
                    Dispensed {Number(ev.amount_grams).toFixed(0)} g of fish feed
                  </span>
                  <span suppressHydrationWarning className="text-[11px] text-slate-400">
                    {mounted && ev.created_at ? new Date(ev.created_at).toLocaleString() : ""}
                  </span>
                </div>
              ))
            ) : (
              <div className="py-6 text-center text-xs text-slate-400">
                No feeding events match the selected filter.
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
