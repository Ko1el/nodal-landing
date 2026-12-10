"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { usePrefersReducedMotion, useVisible } from "./useVisible";

/** Mutable state driven by GSAP ScrollTrigger from the section. */
export type GlobeState = { rise: number; spin: number };

const R = 2;
const COUNT = 22000;

const pointsVertex = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uSize;
  attribute float aRand;
  varying float vAlpha;
  varying float vLand;

  float hash3(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise3(vec3 x) {
    vec3 i = floor(x); vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y),
      f.z);
  }

  void main() {
    vec3 p = position;
    vec3 q = normalize(p);
    float n = noise3(q * 1.7 + 3.1) * 0.62 + noise3(q * 3.6) * 0.28 + noise3(q * 8.0) * 0.10;
    float land = smoothstep(0.43, 0.52, n);
    vLand = land;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec3 nrm = normalize(normalMatrix * q);
    float facing = clamp(dot(nrm, normalize(-mv.xyz)), 0.0, 1.0);
    float city = step(0.975, aRand) * land;
    float twinkle = 0.55 + 0.45 * sin(uTime * 2.2 + aRand * 60.0);

    vAlpha = mix(0.13, 0.95, land) * mix(0.25, 1.0, facing) * mix(1.0, twinkle * 1.6, city);
    gl_PointSize = uSize * uPixelRatio * mix(0.55, 1.25, land) * (1.0 + city * 1.4) / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const pointsFragment = /* glsl */ `
  uniform vec3 uAccent;
  varying float vAlpha;
  varying float vLand;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.05, d);
    vec3 col = mix(uAccent, vec3(0.78, 0.85, 1.0), vLand * 0.55);
    gl_FragColor = vec4(col, a * vAlpha);
  }
`;

const shellVertex = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const coreFragment = /* glsl */ `
  uniform vec3 uAccent;
  uniform vec3 uBase;
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    float f = pow(1.0 - max(dot(vN, vV), 0.0), 2.6);
    vec3 col = mix(uBase, uAccent * 0.9, f);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const atmoFragment = /* glsl */ `
  uniform vec3 uAccent;
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    float f = pow(clamp(0.74 + dot(vN, vV), 0.0, 1.0), 5.0);
    gl_FragColor = vec4(uAccent * 1.2, f * 0.7);
  }
`;

function fibonacciSphere(count: number, radius: number) {
  const pos = new Float32Array(count * 3);
  const rand = new Float32Array(count);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = golden * i;
    pos[i * 3] = Math.cos(t) * r * radius;
    pos[i * 3 + 1] = y * radius;
    pos[i * 3 + 2] = Math.sin(t) * r * radius;
    rand[i] = Math.random();
  }
  return { pos, rand };
}

function Globe({ state, animate }: { state: RefObject<GlobeState>; animate: boolean }) {
  const group = useRef<THREE.Group>(null);
  const dpr = useThree((s) => s.viewport.dpr);
  const narrow = useThree((s) => s.size.width / s.size.height < 0.85);
  const { pos, rand } = useMemo(() => fibonacciSphere(COUNT, R), []);
  const accent = useMemo(() => new THREE.Color("#3d63ff").convertLinearToSRGB(), []);
  const base = useMemo(() => new THREE.Color("#05070e").convertLinearToSRGB(), []);

  const pointsMat = useRef<THREE.ShaderMaterial>(null);
  const [pointsUniforms] = useState(() => ({
    uTime: { value: 0 },
    uPixelRatio: { value: 1 },
    uSize: { value: 15 },
    uAccent: { value: accent },
  }));
  const coreUniforms = useMemo(() => ({ uAccent: { value: accent }, uBase: { value: base } }), [accent, base]);
  const atmoUniforms = useMemo(() => ({ uAccent: { value: accent } }), [accent]);

  useFrame(({ clock }, delta) => {
    const g = group.current;
    const pm = pointsMat.current;
    if (!g || !pm) return;
    pm.uniforms.uPixelRatio.value = dpr;
    if (animate) {
      pm.uniforms.uTime.value = clock.getElapsedTime();
      g.rotation.y += delta * 0.045;
    }
    // GSAP-driven: rise from below the fold, then tilt as user scrolls
    g.scale.setScalar(narrow ? 0.62 : 1);
    const targetY = narrow
      ? THREE.MathUtils.lerp(-3.2, -1.6, state.current.rise)
      : THREE.MathUtils.lerp(-3.9, -2.15, state.current.rise);
    g.position.y += (targetY - g.position.y) * 0.08;
    g.rotation.x += (0.32 + state.current.spin * 0.35 - g.rotation.x) * 0.06;
  });

  return (
    <group ref={group} position={[0, -3.9, 0]} rotation={[0.32, 0, 0.12]}>
      <mesh renderOrder={0}>
        <sphereGeometry args={[R * 0.992, 96, 96]} />
        <shaderMaterial vertexShader={shellVertex} fragmentShader={coreFragment} uniforms={coreUniforms} />
      </mesh>
      <points renderOrder={1}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[pos, 3]} />
          <bufferAttribute attach="attributes-aRand" args={[rand, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={pointsMat}
          vertexShader={pointsVertex}
          fragmentShader={pointsFragment}
          uniforms={pointsUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      <mesh renderOrder={2} scale={1.09}>
        <sphereGeometry args={[R, 64, 64]} />
        <shaderMaterial
          vertexShader={shellVertex}
          fragmentShader={atmoFragment}
          uniforms={atmoUniforms}
          side={THREE.BackSide}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

export default function GlobeCanvas({ state, className }: { state: RefObject<GlobeState>; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const visible = useVisible(wrap);
  const reduced = usePrefersReducedMotion();

  return (
    <div ref={wrap} className={className} aria-hidden>
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 5], fov: 38 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        frameloop={visible ? "always" : "never"}
        flat
        linear
      >
        <Globe state={state} animate={!reduced} />
      </Canvas>
    </div>
  );
}
