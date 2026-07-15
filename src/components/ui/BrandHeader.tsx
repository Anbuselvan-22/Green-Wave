"use client";

import { motion } from "framer-motion";
import { useSimStore } from "@/store/simStore";

export function BrandHeader() {
  const greenWave = useSimStore((s) => s.greenWaveActive);
  const emergency = useSimStore((s) => s.emergencyCorridor.length > 0);
  const playing = useSimStore((s) => s.playing);

  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none absolute left-0 right-0 top-0 z-30 flex items-start justify-between px-5 pt-4"
    >
      <div>
        <div className="flex items-center gap-3">
          <div className="relative h-9 w-9">
            <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-cyan-400/30 to-emerald-400/20 blur-sm" />
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-300/30 bg-slate-950/70">
              <div className="h-3 w-3 rotate-45 border border-emerald-300/80 shadow-[0_0_12px_#34d399]" />
            </div>
          </div>
          <div>
            <h1 className="bg-gradient-to-r from-cyan-200 via-white to-emerald-300 bg-clip-text text-xl font-semibold tracking-tight text-transparent sm:text-2xl">
              QGreenWave AI
            </h1>
            <p className="text-[10px] uppercase tracking-[0.28em] text-slate-400">
              Hybrid AI + Quantum Traffic Flow Optimization
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-end gap-2">
        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-slate-950/50 px-3 py-1 backdrop-blur-md">
          <span className={`h-1.5 w-1.5 rounded-full ${playing ? "bg-emerald-400 animate-pulse" : "bg-amber-400"}`} />
          <span className="text-[10px] uppercase tracking-[0.2em] text-slate-300">
            {playing ? "Live Twin" : "Paused"}
          </span>
        </div>
        <div className="flex gap-2">
          {greenWave && (
            <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 text-[10px] uppercase tracking-wider text-emerald-300">
              Green Wave Active
            </span>
          )}
          {emergency && (
            <span className="rounded-full border border-sky-400/30 bg-sky-400/10 px-2.5 py-0.5 text-[10px] uppercase tracking-wider text-sky-300 animate-pulse">
              Emergency Corridor
            </span>
          )}
        </div>
      </div>
    </motion.header>
  );
}

export function MiniMapLegend() {
  return (
    <div className="pointer-events-none absolute bottom-24 left-4 z-20 rounded-xl border border-white/10 bg-slate-950/50 px-3 py-2 backdrop-blur-md">
      <p className="mb-1.5 text-[9px] uppercase tracking-[0.2em] text-slate-500">Heatmap</p>
      <div className="flex h-1.5 w-36 overflow-hidden rounded-full">
        <div className="flex-1 bg-emerald-500" />
        <div className="flex-1 bg-lime-400" />
        <div className="flex-1 bg-yellow-400" />
        <div className="flex-1 bg-orange-500" />
        <div className="flex-1 bg-red-500" />
      </div>
      <div className="mt-1 flex justify-between text-[9px] text-slate-500">
        <span>Free</span>
        <span>Congested</span>
      </div>
    </div>
  );
}
