"use client";

import React from "react";
import { Eye, Gauge, Layers, Ruler, Thermometer } from "lucide-react";
import { Metric } from "./Metric";
import { Reading } from "../types/dashboard";

export function SensorsTab({ r }: { r: Reading }) {
  return (
    <div className="mt-2 space-y-5 sm:mt-4 sm:space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        <Metric
          title="Water Temperature"
          value={Number(r.temperature_c).toFixed(1)}
          unit="°C"
          subValue={Number(r.temperature_c) > 30 ? "High (>30°C)" : "Optimal (26–28.5°C)"}
          icon={Thermometer}
          statusOk={Number(r.temperature_c) <= 30}
          note="Turns on oxygen aerator automatically if water exceeds 30.0°C"
        />
        <Metric
          title="pH Level"
          value={Number(r.ph).toFixed(2)}
          unit="pH"
          subValue="Optimal: 6.8 – 7.8"
          icon={Gauge}
          statusOk={Number(r.ph) >= 6.5 && Number(r.ph) <= 8.5}
          note="Monitors water acidity and alkalinity balance"
        />
        <Metric
          title="Total Dissolved Solids (TDS)"
          value={Number(r.tds_ppm ?? 245).toFixed(0)}
          unit="ppm"
          subValue="Optimal: 150 – 350 ppm"
          icon={Layers}
          tone="emerald"
          statusOk={Number(r.tds_ppm ?? 245) < 600}
          note="Measures dissolved minerals, salts, and organic waste"
        />
        <Metric
          title="Water Clarity (Turbidity)"
          value={Number(r.turbidity_ntu).toFixed(1)}
          unit="NTU"
          subValue={Number(r.turbidity_ntu) <= 25 ? "Clear Water" : "Cloudy"}
          icon={Eye}
          tone="amber"
          statusOk={Number(r.turbidity_voltage ?? 4.12) >= 2.8}
          note="Measures water clarity and suspended particles"
        />
        <Metric
          title="Tank Water Level"
          value={Number(r.water_level_cm ?? 32.0).toFixed(1)}
          unit="cm"
          subValue={`${Number(r.water_level_pct ?? 91.4).toFixed(0)}% Full`}
          icon={Ruler}
          tone="blue"
          statusOk={Number(r.water_level_pct ?? 91.4) >= 70}
          note="Monitors water depth during drain and refill cycles"
        />
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-soft sm:p-5 md:p-6">
        <h2 className="text-sm font-semibold text-slate-800 sm:text-base">Water Quality Parameters &amp; Safety Thresholds</h2>
        <p className="mt-1 text-xs text-slate-400">
          Live sensor readings update every 1 second · Summarized and saved to MySQL every 30 minutes
        </p>
        <div className="mt-4 -mx-1 overflow-x-auto px-1">
          <table className="w-full min-w-[540px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400">
                <th className="pb-2.5 font-semibold">Parameter</th>
                <th className="pb-2.5 font-semibold">Optimal Range</th>
                <th className="pb-2.5 font-semibold">Warning Range</th>
                <th className="pb-2.5 font-semibold">Automated System Response</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="py-3 font-semibold">Water Temperature</td>
                <td className="py-3">26.0 – 28.5 °C</td>
                <td className="py-3">&lt; 24.0 or &gt; 29.5 °C</td>
                <td className="py-3">Turns ON Oxygen Aerator when temperature exceeds 30.0 °C</td>
              </tr>
              <tr>
                <td className="py-3 font-semibold">pH Level</td>
                <td className="py-3">6.80 – 7.80 pH</td>
                <td className="py-3">&lt; 6.50 or &gt; 8.20 pH</td>
                <td className="py-3">Logs water acidity / alkalinity warning alert</td>
              </tr>
              <tr>
                <td className="py-3 font-semibold">Total Dissolved Solids (TDS)</td>
                <td className="py-3">150 – 350 ppm</td>
                <td className="py-3">500 – 750 ppm</td>
                <td className="py-3">Recommends partial water change when &gt; 750 ppm</td>
              </tr>
              <tr>
                <td className="py-3 font-semibold">Water Clarity (Turbidity)</td>
                <td className="py-3">5.0 – 20.0 NTU</td>
                <td className="py-3">25.0 – 50.0 NTU</td>
                <td className="py-3">Triggers partial water refresh when water becomes murky</td>
              </tr>
              <tr>
                <td className="py-3 font-semibold">Tank Water Depth (23 L)</td>
                <td className="py-3">16.0 – 20.0 cm</td>
                <td className="py-3">&lt; 14.0 cm</td>
                <td className="py-3">Stops drain pump at 16.0 cm and stops refill pump at 20.0 cm</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
