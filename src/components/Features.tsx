"use client";

import { AnimatePresence, motion, type Variants } from "motion/react";
import { useEffect, useState } from "react";
import { glyphs } from "./icons";

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};
const card: Variants = {
  hidden: { opacity: 0, y: 48 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } },
};

function PrivacyVisual() {
  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-x-6 top-10 rounded-xl border border-line bg-surface/80 p-3 opacity-50" />
      <div className="absolute inset-x-3 top-6 rounded-xl border border-accent/30 bg-surface-2 p-4 font-mono text-[11px] shadow-[0_20px_50px_-20px_rgb(61_99_255/0.6)]">
        <div className="flex items-center justify-between text-ink-dim">
          <span>POST /v1/route</span>
          <span className="rounded bg-accent/15 px-1.5 py-0.5 text-accent-soft">redacted</span>
        </div>
        <div className="mt-3 space-y-1.5 text-ink-muted">
          <p>
            user: <span className="inline-block h-2.5 w-20 translate-y-0.5 rounded-sm bg-ink-dim/50" />
          </p>
          <p>
            card: <span className="inline-block h-2.5 w-28 translate-y-0.5 rounded-sm bg-ink-dim/50" />
          </p>
          <p>
            prompt: <span className="text-ink">&quot;Summarise Q3 for…&quot;</span>
          </p>
          <p className="pt-1 text-ink-dim">retention: 0 days · region: eu-west</p>
        </div>
      </div>
    </div>
  );
}

function ConsensusVisual() {
  const nodes = [
    { x: 24, y: 26 },
    { x: 176, y: 26 },
    { x: 24, y: 134 },
    { x: 176, y: 134 },
  ];
  return (
    <svg viewBox="0 0 200 160" className="h-full w-full" aria-hidden>
      {nodes.map((n, i) => (
        <motion.path
          key={i}
          d={`M${n.x} ${n.y} L100 80`}
          stroke="#3d63ff"
          strokeWidth="1.2"
          strokeDasharray="3 4"
          fill="none"
          initial={{ pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 0.8 }}
          viewport={{ once: true }}
          transition={{ duration: 1.1, delay: 0.3 + i * 0.12 }}
        />
      ))}
      {nodes.map((n, i) => {
        const G = glyphs[i + 1];
        return (
          <g key={`n${i}`} transform={`translate(${n.x - 14} ${n.y - 14})`}>
            <rect width="28" height="28" rx="8" fill="#131c33" stroke="#1c2744" />
            <G x={6} y={6} width={16} height={16} className="text-ink-muted" />
          </g>
        );
      })}
      <motion.g
        initial={{ scale: 0.6, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 200, damping: 14, delay: 0.9 }}
        style={{ transformOrigin: "100px 80px" }}
      >
        <rect x="78" y="58" width="44" height="44" rx="12" fill="#3d63ff" />
        <path d="M92 80l6 6 11-12" stroke="#f3f5fb" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      </motion.g>
    </svg>
  );
}

const logPool = [
  ["12:04:21", "route", "code-specialist", "212ms"],
  ["12:04:22", "fallback", "fast-frugal", "91ms"],
  ["12:04:22", "route", "reasoning-xl", "604ms"],
  ["12:04:23", "cache", "hit", "4ms"],
  ["12:04:24", "route", "vision-pro", "298ms"],
  ["12:04:25", "policy", "pii-masked", "1ms"],
  ["12:04:26", "route", "low-carbon", "177ms"],
];

function LogsVisual() {
  const [head, setHead] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setHead((h) => h + 1), 1600);
    return () => window.clearInterval(id);
  }, []);
  const rows = Array.from({ length: 5 }, (_, i) => {
    const n = head + i;
    return { id: n, row: logPool[n % logPool.length] };
  });

  return (
    <ul className="space-y-1.5 overflow-hidden px-1 pt-2 font-mono text-[11px]">
      <AnimatePresence initial={false} mode="popLayout">
      {rows.map(({ id, row }, i) => (
        <motion.li
          key={id}
          layout
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: i === 4 ? 1 : 0.35 + i * 0.12, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className={`flex items-center justify-between rounded-lg border px-3 py-2 ${
            i === 4 ? "border-accent/40 bg-accent/10" : "border-line bg-surface/70"
          }`}
        >
          <span className="text-ink-dim">{row[0]}</span>
          <span className="text-ink-muted">{row[1]}</span>
          <span className="text-ink">{row[2]}</span>
          <span className="text-accent-soft">{row[3]}</span>
        </motion.li>
      ))}
      </AnimatePresence>
    </ul>
  );
}

const items = [
  {
    title: "Private by default",
    body: "PII is detected and masked before a prompt leaves your VPC. Zero data retention across every provider.",
    Visual: PrivacyVisual,
  },
  {
    title: "Consensus mode",
    body: "Fan high-stakes prompts out to several models and return the answer they agree on — with a confidence score.",
    Visual: ConsensusVisual,
  },
  {
    title: "Audit-ready logs",
    body: "Every routing decision is signed and streamed to your warehouse. Replay any request, any model, any day.",
    Visual: LogsVisual,
  },
];

export default function Features() {
  return (
    <section id="platform" className="relative mx-auto max-w-[1200px] px-5 py-28 md:py-36">
      <div className="mx-auto max-w-[640px] text-center">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent-soft"
        >
          Platform
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="mt-4 text-balance text-[clamp(2rem,4.6vw,3.4rem)] font-medium leading-[1.05] tracking-[-0.03em]"
        >
          Built for teams that ship AI to production
        </motion.h2>
      </div>

      <motion.ul
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-120px" }}
        className="mt-16 grid gap-4 md:grid-cols-3"
      >
        {items.map(({ title, body, Visual }) => (
          <motion.li
            key={title}
            variants={card}
            whileHover={{ y: -6 }}
            transition={{ type: "spring", stiffness: 300, damping: 24 }}
            className="glass group relative flex flex-col overflow-hidden rounded-3xl p-2"
          >
            <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-accent/0 blur-3xl transition-colors duration-500 group-hover:bg-accent/25" />
            <div className="relative h-[210px] overflow-hidden rounded-2xl bg-canvas-2/70 p-3">
              <Visual />
            </div>
            <div className="px-4 pb-5 pt-5">
              <h3 className="text-lg font-medium tracking-tight">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{body}</p>
            </div>
          </motion.li>
        ))}
      </motion.ul>
    </section>
  );
}
