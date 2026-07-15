"use client";

import { useEffect, useRef } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { useSimStore } from "@/store/simStore";

/** Cinematic isometric camera ~55° tilt, Apple Maps / Cities: Skylines feel */
export function CityCamera() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const controls = useRef<any>(null);
  const cameraMode = useSimStore((s) => s.cameraMode);
  const focusTarget = useSimStore((s) => s.focusTarget);
  const { camera, gl } = useThree();
  const target = useRef(new THREE.Vector3(0, 0, 0));
  const desiredPos = useRef(new THREE.Vector3(78, 92, 78));
  const autoRotate = useRef(0.04);

  useEffect(() => {
    // 55° isometric-ish: elevation from distance ratio
    if (cameraMode === "isometric") {
      desiredPos.current.set(82, 96, 82);
      target.current.set(0, 0, 0);
      autoRotate.current = 0.035;
    } else if (cameraMode === "drone") {
      desiredPos.current.set(0, 150, 0.2);
      target.current.set(0, 0, 0);
      autoRotate.current = 0.02;
    } else {
      desiredPos.current.set(48, 28, 70);
      target.current.set(0, 0, 0);
      autoRotate.current = 0;
    }
  }, [cameraMode]);

  useEffect(() => {
    if (!focusTarget) return;
    target.current.set(focusTarget.x, focusTarget.y, focusTarget.z);
    desiredPos.current.set(focusTarget.x + 26, focusTarget.y + 30, focusTarget.z + 26);
  }, [focusTarget]);

  useEffect(() => {
    const el = gl.domElement;
    const onDbl = () => {
      /* selection-driven focus */
    };
    el.addEventListener("dblclick", onDbl);
    return () => el.removeEventListener("dblclick", onDbl);
  }, [gl]);

  useFrame((_, dt) => {
    camera.position.lerp(desiredPos.current, Math.min(1, dt * 1.8));
    if (controls.current) {
      controls.current.target.lerp(target.current, Math.min(1, dt * 2));
      // gentle cinematic orbit in isometric
      if (cameraMode === "isometric" && !focusTarget) {
        const c = controls.current;
        const ox = camera.position.x - c.target.x;
        const oz = camera.position.z - c.target.z;
        const ang = Math.atan2(ox, oz) + autoRotate.current * dt;
        const rad = Math.hypot(ox, oz);
        desiredPos.current.x = c.target.x + Math.sin(ang) * rad;
        desiredPos.current.z = c.target.z + Math.cos(ang) * rad;
      }
      controls.current.update();

      // ~55° polar: Math.PI/2 - 0.96 ≈ 55° from horizontal... 
      // three.js polarAngle is from top (0 = top-down). 55° tilt from ground => ~35° from top = 0.61 rad
      // User asked ≈55° - typically meaning the familiar city-builder angle (~45-55 from horizontal)
      // polarAngle from +Y: 55° from horizontal = 35° from zenith ≈ 0.96 rad... wait:
      // From horizontal looking down 55° means elevation 55°, polar from Y axis = 90-55 = 35° = 0.61 rad
      // "Isometric tilt 55°" often means camera pitch. Use maxPolarAngle ~1.0 (57°) from zenith = looking down ~33 from horizontal... 
      // For Cities Skylines style: polar ≈ 0.95–1.05
      const isoPolar = (55 * Math.PI) / 180; // treat as polar from zenith ≈ 55°
      if (cameraMode === "drone") {
        controls.current.maxPolarAngle = Math.PI / 2.5;
        controls.current.minPolarAngle = 0.05;
        controls.current.minDistance = 45;
        controls.current.maxDistance = 230;
      } else if (cameraMode === "isometric") {
        controls.current.minPolarAngle = isoPolar - 0.15;
        controls.current.maxPolarAngle = isoPolar + 0.15;
        controls.current.minDistance = 40;
        controls.current.maxDistance = 190;
      } else {
        controls.current.minPolarAngle = 0.1;
        controls.current.maxPolarAngle = Math.PI / 2.05;
        controls.current.minDistance = 8;
        controls.current.maxDistance = 250;
      }
    }
  });

  return (
    <OrbitControls
      ref={controls}
      enableDamping
      dampingFactor={0.06}
      enablePan
      screenSpacePanning={false}
      makeDefault
      zoomSpeed={0.85}
      rotateSpeed={0.55}
    />
  );
}
