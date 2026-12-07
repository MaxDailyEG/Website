"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CafeIcon } from "@/components/icons/CafeIcon";

interface FloatingSocialDockProps {
  onOpen: () => void;
  hidden?: boolean;
}

const STORAGE_KEY = "max_daily_social_dock_v1";

interface DockPosition {
  side: "left" | "right";
  y: number;
}

function clampY(y: number): number {
  if (typeof window === "undefined") return 160;
  const min = 78;
  const max = Math.max(min + 40, window.innerHeight - 148);
  return Math.min(max, Math.max(min, y));
}

export function FloatingSocialDock({ onOpen, hidden = false }: FloatingSocialDockProps) {
  const prefersReducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [pos, setPos] = useState<DockPosition>({ side: "right", y: 180 });
  const [draggingPos, setDraggingPos] = useState<{ x: number; y: number } | null>(null);

  const dragMeta = useRef<{
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    setMounted(true);
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<DockPosition>;
        setPos({
          side: parsed.side === "left" ? "left" : "right",
          y: clampY(typeof parsed.y === "number" ? parsed.y : 180),
        });
      } else {
        setPos({ side: "right", y: clampY(Math.round(window.innerHeight * 0.24)) });
      }
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  useEffect(() => {
    const onResize = () => {
      setPos((prev) => ({ ...prev, y: clampY(prev.y) }));
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  if (!mounted || hidden) return null;

  const pillWidth = 60;

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const currentX = pos.side === "right" ? window.innerWidth - pillWidth : 0;
    dragMeta.current = {
      startX: e.clientX,
      startY: e.clientY,
      originX: currentX,
      originY: pos.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const meta = dragMeta.current;
    if (!meta) return;
    const dx = e.clientX - meta.startX;
    const dy = e.clientY - meta.startY;
    if (!meta.moved && Math.hypot(dx, dy) >= 6) {
      meta.moved = true;
    }
    if (meta.moved) {
      const nextX = Math.min(Math.max(0, meta.originX + dx), window.innerWidth - pillWidth);
      const nextY = clampY(meta.originY + dy);
      setDraggingPos({ x: nextX, y: nextY });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const meta = dragMeta.current;
    dragMeta.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (!meta || !meta.moved) {
      setDraggingPos(null);
      onOpen();
      return;
    }

    const finalX = draggingPos ? draggingPos.x : e.clientX;
    const finalY = draggingPos ? draggingPos.y : clampY(meta.originY + (e.clientY - meta.startY));
    const nextSide: "left" | "right" =
      finalX + pillWidth / 2 < window.innerWidth / 2 ? "left" : "right";

    const nextPos: DockPosition = { side: nextSide, y: clampY(finalY) };
    setPos(nextPos);
    setDraggingPos(null);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextPos));
    } catch {
      // Ignore storage restrictions
    }
  };

  const isDragging = draggingPos !== null;
  const dockStyle: React.CSSProperties = isDragging
    ? { left: draggingPos.x, top: draggingPos.y }
    : pos.side === "right"
    ? { right: 0, top: pos.y }
    : { left: 0, top: pos.y };

  const shapeClass = isDragging
    ? "rounded-full px-1.5"
    : pos.side === "right"
    ? "rounded-l-full pl-1.5 pr-2"
    : "rounded-r-full pr-1.5 pl-2";

  return (
    <motion.button
      type="button"
      aria-label="Open Social Hub (drag to move along screen edge)"
      title="Social Hub — tap to open, drag to move"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={dockStyle}
      whileHover={prefersReducedMotion || isDragging ? undefined : { scale: 1.05 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
      transition={{ type: "spring", stiffness: 360, damping: 28 }}
      className={`fixed z-40 py-1.5 bg-[#FAF6EE]/96 border border-[#B5854B]/45 shadow-[0_10px_28px_-6px_rgba(20,19,18,0.22)] backdrop-blur-md flex items-center justify-center touch-none select-none cursor-grab active:cursor-grabbing ${shapeClass}`}
    >
      <span className="w-11 h-11 rounded-full bg-[#E9DFCE] border border-[#B5854B]/40 flex flex-col items-center justify-center shadow-inner">
        <CafeIcon slug="hotspot-social-tablet" size={18} />
        <span className="font-mono-ledger text-[7px] font-medium uppercase tracking-[0.12em] text-[#77583C] leading-none mt-0.5">
          SOCIAL
        </span>
      </span>
    </motion.button>
  );
}
