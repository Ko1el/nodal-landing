"use client";

import { motion } from "motion/react";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { Arrow, Logo } from "./icons";

const snippet = [
  { t: "curl", c: "text-accent-soft" },
  { t: " https://api.nodal.dev/v1/route \\", c: "text-ink" },
  { t: '\n  -d \'{"prompt": "…", "priority": "carbon"}\'', c: "text-ink-muted" },
];

export default function Cta() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-cta-glow]",
          { scale: 0.5, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "center center", scrub: 0.8 },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <>
      <section
        id="cta"
        ref={root}
        className="relative isolate mx-5 mb-5 overflow-hidden rounded-[2rem] border border-line bg-canvas-2 px-5 py-24 text-center md:mx-auto md:max-w-[1200px] md:py-32"
      >
        <div
          data-cta-glow
          aria-hidden
          className="absolute left-1/2 top-full -z-10 h-[720px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#8aa2ff_0%,#3d63ff_22%,rgb(61_99_255/0.25)_48%,transparent_70%)]"
        />
        <div aria-hidden className="grid-bg absolute inset-0 -z-10 opacity-50" />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        >
          <h2 className="mx-auto max-w-[760px] text-balance text-[clamp(2.2rem,5.6vw,4.4rem)] font-medium leading-[1.02] tracking-[-0.035em]">
            Stop picking models.
            <br />
            Start shipping.
          </h2>
          <p className="mx-auto mt-5 max-w-[440px] text-ink-muted">
            Swap one base URL. Keep your SDK. Get the best model for every request from day one.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <motion.a
              href="#top"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-canvas"
            >
              Get your API key
              <Arrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </motion.a>
            <a
              href="#platform"
              className="glass inline-flex items-center rounded-full px-6 py-3 text-sm text-ink transition-colors hover:border-accent/50"
            >
              Talk to sales
            </a>
          </div>

          <pre className="glass mx-auto mt-12 w-fit max-w-full overflow-x-auto rounded-2xl px-5 py-4 text-left font-mono text-[12px] leading-relaxed">
            <code>
              {snippet.map((s, i) => (
                <span key={i} className={s.c}>
                  {s.t}
                </span>
              ))}
            </code>
          </pre>
        </motion.div>
      </section>

      <footer className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-4 px-5 py-10 text-[13px] text-ink-muted sm:flex-row">
        <div className="flex items-center gap-2 text-ink">
          <Logo className="h-5 w-5" />
          <span className="font-medium">Nodal</span>
          <span className="text-ink-dim">© 2026</span>
        </div>
        <nav aria-label="Footer" className="flex gap-6">
          {["Docs", "Status", "Privacy", "Terms"].map((l) => (
            <a key={l} href="#top" className="transition-colors hover:text-ink">
              {l}
            </a>
          ))}
        </nav>
      </footer>
    </>
  );
}
