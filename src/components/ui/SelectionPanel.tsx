"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useSimStore } from "@/store/simStore";

export function SelectionPanel() {
  const selection = useSimStore((s) => s.selection);
  const network = useSimStore((s) => s.network);
  const vehicles = useSimStore((s) => s.vehicles);

  let title = "";
  let rows: Array<{ k: string; v: string }> = [];

  if (selection.type === "vehicle" && selection.id) {
    const v = vehicles.find((x) => x.id === selection.id);
    if (v) {
      title = `${v.type.toUpperCase()}  ·  ${v.id}`;
      rows = [
        { k: "Speed", v: `${v.speed.toFixed(1)} m/s` },
        { k: "Target", v: `${v.targetSpeed.toFixed(1)} m/s` },
        { k: "Lane", v: String(v.lane + 1) },
        { k: "Origin", v: v.origin },
        { k: "Destination", v: v.destination },
        { k: "ETA", v: `${v.eta.toFixed(0)} s` },
        { k: "Waiting", v: `${v.waitingTime.toFixed(1)} s` },
        { k: "Fuel", v: `${v.fuel.toFixed(0)}%` },
        { k: "Route", v: `${v.pathIndex + 1}/${v.path.length}` },
        { k: "Indicator", v: v.indicator },
      ];
    }
  } else if (selection.type === "signal" && selection.id) {
    const s = network.signals[selection.id];
    if (s) {
      title = `SIGNAL  ·  ${s.id}`;
      rows = [
        { k: "Phase", v: s.phase.toUpperCase() },
        { k: "Countdown", v: `${s.countdown.toFixed(1)} s` },
        { k: "Queue", v: String(s.queueLength) },
        { k: "Green Cycle", v: `${s.cycleGreen} s` },
        { k: "Optimized", v: s.optimized ? "Yes" : "No" },
        {
          k: "Suggestion",
          v: s.queueLength > 4 ? "Extend green + Green Wave" : "Maintain adaptive timing",
        },
      ];
    }
  } else if (selection.type === "building" && selection.id) {
    const b = network.buildings.find((x) => x.id === selection.id);
    if (b) {
      title = b.name;
      rows = [
        { k: "Type", v: b.kind },
        { k: "Floors", v: String(b.floors) },
        { k: "Height", v: `${b.size.y.toFixed(0)} m` },
        { k: "ID", v: b.id },
      ];
    }
  }

  return (
    <AnimatePresence>
      {rows.length > 0 && (
        <motion.aside
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 24 }}
          className="pointer-events-auto absolute right-4 top-20 z-20 w-[280px] rounded-2xl border border-white/10 bg-slate-950/55 p-4 backdrop-blur-xl shadow-[0_0_40px_rgba(34,197,94,0.1)]"
        >
          <h2 className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-emerald-300/90">{title}</h2>
          <div className="space-y-2">
            {rows.map((r) => (
              <div key={r.k} className="flex items-start justify-between gap-3 border-b border-white/5 pb-1.5 last:border-0">
                <span className="text-[10px] uppercase tracking-wider text-slate-500">{r.k}</span>
                <span className="text-right text-xs text-slate-200">{r.v}</span>
              </div>
            ))}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
