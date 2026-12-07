"use client";

import React from "react";
import { Clock, Droplets, Fish, OctagonAlert, Play, Plus, Power, RefreshCw, Sparkles, Trash2, Wind, X, Zap } from "lucide-react";
import { Device, DeviceKey, FeedingEvent } from "../types/dashboard";

const CLEAN_DEVICE_TEXT: Record<DeviceKey, { label: string; desc: string }> = {
  drain_pump: {
    label: "Water Drain Pump",
    desc: "Pumps out 10–25% of old pond water during water refresh cycles"
  },
  refill_pump: {
    label: "Clean Water Refill Pump",
    desc: "Pumps fresh water from the reservoir back into the main tank"
  },
  aerator: {
    label: "Oxygen Air Pump (Aerator)",
    desc: "Supplies dissolved oxygen to the pond when water is warm or fish gasp at the surface"
  }
};

export function ControlsTab({
  devices,
  feedingEvents,
  busy,
  feedAmount,
  setFeedAmount,
  recommendedDailyFeedG,
  autoScheduleEnabled,
  setAutoScheduleEnabled,
  scheduleTimes,
  setScheduleTimes,
  lastScheduledFeedSlot,
  toggleDevice,
  sendSystemAction,
  feedFish,
  clearFeedingHistory
}: {
  devices: Device[];
  feedingEvents?: FeedingEvent[];
  busy: string | null;
  feedAmount: string;
  setFeedAmount: (v: string) => void;
  recommendedDailyFeedG?: number;
  autoScheduleEnabled: boolean;
  setAutoScheduleEnabled: (v: boolean) => void;
  scheduleTimes: string[];
  setScheduleTimes: (v: string[]) => void;
  lastScheduledFeedSlot?: string;
  toggleDevice: (device: DeviceKey, enabled: boolean) => void;
  sendSystemAction: (action: "WATER_CHANGE" | "STOP" | "RESUME") => void;
  feedFish: () => void;
  clearFeedingHistory?: () => void;
}) {
  const gramsNum = Math.max(5, Math.min(500, Number(feedAmount) || 50));
  const spinSeconds = ((gramsNum * 24) / 1000).toFixed(1);
  const mealsPerDay = Math.max(1, scheduleTimes.length);
  const perMealRecommendedG = Math.max(5, Math.round((recommendedDailyFeedG || 30) / mealsPerDay));

  const getSlotLabel = (timeStr: string, idx: number) => {
    const hour = Number((timeStr || "08:00").split(":")[0]);
    if (!Number.isFinite(hour)) return `Feed #${idx + 1}`;
    if (hour < 11) return "Morning";
    if (hour < 14) return "Midday";
    if (hour < 18) return "Afternoon";
    if (hour < 21) return "Evening";
    return "Night";
  };

  const addScheduleSlot = () => {
    if (scheduleTimes.length >= 8) return;
    const defaults = ["08:00", "12:00", "16:00", "20:00", "06:00", "10:00", "14:00", "18:00"];
    const nextTime = defaults.find(t => !scheduleTimes.includes(t)) || "12:00";
    setScheduleTimes([...scheduleTimes, nextTime]);
  };

  const updateScheduleSlot = (idx: number, val: string) => {
    const next = [...scheduleTimes];
    next[idx] = val;
    setScheduleTimes(next);
  };

  const removeScheduleSlot = (idx: number) => {
    if (scheduleTimes.length <= 1) return;
    setScheduleTimes(scheduleTimes.filter((_, i) => i !== idx));
  };

  return (
    <div className="mt-2 grid items-start gap-4 sm:mt-4 sm:gap-6 lg:grid-cols-2">
      {/* Left Card: Pumps & Aerator Controls */}
      <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-soft sm:p-5 md:p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-800">Water Pumps & Oxygen Aerator</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Switch pond water pumps and aeration ON or OFF
            </p>
          </div>
          <span className="rounded-xl bg-ocean-100 p-2.5 text-ocean-700">
            <Zap size={19} />
          </span>
        </div>

        <div className="mt-5 space-y-3">
          {devices.map(item => {
            const on = item.is_enabled;
            const IconComponent =
              item.device_key === "aerator" ? Wind : item.device_key === "drain_pump" ? Droplets : RefreshCw;
            const cleanInfo = CLEAN_DEVICE_TEXT[item.device_key] || {
              label: item.label,
              desc: item.description
            };

            return (
              <div
                key={item.device_key}
                className="flex items-center gap-3.5 rounded-xl border border-slate-100 bg-slate-50/40 p-3.5"
              >
                <div className={`rounded-xl p-3 ${on ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-500"}`}>
                  <IconComponent size={19} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-800">{cleanInfo.label}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        on ? "bg-emerald-100 text-emerald-700" : "bg-slate-200/70 text-slate-500"
                      }`}
                    >
                      {on ? "Running" : "Off"}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-slate-500">{cleanInfo.desc}</div>
                </div>
                <button
                  disabled={busy === item.device_key}
                  onClick={() => toggleDevice(item.device_key, !on)}
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition disabled:opacity-50 ${
                    on
                      ? "bg-emerald-500 text-white shadow-sm hover:bg-emerald-600"
                      : "bg-slate-200/80 text-slate-600 hover:bg-slate-300"
                  }`}
                  aria-label={`${on ? "Turn off" : "Turn on"} ${cleanInfo.label}`}
                >
                  <Power size={17} />
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <button
            disabled={busy === "WATER_CHANGE"}
            onClick={() => sendSystemAction("WATER_CHANGE")}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-ocean-600 bg-ocean-50/60 px-3 py-2.5 text-xs font-semibold text-ocean-900 transition hover:bg-ocean-100 disabled:opacity-50"
          >
            <Play size={14} /> Start 20% Water Refresh
          </button>
          <button
            disabled={busy === "STOP"}
            onClick={() => sendSystemAction("STOP")}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
          >
            <OctagonAlert size={14} /> Emergency Stop
          </button>
        </div>
      </section>

      {/* Right Card: Automated Fish Feeder */}
      <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-soft sm:p-5 md:p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-base font-bold text-slate-800">
              <Fish size={18} className="text-ocean-600" /> Automated Fish Feeder
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Dispenses fish pellets automatically — servo rotation time scales with grams
            </p>
          </div>
          <span className="rounded-full bg-ocean-50 px-2.5 py-1 text-[11px] font-semibold text-ocean-700">
            ~{spinSeconds}s dispense
          </span>
        </div>

        {/* Quick Gram Preset Pills + Biomass Recommended Button */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-semibold text-slate-400">Quick Amount:</span>
          {["15", "25", "50", "100", "150"].map(preset => (
            <button
              key={preset}
              type="button"
              onClick={() => setFeedAmount(preset)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                feedAmount === preset
                  ? "bg-ocean-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {preset} g
            </button>
          ))}
          <button
            type="button"
            onClick={() => setFeedAmount(String(perMealRecommendedG))}
            title="3% of total fish biomass split into 2 meals/day"
            className="ml-auto inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
          >
            <Sparkles size={12} /> Recommended ({perMealRecommendedG}g)
          </button>
        </div>

        <div className="mt-3 flex gap-2">
          <div className="relative flex-1">
            <input
              value={feedAmount}
              onChange={e => setFeedAmount(e.target.value)}
              type="number"
              min="1"
              max="1000"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 pr-14 text-sm font-semibold text-slate-800 outline-none focus:border-ocean-500 focus:ring-2 focus:ring-ocean-100"
            />
            <span className="absolute right-3.5 top-2.5 text-xs font-medium text-slate-400">grams</span>
          </div>
          <button
            disabled={busy === "feeder"}
            onClick={feedFish}
            className="rounded-xl bg-ocean-900 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-ocean-800 disabled:opacity-50"
          >
            {busy === "feeder" ? "Dispensing…" : "Dispense Feed"}
          </button>
        </div>

        {/* Daily Feeding Schedule Card */}
        <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Clock size={15} className="text-ocean-600" />
              <span className="text-xs font-bold text-slate-700">
                Daily Auto-Feeding Schedule ({scheduleTimes.length})
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {scheduleTimes.length < 8 && (
                <button
                  type="button"
                  onClick={addScheduleSlot}
                  className="inline-flex items-center gap-1 rounded-full border border-ocean-200 bg-white px-2.5 py-0.5 text-[10px] font-bold text-ocean-700 transition hover:bg-ocean-50"
                >
                  <Plus size={11} /> Add Clock
                </button>
              )}
              <button
                type="button"
                onClick={() => setAutoScheduleEnabled(!autoScheduleEnabled)}
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase transition ${
                  autoScheduleEnabled
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-slate-200 text-slate-500"
                }`}
              >
                {autoScheduleEnabled ? "Schedule ON" : "Paused"}
              </button>
            </div>
          </div>
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-2.5">
            {scheduleTimes.map((timeVal, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-white px-2.5 py-1.5 text-xs"
              >
                <span className="truncate font-medium text-slate-500">{getSlotLabel(timeVal, idx)}</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="time"
                    value={timeVal}
                    onChange={e => updateScheduleSlot(idx, e.target.value)}
                    className="font-semibold text-slate-800 outline-none"
                  />
                  {scheduleTimes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeScheduleSlot(idx)}
                      aria-label={`Remove ${timeVal} schedule`}
                      className="rounded-md p-0.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-400">
            <span>
              {autoScheduleEnabled
                ? `Automatically dispenses ${gramsNum} g at ${scheduleTimes.join(", ")}`
                : "Automatic feeding timer is paused"}
            </span>
            {lastScheduledFeedSlot && (
              <span className="font-semibold text-emerald-600">Last auto-fed: {lastScheduledFeedSlot}</span>
            )}
          </div>
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Recent Feeding Logs ({(feedingEvents || []).length})
            </span>
            {clearFeedingHistory && (feedingEvents || []).length > 0 && (
              <button
                type="button"
                onClick={clearFeedingHistory}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-rose-600"
              >
                <Trash2 size={12} /> Clear
              </button>
            )}
          </div>
          <div className="mt-2.5 max-h-[210px] space-y-2 overflow-y-auto pr-1">
            {(feedingEvents || []).length > 0 ? (
              (feedingEvents || []).slice(0, 6).map(ev => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-700">
                      {Number(ev.amount_grams).toFixed(0)} g dispensed
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        ev.mode === "scheduled"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-200/70 text-slate-600"
                      }`}
                    >
                      {ev.mode === "scheduled" ? "Auto-Schedule" : "Manual"}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {ev.created_at
                      ? new Date(ev.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                      : "Completed"}
                  </span>
                </div>
              ))
            ) : (
              <div className="rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-400">
                No feeding cycles logged yet.
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
