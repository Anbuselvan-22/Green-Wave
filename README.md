# QGreenWave AI

Hybrid AI + Quantum Traffic Flow Optimization — Smart City Digital Twin.

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Controls

| Action | What it does |
|--------|----------------|
| Play / Pause | Simulation clock |
| Speed 0.5×–4× | Time dilation |
| Spawn | Add ~50 vehicles |
| Rush Hour | Flood network + faster sim |
| Emergency | Ambulance + priority corridor |
| Optimize | QUBO → QAOA → Green Wave |
| Weather | Sunny / cloudy / rain / fog / night |
| Camera | Isometric / drone / free |
| Heatmap / AI Ghosts / Quantum | Layer toggles |

Click vehicles, signals, or buildings for inspector details.

## Architecture

```
src/
  app/                 Next.js entry
  components/
    city/              Roads, buildings, vehicles, lights
    scene/             Canvas, camera, FX, quantum viz
    ui/                HUD overlays
  lib/
    city/              Procedural network + pathfinding
    simulation/        Vehicles, signals, quantum, metrics
    types.ts
  store/               Zustand simulation store
```

## Stack

Next.js · React · TypeScript · React Three Fiber · drei · postprocessing · Zustand · Framer Motion · Graphology · Tailwind CSS · Leva (available) · GSAP (available)
