"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useSimStore } from "@/store/simStore";

const PIPELINE = ["Traffic", "QUBO", "Hamiltonian", "QAOA", "Bitstring", "Optimized"] as const;

export function QuantumPanel() {
  const quantum = useSimStore((s) => s.quantum);
  const show = useSimStore((s) => s.showQuantum);
  const greenWave = useSimStore((s) => s.greenWaveActive);

  const activeIdx =
    quantum.stage === "idle"
      ? -1
      : quantum.stage === "optimized"
        ? 5
        : PIPELINE.findIndex((p) => p.toLowerCase() === quantum.stage);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          className="pointer-events-none absolute right-4 top-[48%] z-20 w-[300px] -translate-y-1/2 rounded-2xl border border-cyan-400/20 bg-slate-950/60 p-4 backdrop-blur-xl"
        >
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-[11px] font-medium uppercase tracking-[0.22em] text-cyan-300">Quantum Pipeline</h3>
            <span className="text-[10px] text-slate-400">Hybrid AI + QAOA</span>
          </div>
          <div className="mb-3 space-y-1.5">
            {PIPELINE.map((step, i) => (
              <div key={step} className="flex items-center gap-2">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    i <= activeIdx ? "bg-emerald-400 shadow-[0_0_8px_#34d399]" : "bg-slate-600"
                  }`}
                />
                <span className={`text-xs ${i <= activeIdx ? "text-slate-100" : "text-slate-500"}`}>{step}</span>
                {i === activeIdx && quantum.stage !== "optimized" && (
                  <span className="ml-auto text-[10px] tabular-nums text-cyan-300">
                    {Math.round(quantum.progress * 100)}%
                  </span>
                )}
              </div>
            ))}
          </div>
          {quantum.bestBitstring && (
            <p className="mb-2 break-all font-mono text-[10px] leading-relaxed text-sky-300/90">
              {quantum.bestBitstring}
            </p>
          )}
          <div className="h-1.5 overflow-hidden rounded-full bg-white/5">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400"
              animate={{ width: `${Math.max(8, (activeIdx + quantum.progress) / 6 * 100)}%` }}
            />
          </div>
          {greenWave && (
            <p className="mt-2 text-[11px] text-emerald-300">Green Wave synchronized across arterial corridor.</p>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
