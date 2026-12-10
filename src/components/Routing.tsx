"use client";

import dynamic from "next/dynamic";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import type { GlobeState } from "./gl/GlobeCanvas";
import { Bolt, Gauge, Leaf } from "./icons";

const GlobeCanvas = dynamic(() => import("./gl/GlobeCanvas"), { ssr: false });

const modes = {
  Balanced: { latency: 210, cost: 0.42, carbon: 0.31 },
  Speed: { latency: 86, cost: 0.71, carbon: 0.48 },
  Cost: { latency: 340, cost: 0.12, carbon: 0.22 },
  Carbon: { latency: 290, cost: 0.29, carbon: 0.06 },
} as const;
type Mode = keyof typeof modes;

const chips = [
  { label: "Eco-routing on", Icon: Leaf, pos: "left-[6%] top-[58%] md:left-[13%] md:top-[54%]" },
  { label: "Latency priority", Icon: Bolt, pos: "left-[52%] top-[44%] md:left-[56%] md:top-[43%]" },
  { label: "0.3 g CO₂e / query", Icon: Gauge, pos: "right-[6%] top-[66%] md:right-[12%] md:top-[60%]" },
];

function Counter({ value, digits = 0, prefix = "", suffix = "" }: { value: number; digits?: number; prefix?: string; suffix?: string }) {
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => `${prefix}${v.toFixed(digits)}${suffix}`);
  useEffect(() => {
    const c = animate(mv, value, { duration: 0.8, ease: [0.16, 1, 0.3, 1] });
    return () => c.stop();
  }, [mv, value]);
  return <motion.span>{text}</motion.span>;
}

export default function Routing() {
  const root = useRef<HTMLElement>(null);
  const globe = useRef<GlobeState>({ rise: 0, spin: 0 });
  const [mode, setMode] = useState<Mode>("Balanced");
  const m = modes[mode];

  useGSAP(
    () => {
      const g = globe.current;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create("[data-reveal]", { type: "words" });
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "+=170%",
            scrub: 1,
            pin: true,
            anticipatePin: 1,
          },
        });

        tl.fromTo(g, { rise: 0 }, { rise: 1, duration: 0.4, ease: "power2.out" }, 0)
          .from("[data-r-head] > *", { y: 60, autoAlpha: 0, stagger: 0.05, duration: 0.25, ease: "power3.out" }, 0)
          .from("[data-chip]", { scale: 0.6, autoAlpha: 0, y: 20, stagger: 0.06, duration: 0.15, ease: "back.out(2)" }, 0.28)
          .to("[data-r-head]", { y: -60, autoAlpha: 0.35, duration: 0.35 }, 0.5)
          .fromTo(g, { spin: 0 }, { spin: 1, duration: 0.5 }, 0.5)
          .fromTo(split.words, { opacity: 0.12 }, { opacity: 1, stagger: 0.012, duration: 0.1 }, 0.5)
          .from("[data-dials]", { y: 40, autoAlpha: 0, duration: 0.18, ease: "power3.out" }, 0.78);
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        g.rise = 1;
        g.spin = 0.4;
      });
    },
    { scope: root },
  );

  return (
    <section
      id="routing"
      ref={root}
      className="relative isolate h-[100svh] min-h-[720px] overflow-hidden bg-canvas"
    >
      <GlobeCanvas state={globe} className="absolute inset-0 -z-10" />
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-canvas to-transparent" />

      <div data-r-head className="relative mx-auto flex max-w-[1200px] flex-col items-center px-5 pt-[14vh] text-center">
        <span className="glass rounded-full px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
          Routing control
        </span>
        <h2 className="mt-5 text-balance text-[clamp(2.4rem,6vw,4.6rem)] font-medium leading-[1.02] tracking-[-0.035em]">
          Intelligence
          <br />
          on your terms
        </h2>
      </div>

      {chips.map(({ label, Icon, pos }, i) => (
        <div key={label} data-chip className={`absolute hidden md:block ${pos}`}>
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 3 + i * 0.6, repeat: Infinity, ease: "easeInOut" }}
            className="flex flex-col items-center gap-2"
          >
            <span className="glass flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[12px] text-ink">
              <Icon className="h-3.5 w-3.5 text-accent-soft" />
              {label}
            </span>
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-soft opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-ink" />
            </span>
          </motion.div>
        </div>
      ))}

      <div className="absolute inset-x-0 bottom-[7vh] mx-auto flex max-w-[620px] flex-col items-center px-5 text-center">
        <p
          data-reveal
          className="text-balance text-[clamp(1.05rem,2vw,1.35rem)] leading-snug text-ink [text-shadow:0_2px_24px_#05070e]"
        >
          Dial in exactly what matters — speed, spend or carbon footprint. Every request gets a live
          readout of latency, cost and CO₂e, so trade-offs are a choice, not a surprise.
        </p>

        <div data-dials className="mt-8 w-full">
          <div role="radiogroup" aria-label="Routing priority" className="glass mx-auto flex w-fit gap-1 rounded-full p-1">
            {(Object.keys(modes) as Mode[]).map((k) => (
              <button
                key={k}
                role="radio"
                aria-checked={mode === k}
                onClick={() => setMode(k)}
                className={`relative cursor-pointer rounded-full px-4 py-2 text-[13px] transition-colors duration-200 ${
                  mode === k ? "text-ink" : "text-ink-muted hover:text-ink"
                }`}
              >
                {mode === k && (
                  <motion.span
                    layoutId="mode-pill"
                    className="absolute inset-0 rounded-full bg-accent"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="relative">{k}</span>
              </button>
            ))}
          </div>
          <dl className="mt-4 grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-line bg-line font-mono">
            {[
              { k: "p50 latency", v: <Counter value={m.latency} suffix=" ms" /> },
              { k: "cost / 1k req", v: <Counter value={m.cost} digits={2} prefix="$" /> },
              { k: "CO₂e / query", v: <Counter value={m.carbon} digits={2} suffix=" g" /> },
            ].map((d) => (
              <div key={d.k} className="bg-canvas-2/90 px-3 py-3">
                <dt className="text-[10px] uppercase tracking-[0.12em] text-ink-dim">{d.k}</dt>
                <dd className="mt-1 text-[15px] text-ink">{d.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
