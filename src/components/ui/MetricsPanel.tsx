"use client";

import { motion } from "framer-motion";
import { useSimStore } from "@/store/simStore";

function Metric({ label, value, unit, accent = "#38bdf8" }: { label: string; value: string; unit?: string; accent?: string }) {
  return (
    <div className="flex flex-col gap-0.5 min-w-0">
      <span className="text-[10px] uppercase tracking-[0.18em] text-slate-400/90">{label}</span>
      <div className="flex items-baseline gap-1">
        <motion.span
          key={value}
          initial={{ opacity: 0.4, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-lg font-medium tabular-nums text-slate-100"
          style={{ textShadow: `0 0 18px ${accent}55` }}
        >
          {value}
        </motion.span>
        {unit && <span className="text-[10px] text-slate-500">{unit}</span>}
      </div>
    </div>
  );
}

export function MetricsPanel() {
  const m = useSimStore((s) => s.metrics);
  const greenWave = useSimStore((s) => s.greenWaveActive);

  return (
    <motion.aside
      initial={{ opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-auto absolute left-4 top-20 z-20 w-[260px] rounded-2xl border border-white/10 bg-slate-950/55 p-4 backdrop-blur-xl shadow-[0_0_40px_rgba(14,165,233,0.12)]"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xs font-medium uppercase tracking-[0.22em] text-cyan-300/90">Live Twin Metrics</h2>
        <span className={`h-1.5 w-1.5 rounded-full ${greenWave ? "bg-emerald-400 animate-pulse" : "bg-cyan-400 animate-pulse"}`} />
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-3">
        <Metric label="Vehicles" value={String(m.vehicleCount)} accent="#22d3ee" />
        <Metric label="Avg Speed" value={m.averageSpeed.toFixed(1)} unit="m/s" accent="#4ade80" />
        <Metric label="Avg Delay" value={m.averageDelay.toFixed(1)} unit="s" accent="#fbbf24" />
        <Metric label="Queue" value={String(Math.round(m.queueLength))} accent="#fb7185" />
        <Metric label="Travel Time" value={m.travelTime.toFixed(0)} unit="s" />
        <Metric label="Fuel" value={m.fuelConsumption.toFixed(1)} unit="L" />
        <Metric label="CO₂" value={m.co2Emission.toFixed(0)} unit="kg" accent="#a3e635" />
        <Metric label="Opt Score" value={m.optimizationScore.toFixed(0)} unit="%" accent="#34d399" />
        <Metric label="Density" value={m.trafficDensity.toFixed(2)} />
        <Metric label="Signals" value={m.signalEfficiency.toFixed(0)} unit="%" accent="#60a5fa" />
      </div>
    </motion.aside>
  );
}
