"use client";

import { Suspense, useEffect, useState, Component, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { Roads } from "@/components/city/Roads";
import { Buildings, Landmarks } from "@/components/city/Buildings";
import { CityLife } from "@/components/city/CityLife";
import { Vehicles, GhostVehicles } from "@/components/city/Vehicles";
import { TrafficLights } from "@/components/city/TrafficLights";
import { Pedestrians } from "@/components/city/Pedestrians";
import { CityCamera } from "@/components/scene/CityCamera";
import { EnvironmentFX, Ground, GreenWaveRipple } from "@/components/scene/EnvironmentFX";
import { QuantumVisualizer } from "@/components/scene/QuantumVisualizer";
import { useSimStore } from "@/store/simStore";

function SimulationLoop() {
  const tick = useSimStore((s) => s.tick);
  useFrame((_, dt) => tick(dt));
  return null;
}

class SceneErrorBoundary extends Component<
  { children: ReactNode },
  { error: string | null }
> {
  state = { error: null as string | null };
  static getDerivedStateFromError(err: Error) {
    return { error: err.message || "Scene failed to load" };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#07111f] p-8 text-center">
          <div>
            <p className="mb-2 text-sm text-rose-300">3D scene error</p>
            <p className="max-w-md font-mono text-xs text-slate-400">{this.state.error}</p>
            <button
              className="mt-4 rounded-lg border border-white/20 px-3 py-1.5 text-xs text-slate-200"
              onClick={() => this.setState({ error: null })}
            >
              Retry
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function CityScene() {
  const init = useSimStore((s) => s.init);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Defer heavy bootstrap so the UI paints first
    const id = requestAnimationFrame(() => {
      init(140);
      setReady(true);
    });
    return () => cancelAnimationFrame(id);
  }, [init]);

  if (!ready) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-[#b7d6f5]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-cyan-500/30 border-t-cyan-600" />
          <p className="text-xs uppercase tracking-[0.3em] text-slate-600">Booting city systems</p>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 bg-[#b7d6f5]">
      <SceneErrorBoundary>
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{ position: [82, 96, 82], fov: 38, near: 0.5, far: 500 }}
          gl={{
            antialias: true,
            powerPreference: "high-performance",
            toneMapping: 4,
            failIfMajorPerformanceCaveat: false,
          }}
          onCreated={({ gl }) => {
            gl.setClearColor("#b7d6f5");
          }}
          onPointerMissed={() => useSimStore.getState().select({ type: null, id: null })}
        >
          <Suspense fallback={null}>
            <EnvironmentFX />
            <Ground />
            <Roads />
            <Buildings />
            <Landmarks />
            <CityLife />
            <TrafficLights />
            <Vehicles />
            <GhostVehicles />
            <Pedestrians />
            <GreenWaveRipple />
            <QuantumVisualizer />
            <CityCamera />
            <SimulationLoop />
            <EffectComposer multisampling={0}>
              <Bloom intensity={0.35} luminanceThreshold={0.5} luminanceSmoothing={0.55} mipmapBlur />
              <Vignette eskil={false} offset={0.25} darkness={0.3} />
            </EffectComposer>
          </Suspense>
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
}
