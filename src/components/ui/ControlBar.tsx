"use client";

import { motion } from "framer-motion";
import { useSimStore } from "@/store/simStore";
import type { WeatherMode, CameraMode } from "@/lib/types";

const btn =
  "rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] font-medium tracking-wide text-slate-200 transition hover:border-cyan-400/40 hover:bg-cyan-400/10 hover:text-cyan-100 active:scale-[0.98]";
const btnActive = "border-emerald-400/50 bg-emerald-400/15 text-emerald-200";

export function ControlBar() {
  const playing = useSimStore((s) => s.playing);
  const speed = useSimStore((s) => s.speed);
  const weather = useSimStore((s) => s.weather);
  const cameraMode = useSimStore((s) => s.cameraMode);
  const showHeatmap = useSimStore((s) => s.showHeatmap);
  const showPredictions = useSimStore((s) => s.showPredictions);
  const showQuantum = useSimStore((s) => s.showQuantum);
  const {
    setPlaying,
    setSpeed,
    setWeather,
    setCameraMode,
    reset,
    spawnMore,
    rushHour,
    triggerEmergency,
    runOptimization,
    toggleHeatmap,
    togglePredictions,
    toggleQuantum,
  } = useSimStore();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.6 }}
      className="pointer-events-auto absolute bottom-5 left-1/2 z-20 flex max-w-[95vw] -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-2.5 backdrop-blur-xl shadow-[0_8px_40px_rgba(0,0,0,0.45)]"
    >
      <button className={btn} onClick={() => setPlaying(!playing)}>
        {playing ? "Pause" : "Play"}
      </button>
      <button className={btn} onClick={reset}>
        Reset
      </button>
      <div className="mx-1 hidden h-6 w-px bg-white/10 sm:block" />
      {[0.5, 1, 2, 4].map((s) => (
        <button key={s} className={`${btn} ${speed === s ? btnActive : ""}`} onClick={() => setSpeed(s)}>
          {s}×
        </button>
      ))}
      <div className="mx-1 hidden h-6 w-px bg-white/10 sm:block" />
      <button className={btn} onClick={() => spawnMore(50)}>
        Spawn
      </button>
      <button className={btn} onClick={rushHour}>
        Rush Hour
      </button>
      <button className={`${btn} border-sky-400/30 text-sky-200`} onClick={triggerEmergency}>
        Emergency
      </button>
      <button className={`${btn} border-emerald-400/40 text-emerald-200`} onClick={runOptimization}>
        Optimize
      </button>
      <div className="mx-1 hidden h-6 w-px bg-white/10 sm:block" />
      {(["sunny", "cloudy", "rain", "fog", "night"] as WeatherMode[]).map((w) => (
        <button key={w} className={`${btn} ${weather === w ? btnActive : ""}`} onClick={() => setWeather(w)}>
          {w}
        </button>
      ))}
      <div className="mx-1 hidden h-6 w-px bg-white/10 sm:block" />
      {(["isometric", "drone", "free"] as CameraMode[]).map((m) => (
        <button key={m} className={`${btn} ${cameraMode === m ? btnActive : ""}`} onClick={() => setCameraMode(m)}>
          {m}
        </button>
      ))}
      <button className={`${btn} ${showHeatmap ? btnActive : ""}`} onClick={toggleHeatmap}>
        Heatmap
      </button>
      <button className={`${btn} ${showPredictions ? btnActive : ""}`} onClick={togglePredictions}>
        AI Ghosts
      </button>
      <button className={`${btn} ${showQuantum ? btnActive : ""}`} onClick={toggleQuantum}>
        Quantum
      </button>
    </motion.div>
  );
}
