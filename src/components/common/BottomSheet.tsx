"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  eyebrow?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export function BottomSheet({
  isOpen,
  onClose,
  title,
  eyebrow,
  children,
  maxWidthClass = "max-w-xl",
}: BottomSheetProps) {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={title || "Detail sheet"}
        >
          <motion.button
            type="button"
            aria-label="Close overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#141312]/52 backdrop-blur-[2px] cursor-pointer"
          />

          <motion.div
            initial={{ y: "100%", opacity: 0.9 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 36, mass: 0.9 }}
            className={`relative z-10 w-full ${maxWidthClass} max-h-[90dvh] flex flex-col rounded-t-[26px] sm:rounded-[24px] bg-[#FAF6EE] border border-[#B5854B]/35 shadow-[0_-18px_52px_rgba(20,19,18,0.24)] overflow-hidden`}
          >
            {/* Mobile Drag Handle */}
            <div className="flex justify-center pt-2.5 pb-1 sm:hidden">
              <div className="w-11 h-1 rounded-full bg-[#D4CFC7]" />
            </div>

            {(title || eyebrow) && (
              <div className="flex items-start justify-between gap-3 px-5 pt-3 pb-3.5 border-b border-[#B5854B]/25">
                <div>
                  {eyebrow && (
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#77583C]">
                      {eyebrow}
                    </p>
                  )}
                  {title && (
                    <h2 className="font-editorial italic text-2xl font-semibold text-[#141312] leading-tight mt-0.5">
                      {title}
                    </h2>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close panel"
                  className="w-11 h-11 rounded-full flex items-center justify-center bg-[#F5EFE2] border border-[#B5854B]/30 text-[#141312] hover:bg-[#E9DFCE] active:scale-95 transition cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}

            {!title && !eyebrow && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close panel"
                className="absolute top-3.5 right-3.5 z-20 w-11 h-11 rounded-full flex items-center justify-center bg-[#FAF6EE]/90 border border-[#B5854B]/35 text-[#141312] hover:bg-[#E9DFCE] active:scale-95 transition cursor-pointer shadow-sm"
              >
                <X className="w-5 h-5" />
              </button>
            )}

            <div className="overflow-y-auto overscroll-contain px-5 py-4 bottom-safe">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
