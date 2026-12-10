"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { usePrefersReducedMotion, useVisible } from "./useVisible";

/** intensity: intro ramp, dim: scroll fade — kept separate so tweens never fight. */
export type OrbState = { intensity: number; dim: number; centerY: number };

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragment = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform vec2 uRes;
  uniform vec2 uMouse;
  uniform float uIntensity;
  uniform float uCenterY;
  uniform vec3 uAccent;
  uniform vec3 uBase;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0; float a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
    return v;
  }

  void main() {
    float aspect = uRes.x / uRes.y;
    vec2 p = vUv - vec2(0.5, uCenterY);
    p.x *= aspect;
    p -= (uMouse - 0.5) * vec2(aspect, 1.0) * 0.035;

    float r = length(p);
    float ang = atan(p.y, p.x);
    float n = fbm(vec2(ang * 1.4 + uTime * 0.12, r * 3.2 - uTime * 0.22));
    float n2 = fbm(vec2(cos(ang) * 2.0 - uTime * 0.08, sin(ang) * 2.0 + r * 4.0));

    float rad = (0.27 + 0.025 * sin(uTime * 0.9) + n * 0.07) * uIntensity;
    float glow = exp(-(r * r) / (rad * rad + 1e-4) * 2.1);
    float core = exp(-(r * r) / (rad * rad * 0.05 + 1e-4));
    float halo = exp(-r / (rad * 1.9 + 1e-4)) * 0.38;

    vec3 col = uBase;
    col += uAccent * glow * (0.85 + n2 * 0.5);
    col += vec3(0.62, 0.72, 1.0) * core * 0.85;
    col += uAccent * halo * 0.55 * uIntensity;

    float ringR = rad * 1.32 + n * 0.025;
    float ring = smoothstep(0.0055, 0.0, abs(r - ringR)) * 0.10 * uIntensity;
    col += vec3(0.55, 0.65, 1.0) * ring;

    // vignette + film grain
    col *= 1.0 - smoothstep(0.55, 1.25, length((vUv - 0.5) * vec2(aspect, 1.0)));
    col += (hash(vUv * uRes + fract(uTime)) - 0.5) * 0.022;
    gl_FragColor = vec4(col, 1.0);
  }
`;

type Anchor = RefObject<HTMLElement | null>;

function OrbPlane({
  state,
  animate,
  anchor,
  frame,
}: {
  state: RefObject<OrbState>;
  animate: boolean;
  anchor?: Anchor;
  frame: Anchor;
}) {
  const size = useThree((s) => s.size);
  const mouse = useRef(new THREE.Vector2(0.5, 0.5));
  const [target] = useState(() => new THREE.Vector2());
  const mat = useRef<THREE.ShaderMaterial>(null);
  const [uniforms] = useState(
    () => ({
      uTime: { value: 0 },
      uRes: { value: new THREE.Vector2(1, 1) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uIntensity: { value: 0 },
      uCenterY: { value: 0.34 },
      uAccent: { value: new THREE.Color("#3d63ff").convertLinearToSRGB() },
      uBase: { value: new THREE.Color("#05070e").convertLinearToSRGB() },
    }),
  );

  useFrame(({ clock, pointer }) => {
    const m = mat.current;
    if (!m) return;
    const u = m.uniforms;
    u.uRes.value.set(size.width, size.height);
    if (animate) u.uTime.value = clock.getElapsedTime();
    mouse.current.lerp(target.set(pointer.x * 0.5 + 0.5, pointer.y * 0.5 + 0.5), 0.04);
    u.uMouse.value.copy(mouse.current);
    u.uIntensity.value = state.current.intensity * state.current.dim;
    // Follow the anchor element (e.g. the routing ring) so the glow stays centred on it.
    let cy = state.current.centerY;
    const a = anchor?.current;
    const f = frame.current;
    if (a && f) {
      const ar = a.getBoundingClientRect();
      const fr = f.getBoundingClientRect();
      if (fr.height > 0) cy = 1 - (ar.top + ar.height / 2 - fr.top) / fr.height;
    }
    u.uCenterY.value = cy;
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={mat}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  );
}

export default function OrbCanvas({
  state,
  anchor,
  className,
}: {
  state: RefObject<OrbState>;
  anchor?: Anchor;
  className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const visible = useVisible(wrap);
  const reduced = usePrefersReducedMotion();

  return (
    <div ref={wrap} className={className} aria-hidden>
      <Canvas
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
        frameloop={visible ? "always" : "never"}
        flat
        linear
        eventSource={typeof document !== "undefined" ? document.body : undefined}
        eventPrefix="client"
      >
        <OrbPlane state={state} animate={!reduced} anchor={anchor} frame={wrap} />
      </Canvas>
    </div>
  );
}
