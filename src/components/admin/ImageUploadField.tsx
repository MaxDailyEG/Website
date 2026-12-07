"use client";

import React, { useRef, useState } from "react";
import { Upload } from "lucide-react";

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  helperText?: string;
}

export function ImageUploadField({ label, value, onChange, helperText }: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr(null);
    setUploading(true);

    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Upload failed");
      } else if (data.url) {
        onChange(data.url);
      }
    } catch {
      setErr("Network error uploading file");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-bold uppercase tracking-[0.14em] text-[#262422]">
        {label}
      </label>
      <div className="flex items-center gap-2.5">
        {value ? (
          <div className="w-12 h-12 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 flex items-center justify-center overflow-hidden shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt="Preview" className="w-full h-full object-contain" />
          </div>
        ) : null}
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/menu/item.webp or upload"
          className="flex-1 min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs text-[#141312] focus:outline-none focus:border-[#141312]"
        />
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml"
          onChange={handleFile}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="min-h-11 px-3.5 rounded-xl bg-[#141312] text-[#FAF6EE] text-xs font-semibold flex items-center gap-1.5 hover:bg-[#262422] disabled:opacity-50 shrink-0 cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5 text-[#B5854B]" />
          <span>{uploading ? "..." : "Upload"}</span>
        </button>
      </div>
      {helperText && <p className="text-[11px] text-[#625D57]">{helperText}</p>}
      {err && <p className="text-[11px] text-[#9B2C2C] font-medium">{err}</p>}
    </div>
  );
}
