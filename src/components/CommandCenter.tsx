"use client";

import { BrandHeader, MiniMapLegend } from "@/components/ui/BrandHeader";
import { MetricsPanel } from "@/components/ui/MetricsPanel";
import { ControlBar } from "@/components/ui/ControlBar";
import { SelectionPanel } from "@/components/ui/SelectionPanel";
import { QuantumPanel } from "@/components/ui/QuantumPanel";
import { CityScene } from "@/components/scene/CityScene";

export function CommandCenter() {
  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#07111f] text-slate-100">
      <CityScene />
      <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(2,6,23,0.22)_100%)]" />
      <BrandHeader />
      <MetricsPanel />
      <SelectionPanel />
      <QuantumPanel />
      <MiniMapLegend />
      <ControlBar />
    </main>
  );
}
