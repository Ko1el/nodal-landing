"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { Logo } from "./icons";

const links = [
  { label: "Models", href: "#models" },
  { label: "Routing", href: "#routing" },
  { label: "Platform", href: "#platform" },
  { label: "Pricing", href: "#cta" },
];

export default function Nav() {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-x-0 top-0 z-50"
    >
      <nav
        aria-label="Primary"
        className="mx-auto mt-4 flex max-w-[1200px] items-center justify-between rounded-full px-4 py-2.5 md:px-5"
      >
        <a href="#top" className="flex items-center gap-2.5 text-ink" aria-label="Nodal home">
          <Logo className="h-7 w-7" />
          <span className="text-[17px] font-medium tracking-tight">Nodal</span>
        </a>

        <ul
          className="glass hidden items-center gap-1 rounded-full p-1 md:flex"
          onMouseLeave={() => setHovered(null)}
        >
          {links.map((l) => (
            <li key={l.label} className="relative">
              <a
                href={l.href}
                onMouseEnter={() => setHovered(l.label)}
                onFocus={() => setHovered(l.label)}
                className="relative z-10 block rounded-full px-4 py-2 text-[13px] text-ink-muted transition-colors duration-200 hover:text-ink"
              >
                {l.label}
              </a>
              {hovered === l.label && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-full bg-surface-2"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <a
            href="#cta"
            className="hidden rounded-full px-4 py-2 text-[13px] text-ink-muted transition-colors hover:text-ink sm:block"
          >
            Log in
          </a>
          <motion.a
            href="#cta"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="rounded-full bg-ink px-4 py-2 text-[13px] font-medium text-canvas"
          >
            Start routing
          </motion.a>
        </div>
      </nav>
    </motion.header>
  );
}
