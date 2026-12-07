"use client";

import React, { useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

/**
 * 1. GPU-composited top scroll progress ribbon (scaleX only — zero reflow).
 */
export function ScrollProgressRibbon() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 32, mass: 0.4 });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className="fixed top-0 inset-x-0 h-[2.5px] bg-gradient-to-r from-[#77583C] via-[#B5854B] to-[#163828] z-50 pointer-events-none"
    />
  );
}

/**
 * 2. Rotating Vector Editorial Roastery Seal + Animated Aromatic Coffee Steam SVG.
 */
export function RoasteryStampBadge({
  text = "MAX DAILY · EST. 2016 · SPECIALTY COFFEE ·",
  className = "w-24 h-24",
}: {
  text?: string;
  className?: string;
}) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      whileHover={reduced ? undefined : { scale: 1.08, rotate: 12 }}
      whileTap={reduced ? undefined : { scale: 0.94 }}
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      aria-hidden="true"
    >
      <motion.svg
        viewBox="0 0 120 120"
        className="w-full h-full"
        animate={reduced ? undefined : { rotate: 360 }}
        transition={reduced ? undefined : { duration: 26, repeat: Infinity, ease: "linear" }}
      >
        <defs>
          <path
            id="max-daily-stamp-circle"
            d="M 60,60 m -44,0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
          />
        </defs>
        <circle
          cx="60"
          cy="60"
          r="55"
          fill="rgba(250, 246, 238, 0.92)"
          stroke="#B5854B"
          strokeWidth="1.2"
        />
        <circle
          cx="60"
          cy="60"
          r="34"
          fill="none"
          stroke="#B5854B"
          strokeWidth="0.8"
          strokeDasharray="3 3"
        />
        <text
          fill="#141312"
          fontSize="7.4"
          fontWeight="700"
          letterSpacing="2.35"
        >
          <textPath href="#max-daily-stamp-circle" startOffset="0%">
            {text}
          </textPath>
        </text>
      </motion.svg>

      {/* Center Animated Coffee Cup & Rising Steam Motion Graphic */}
      <svg viewBox="0 0 40 40" fill="none" className="absolute w-9 h-9">
        <motion.path
          d="M15 15 C13.5 12, 16.5 10, 15 7"
          stroke="#B5854B"
          strokeWidth="1.4"
          strokeLinecap="round"
          animate={
            reduced
              ? undefined
              : { y: [1, -2.5, 1], opacity: [0.35, 0.95, 0.35], pathLength: [0.6, 1, 0.6] }
          }
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.path
          d="M20 14 C18.5 11, 21.5 9, 20 5.5"
          stroke="#77583C"
          strokeWidth="1.4"
          strokeLinecap="round"
          animate={
            reduced
              ? undefined
              : { y: [1.5, -3, 1.5], opacity: [0.45, 1, 0.45], pathLength: [0.5, 1, 0.5] }
          }
          transition={{ duration: 2.8, delay: 0.35, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.path
          d="M25 15 C23.5 12, 26.5 10, 25 7"
          stroke="#B5854B"
          strokeWidth="1.4"
          strokeLinecap="round"
          animate={
            reduced
              ? undefined
              : { y: [1, -2.2, 1], opacity: [0.3, 0.9, 0.3], pathLength: [0.6, 1, 0.6] }
          }
          transition={{ duration: 2.5, delay: 0.7, repeat: Infinity, ease: "easeInOut" }}
        />
        <path
          d="M11 18H27V23C27 27.4183 23.4183 31 19 31C14.5817 31 11 27.4183 11 23V18Z"
          fill="#F5EFE2"
          stroke="#141312"
          strokeWidth="1.6"
        />
        <path
          d="M27 20H29.5C31.1569 20 32.5 21.3431 32.5 23C32.5 24.6569 31.1569 26 29.5 26H27"
          stroke="#141312"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <line x1="10" y1="33.5" x2="28" y2="33.5" stroke="#B5854B" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </motion.div>
  );
}

/**
 * 3. Subtle rising aromatic steam wisps for hot drinks & hero cutouts.
 */
