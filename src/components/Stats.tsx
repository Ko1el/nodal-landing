"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

const stats = [
  { value: 120, suffix: "+", label: "models behind one endpoint" },
  { value: 38, suffix: "%", label: "average spend saved" },
  { value: 40, prefix: "<", suffix: "ms", label: "routing overhead, p99" },
  { value: 52, prefix: "−", suffix: "%", label: "CO₂e with eco-routing" },
];

export default function Stats() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-num]").forEach((el) => {
          const end = Number(el.dataset.num);
          const o = { v: 0 };
          gsap.to(o, {
            v: end,
            duration: 1.8,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
            onUpdate: () => {
              el.textContent = Math.round(o.v).toString();
            },
          });
        });
        gsap.from("[data-stat]", {
          y: 30,
          autoAlpha: 0,
          stagger: 0.1,
          duration: 1,
          ease: "expo.out",
          scrollTrigger: { trigger: root.current, start: "top 80%", once: true },
        });
        gsap.from("[data-stat-line]", {
          scaleX: 0,
          transformOrigin: "left center",
          duration: 1.4,
          ease: "expo.inOut",
          scrollTrigger: { trigger: root.current, start: "top 80%", once: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-label="Key numbers" className="relative mx-auto max-w-[1200px] px-5 pb-28">
      <div data-stat-line className="h-px w-full bg-gradient-to-r from-transparent via-line to-transparent" />
      <dl className="grid grid-cols-2 gap-y-10 pt-14 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} data-stat className="flex flex-col-reverse px-2 text-center md:text-left">
            <dt className="mt-3 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">{s.label}</dt>
            <dd className="text-[clamp(2.4rem,5vw,3.6rem)] font-medium leading-none tracking-[-0.04em]">
              {s.prefix}
              <span data-num={s.value}>{s.value}</span>
              <span className="text-accent-soft">{s.suffix}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
