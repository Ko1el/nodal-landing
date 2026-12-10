"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import type { OrbState } from "./gl/OrbCanvas";
import { glyphs, Play } from "./icons";

const OrbCanvas = dynamic(() => import("./gl/OrbCanvas"), { ssr: false });

const routes = [
  { label: "Code specialist", ms: 212, glyph: 1 },
  { label: "Frontier reasoning", ms: 640, glyph: 0 },
  { label: "Fast & frugal", ms: 88, glyph: 3 },
  { label: "Vision expert", ms: 301, glyph: 4 },
  { label: "Long context", ms: 455, glyph: 6 },
  { label: "Low-carbon tier", ms: 174, glyph: 5 },
];

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const orb = useRef<OrbState>({ intensity: 0, dim: 1, centerY: 0.34 });
  const [idx, setIdx] = useState(0);
  const active = routes[idx];

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setIdx((i) => (i + 1) % routes.length), 2400);
    return () => window.clearInterval(id);
  }, []);

  useGSAP(
    () => {
      const o = orb.current;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create("[data-hero-title]", { type: "lines,words", mask: "lines" });
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

        gsap.set(".intro-hide", { autoAlpha: 1 });
        tl.to(o, { intensity: 0.55, duration: 1.6, ease: "power2.out" }, 0)
          .from(split.words, { yPercent: 110, duration: 1.2, stagger: 0.06 }, 0.45)
          .from("[data-intro='sub']", { y: 18, autoAlpha: 0, duration: 1 }, 0.9)
          .from("[data-intro='cta']", { y: 18, autoAlpha: 0, scale: 0.94, duration: 1 }, 1.0)
          .to(o, { intensity: 1, duration: 2, ease: "power3.inOut" }, 1.0)
          .from("[data-ring]", { scale: 0.6, autoAlpha: 0, duration: 1.4 }, 1.15)
          .from("[data-ring-arc]", { strokeDashoffset: 690, duration: 1.8, ease: "power3.inOut" }, 1.2)
          .from(
            "[data-glyph]",
            { y: 20, scale: 0.7, autoAlpha: 0, duration: 1, stagger: { each: 0.06, from: "center" } },
            1.35,
          )
          .from("[data-intro='caption']", { y: 10, autoAlpha: 0, duration: 0.9 }, 1.7)
          .add(() => split.revert());

        gsap.to("[data-ring-spin]", { rotate: 360, duration: 14, ease: "none", repeat: -1 });

        gsap.utils.toArray<HTMLElement>("[data-glyph-float]").forEach((el, i) => {
          gsap.to(el, {
            y: i % 2 ? 7 : -7,
            duration: 2.4 + (i % 3) * 0.5,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
            delay: i * 0.15,
          });
        });

        // Scroll out: content drifts up, glow dims.
        gsap
          .timeline({
            scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 },
          })
          .to("[data-hero-content]", { yPercent: -18, autoAlpha: 0.2, ease: "none" }, 0)
          .fromTo(o, { dim: 1 }, { dim: 0.45, ease: "none" }, 0);
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(".intro-hide", { autoAlpha: 1 });
        o.intensity = 1;
      });
    },
    { scope: root },
  );

  return (
    <section
      id="top"
      ref={root}
      className="relative isolate flex min-h-[max(100svh,820px)] flex-col overflow-hidden"
    >
      <OrbCanvas state={orb} anchor={ring} className="absolute inset-0 -z-10" />
      <div className="grid-bg pointer-events-none absolute inset-0 -z-10 opacity-60" />

      <div
        data-hero-content
        className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col items-center px-5 pt-36 text-center md:pt-40"
      >
        <h1
          data-hero-title
          data-intro="title"
          className="intro-hide text-balance text-[clamp(2.6rem,7vw,5.4rem)] font-medium leading-[1.02] tracking-[-0.035em]"
        >
          Route every prompt
          <br />
          to the right model
        </h1>

        <p
          data-intro="sub"
          className="intro-hide mt-6 max-w-[460px] text-[15px] leading-relaxed text-ink-muted md:text-base"
        >
          One endpoint for 120+ frontier models. Nodal weighs quality, latency, cost and carbon on
          every request — then picks the winner in under 40&nbsp;ms.
        </p>

        <motion.a
          data-intro="cta"
          href="#cta"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: "spring", stiffness: 400, damping: 22 }}
          className="intro-hide mt-8 inline-flex items-center gap-2.5 rounded-full bg-ink py-2 pl-2 pr-5 text-sm font-medium text-canvas shadow-[0_0_0_6px_rgb(61_99_255/0.18),0_10px_40px_-6px_rgb(61_99_255/0.7)]"
        >
          <Play className="h-6 w-6 text-canvas" />
          Start free trial
        </motion.a>

        {/* Routing stage */}
        <div id="models" className="relative mt-auto flex w-full items-center justify-center pb-24 pt-16">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-[calc(50%-2.5rem)] hidden -translate-y-1/2 items-center md:flex"
          >
            {[glyphs.slice(0, 4), glyphs.slice(4)].map((group, g) => (
              <div
                key={g}
                className={`flex flex-1 items-center justify-around ${g === 0 ? "pr-[150px]" : "pl-[150px]"}`}
              >
                {group.map((G, j) => {
                  const i = g * 4 + j;
                  const on = active.glyph === i;
                  return (
                    <div key={i} data-glyph className="intro-hide">
                      <div data-glyph-float>
                        <G
                          className={`h-9 w-9 transition-all duration-500 lg:h-10 lg:w-10 ${
                            on
                              ? "scale-110 text-ink drop-shadow-[0_0_12px_rgb(124_152_255/0.9)]"
                              : "text-accent-soft/45"
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          <div ref={ring} data-ring className="intro-hide relative h-[220px] w-[220px]">
            <svg viewBox="0 0 240 240" className="absolute inset-0 h-full w-full" aria-hidden>
              <defs>
                <linearGradient id="arc" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                  <stop offset="45%" stopColor="#7c98ff" />
                  <stop offset="100%" stopColor="#3d63ff" stopOpacity="0" />
                </linearGradient>
              </defs>
              <circle cx="120" cy="120" r="110" fill="none" stroke="rgb(5 7 14 / 0.5)" strokeWidth="14" />
              <g data-ring-spin style={{ transformOrigin: "120px 120px" }}>
                <circle
                  data-ring-arc
                  cx="120"
                  cy="120"
                  r="110"
                  fill="none"
                  stroke="url(#arc)"
                  strokeWidth="14"
                  strokeLinecap="round"
                  strokeDasharray="460 691"
                  strokeDashoffset="0"
                />
              </g>
            </svg>
            <div className="absolute inset-[26px] grid place-items-center rounded-full bg-[radial-gradient(circle_at_50%_30%,#2a45c9,#1a2b86_55%,#0d1426)] shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_0_60px_rgb(61_99_255/0.55)]">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={active.label}
                  initial={{ opacity: 0, scale: 0.6, filter: "blur(6px)" }}
                  animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, scale: 1.3, filter: "blur(6px)" }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                >
                  {(() => {
                    const G = glyphs[active.glyph];
                    return <G className="h-14 w-14 text-ink" />;
                  })()}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Routing decision readout */}
            <div className="absolute left-1/2 top-[calc(100%+18px)] -translate-x-1/2" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={active.label}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35 }}
                  className="glass flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1.5 font-mono text-[11px] text-ink-muted"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_8px_#3d63ff]" />
                  <span className="text-ink">{active.label}</span>
                  <span>· {active.ms}ms</span>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        <p data-intro="caption" className="intro-hide pb-10 text-sm text-ink-muted">
          One API. <span className="text-ink">120+ models.</span> Zero lock-in.
        </p>
      </div>
    </section>
  );
}