export function SteamWispGraphic({ className = "w-14 h-12" }: { className?: string }) {
  const reduced = useReducedMotion();
  if (reduced) return null;

  return (
    <svg
      viewBox="0 0 64 52"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <motion.path
        d="M20 46 C14 34, 27 24, 20 8"
        stroke="#B5854B"
        strokeWidth="1.6"
        strokeLinecap="round"
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: [0.15, 0.55, 0.15], y: [5, -5, 5] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.path
        d="M33 48 C26 33, 40 22, 32 4"
        stroke="#77583C"
        strokeWidth="1.6"
        strokeLinecap="round"
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: [0.2, 0.65, 0.2], y: [6, -6, 6] }}
        transition={{ duration: 3.9, delay: 0.5, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.path
        d="M45 45 C39 34, 50 25, 44 10"
        stroke="#B5854B"
        strokeWidth="1.5"
        strokeLinecap="round"
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: [0.12, 0.48, 0.12], y: [4, -5, 4] }}
        transition={{ duration: 3.2, delay: 1, repeat: Infinity, ease: "easeInOut" }}
      />
    </svg>
  );
}

/**
 * 4. Kinetic Editorial Marquee Ribbon (GPU translate3d loop).
 */
export function EditorialMarqueeBand({ items }: { items: string[] }) {
  const reduced = useReducedMotion();
  const repeated = [...items, ...items, ...items];

  return (
    <div
      className="relative overflow-hidden border-y border-[#B5854B]/35 bg-[#FAF6EE]/85 py-2.5 select-none"
      aria-hidden="true"
    >
      <motion.div
        className="flex items-center gap-6 whitespace-nowrap w-max"
        animate={reduced ? undefined : { x: ["0%", "-33.333%"] }}
        transition={reduced ? undefined : { duration: 28, repeat: Infinity, ease: "linear" }}
      >
        {repeated.map((phrase, idx) => (
          <span key={idx} className="inline-flex items-center gap-6">
            <span className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#262422]">
              {phrase}
            </span>
            <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 text-[#B5854B] shrink-0">
              <path d="M6 0L7.6 4.4L12 6L7.6 7.6L6 12L4.4 7.6L0 6L4.4 4.4L6 0Z" fill="currentColor" />
            </svg>
          </span>
        ))}
      </motion.div>
    </div>
  );
}

/**
 * 5. Self-drawing SVG Caramel Gold Divider with Center Diamond Flourish.
 */
export function AnimatedGoldDivider({ className = "my-3" }: { className?: string }) {
  const reduced = useReducedMotion();

  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <svg viewBox="0 0 140 8" className="w-24 sm:w-36 h-2 overflow-visible">
        <motion.line
          x1="140"
          y1="4"
          x2="4"
          y2="4"
          stroke="#B5854B"
          strokeWidth="1"
          strokeOpacity="0.6"
          initial={reduced ? false : { pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <motion.svg
        viewBox="0 0 14 14"
        className="w-3 h-3 text-[#B5854B] shrink-0"
        initial={reduced ? false : { scale: 0, rotate: -45 }}
        whileInView={{ scale: 1, rotate: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ type: "spring", stiffness: 360, damping: 22 }}
      >
        <path d="M7 0L9 5L14 7L9 9L7 14L5 9L0 7L5 5L7 0Z" fill="currentColor" />
      </motion.svg>
      <svg viewBox="0 0 140 8" className="w-24 sm:w-36 h-2 overflow-visible">
        <motion.line
          x1="0"
          y1="4"
          x2="136"
          y2="4"
          stroke="#B5854B"
          strokeWidth="1"
          strokeOpacity="0.6"
          initial={reduced ? false : { pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
    </div>
  );
}

/**
 * 6. Interactive 3D Pointer-Tilt + Spring Lift & Tap Card Wrapper.
 * Uses GPU motion values (zero React re-renders on pointer move!).
 */
export function TiltInteractiveCard({
  children,
  className = "",
  intensity = 6,
}: {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);

  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [intensity, -intensity]), {
    stiffness: 280,
    damping: 26,
  });
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-intensity, intensity]), {
    stiffness: 280,
    damping: 26,
  });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType === "touch" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5);
    my.set((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5);
  };

  const handlePointerLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        reduced
          ? undefined
          : {
              rotateX,
              rotateY,
              transformPerspective: 950,
            }
      }
      whileHover={reduced ? undefined : { y: -4 }}
      whileTap={reduced ? undefined : { scale: 0.98 }}
      transition={{ type: "spring", stiffness: 360, damping: 26 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * 7. Scroll-triggered Section Reveal Container.
 */
export function EditorialSectionReveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-55px" }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
