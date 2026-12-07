"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

export function CornerOrnaments({ className = "" }: { className?: string }) {
  const reduced = useReducedMotion();

  return (
    <>
      <div className={`pointer-events-none absolute top-3 left-3 w-7 h-7 opacity-75 ${className}`} aria-hidden="true">
        <svg viewBox="0 0 60 60" fill="none" className="w-full h-full">
          <motion.path
            d="M2 58 C2 28, 28 2, 58 2"
            stroke="#B5854B"
            strokeWidth="1.2"
            opacity="0.6"
            initial={reduced ? false : { pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          />
          <motion.path
            d="M2 46 C2 24, 24 2, 46 2"
            stroke="#B5854B"
            strokeWidth="0.75"
            opacity="0.38"
            initial={reduced ? false : { pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          />
          <circle cx="5" cy="5" r="1.7" fill="#B5854B" opacity="0.55" />
        </svg>
      </div>
      <div
        className={`pointer-events-none absolute bottom-3 right-3 w-7 h-7 rotate-180 opacity-75 ${className}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 60 60" fill="none" className="w-full h-full">
          <motion.path
            d="M2 58 C2 28, 28 2, 58 2"
            stroke="#B5854B"
            strokeWidth="1.2"
            opacity="0.6"
            initial={reduced ? false : { pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          />
          <motion.path
            d="M2 46 C2 24, 24 2, 46 2"
            stroke="#B5854B"
            strokeWidth="0.75"
            opacity="0.38"
            initial={reduced ? false : { pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          />
          <circle cx="5" cy="5" r="1.7" fill="#B5854B" opacity="0.55" />
        </svg>
      </div>
    </>
  );
}

export function MastheadArch({ className = "w-28 h-3.5" }: { className?: string }) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      initial={reduced ? false : { scaleX: 0.7, opacity: 0 }}
      animate={{ scaleX: 1, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`mx-auto rounded-t-full border border-b-0 border-[#B5854B]/55 ${className}`}
    />
  );
}
