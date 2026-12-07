"use client";

import React from "react";
import { CAFE_ICONS } from "@/data/cafe-icons";
import { CafeIcon } from "@/components/icons/CafeIcon";

interface IconPickerFieldProps {
  label: string;
  value: string;
  onChange: (slug: string) => void;
}

export function IconPickerField({ label, value, onChange }: IconPickerFieldProps) {
  return (
    <div>
      <label className="block text-xs font-bold uppercase tracking-[0.14em] text-[#262422] mb-1.5">
        {label}
      </label>
      <div className="grid grid-cols-6 sm:grid-cols-9 gap-1.5 max-h-40 overflow-y-auto p-2 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35">
        {CAFE_ICONS.map((ic) => {
          const active = value === ic.slug;
          return (
            <button
              key={ic.slug}
              type="button"
              title={ic.label}
              onClick={() => onChange(ic.slug)}
              className={`min-h-10 rounded-lg flex flex-col items-center justify-center p-1.5 border transition cursor-pointer ${
                active
                  ? "bg-[#FAF6EE] border-[#141312] ring-1 ring-[#141312]"
                  : "bg-[#FAF6EE]/60 border-transparent hover:border-[#B5854B]"
              }`}
            >
              <CafeIcon slug={ic.slug} size={20} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
