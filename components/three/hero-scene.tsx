"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial, Sphere, Torus, RoundedBox } from "@react-three/drei";
import * as THREE from "three";

/* ── Cross (medical symbol) ── */
function MedicalCross({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const ref = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.3;
      ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.1;
    }
  });

  return (
    <group ref={ref} position={position} scale={scale}>
      {/* Vertical bar */}
      <RoundedBox args={[0.3, 1.2, 0.3]} radius={0.08} smoothness={4}>
        <meshStandardMaterial color="#10B981" metalness={0.3} roughness={0.4} />
      </RoundedBox>
      {/* Horizontal bar */}
      <RoundedBox args={[1.2, 0.3, 0.3]} radius={0.08} smoothness={4}>
        <meshStandardMaterial color="#10B981" metalness={0.3} roughness={0.4} />
      </RoundedBox>
    </group>
  );
}

/* ── Pill capsule ── */
function Pill({ position, rotation }: { position: [number, number, number]; rotation?: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.5 + 2) * 0.3;
      ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.4 + 1) * 0.15;
    }
  });

  return (
    <group ref={ref} position={position} rotation={rotation || [0, 0, Math.PI / 4]}>
      {/* Top half — coral orange */}
      <mesh position={[0, 0.3, 0]}>
        <capsuleGeometry args={[0.2, 0.3, 8, 16]} />
        <meshStandardMaterial color="#F97316" metalness={0.2} roughness={0.5} />
      </mesh>
      {/* Bottom half — soft cream */}
      <mesh position={[0, -0.3, 0]}>
        <capsuleGeometry args={[0.2, 0.3, 8, 16]} />
        <meshStandardMaterial color="#FEF3C7" metalness={0.1} roughness={0.6} />
      </mesh>
    </group>
  );
}

/* ── Heart pulse shape ── */
function HeartPulse({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (ref.current) {
      const scale = 1 + Math.sin(state.clock.elapsedTime * 1.5) * 0.08;
      ref.current.scale.set(scale, scale, scale);
      ref.current.rotation.y = state.clock.elapsedTime * 0.2;
    }
  });

  const heartShape = useMemo(() => {
    const shape = new THREE.Shape();
    const x = 0, y = 0;
    shape.moveTo(x, y + 0.25);
    shape.bezierCurveTo(x, y + 0.25, x - 0.25, y, x - 0.25, y);
    shape.bezierCurveTo(x - 0.25, y - 0.15, x, y - 0.3, x, y - 0.4);
    shape.bezierCurveTo(x, y - 0.3, x + 0.25, y - 0.15, x + 0.25, y);
    shape.bezierCurveTo(x + 0.25, y, x, y + 0.25, x, y + 0.25);
    return shape;
  }, []);

  return (
    <mesh ref={ref} position={position} rotation={[0, 0, Math.PI]}>
      <extrudeGeometry args={[heartShape, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.03 }]} />
      <meshStandardMaterial color="#EF4444" metalness={0.2} roughness={0.5} />
    </mesh>
  );
}

/* ── Floating spheres (decorative — RIGHT SIDE ONLY) ── */
function FloatingSpheres() {
  const positions: [number, number, number][] = [
    [2.5, 2.5, -2],
    [4.0, -1.5, -3],
    [3.5, -2.5, -1.5],
    [1.8, 3.0, -2.5],
    [3.0, -3.0, -2],
  ];

  const colors = ["#06B6D4", "#8B5CF6", "#F59E0B", "#EC4899", "#10B981"];

  return (
    <>
      {positions.map((pos, i) => (
        <Float key={i} speed={1.5 + i * 0.3} rotationIntensity={0.3} floatIntensity={0.5 + i * 0.2}>
          <Sphere args={[0.12 + i * 0.03, 16, 16]} position={pos}>
            <meshStandardMaterial
              color={colors[i]}
              transparent
              opacity={0.7}
              metalness={0.3}
              roughness={0.4}
            />
          </Sphere>
        </Float>
      ))}
    </>
  );
}

/* ── DNA Helix ── */
function DNAHelix({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.4;
    }
  });

  const strands = useMemo(() => {
    const items = [];
    for (let i = 0; i < 12; i++) {
      const t = i / 12;
      const angle = t * Math.PI * 4;
      items.push({
        pos1: [Math.cos(angle) * 0.3, (t - 0.5) * 2, Math.sin(angle) * 0.3] as [number, number, number],
        pos2: [Math.cos(angle + Math.PI) * 0.3, (t - 0.5) * 2, Math.sin(angle + Math.PI) * 0.3] as [number, number, number],
      });
    }
    return items;
  }, []);

  return (
    <group ref={ref} position={position}>
      {strands.map((strand, i) => (
        <group key={i}>
          <Sphere args={[0.06, 8, 8]} position={strand.pos1}>
            <meshStandardMaterial color="#06B6D4" metalness={0.4} roughness={0.3} />
          </Sphere>
          <Sphere args={[0.06, 8, 8]} position={strand.pos2}>
            <meshStandardMaterial color="#8B5CF6" metalness={0.4} roughness={0.3} />
          </Sphere>
        </group>
      ))}
    </group>
  );
}

/* ── Stethoscope ring ── */
function StethoscopeRing({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.2 + 0.5;
      ref.current.rotation.y = state.clock.elapsedTime * 0.15;
    }
  });

  return (
    <Float speed={1.2} rotationIntensity={0.2} floatIntensity={0.4}>
      <Torus ref={ref} args={[0.5, 0.08, 16, 32]} position={position}>
        <meshStandardMaterial color="#0EA5E9" metalness={0.6} roughness={0.3} />
      </Torus>
    </Float>
  );
}

/* ── Organic distorted sphere ── */
function OrganicBlob({ position }: { position: [number, number, number] }) {
  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.6}>
      <Sphere args={[0.8, 64, 64]} position={position}>
        <MeshDistortMaterial
          color="#A78BFA"
          speed={2}
          distort={0.3}
          roughness={0.4}
          metalness={0.2}
          transparent
          opacity={0.5}
        />
      </Sphere>
    </Float>
  );
}

/* ── Main 3D Scene ── ALL OBJECTS PUSHED TO RIGHT HALF ── */
export function HeroScene() {
  return (
    <div className="three-canvas-container pointer-events-none">
      <Canvas
        camera={{ position: [0, 0, 6], fov: 50 }}
        gl={{ alpha: true, antialias: true }}
        style={{ background: "transparent" }}
      >
        {/* Lighting — warm and colorful */}
        <ambientLight intensity={0.7} />
        <directionalLight position={[5, 5, 5]} intensity={0.9} color="#FFFFFF" />
        <directionalLight position={[-3, 3, 2]} intensity={0.5} color="#E0F2FE" />
        <pointLight position={[3, 3, 3]} intensity={0.4} color="#06B6D4" />
        <pointLight position={[4, -2, 2]} intensity={0.3} color="#8B5CF6" />

        {/* All objects shifted to right half to avoid overlapping text */}
        <MedicalCross position={[3.5, 1.5, -1]} scale={0.5} />
        <Pill position={[2.0, 2.5, -0.5]} />
        <HeartPulse position={[4.0, -0.5, -1]} />
        <DNAHelix position={[3.8, -2.0, -1.5]} />
        <StethoscopeRing position={[1.5, -2.5, -2]} />
        <OrganicBlob position={[2.5, -0.5, -3]} />

        {/* Decorative floating spheres — right side */}
        <FloatingSpheres />
      </Canvas>
    </div>
  );
}
