"use client";

import React, { useMemo, useState } from "react";
import { Calendar, Eye, EyeOff, Pencil, Pin, Plus, Save, Trash2, X } from "lucide-react";
import type { InsidePost, InsidePostTag } from "@/types/domain";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

interface AdminInsideTabProps {
  posts: InsidePost[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

const TAG_OPTIONS: InsidePostTag[] = [
  "News",
  "New Drop",
  "Atmosphere",
  "Behind the Bar",
  "Community",
];

interface DraftPostState {
  id?: string;
  title: string;
  tag: InsidePostTag;
  caption: string;
  imageUrl: string;
  publishedAt: string;
  ctaLabel: string;
  ctaHref: string;
  isPinned: boolean;
  isActive: boolean;
  sortOrder: number;
}

function makeEmptyDraft(nextSort: number): DraftPostState {
  return {
    title: "",
    tag: "News",
    caption: "",
    imageUrl: "/images/cafe/cafe-main-interior.webp",
    publishedAt: new Date().toISOString().slice(0, 10),
    ctaLabel: "Explore Menu",
    ctaHref: "/menu",
    isPinned: false,
    isActive: true,
    sortOrder: nextSort,
  };
}

export function AdminInsideTab({ posts, onRefresh, onNotify }: AdminInsideTabProps) {
  const sortedPosts = useMemo(
    () =>
      [...posts].sort((a, b) => {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        return a.sortOrder - b.sortOrder;
      }),
    [posts]
  );

  const [editing, setEditing] = useState<DraftPostState | null>(null);
  const [saving, setSaving] = useState(false);
  const [filterTag, setFilterTag] = useState<"All" | InsidePostTag>("All");

  const visiblePosts = useMemo(() => {
    if (filterTag === "All") return sortedPosts;
    return sortedPosts.filter((p) => p.tag === filterTag);
  }, [sortedPosts, filterTag]);

  const startCreate = () => {
    setEditing(makeEmptyDraft(posts.length + 1));
  };

  const startEdit = (post: InsidePost) => {
    setEditing({
      id: post.id,
      title: post.title,
      tag: post.tag,
      caption: post.caption,
      imageUrl: post.imageUrl,
      publishedAt: post.publishedAt,
      ctaLabel: post.ctaLabel || "",
      ctaHref: post.ctaHref || "",
      isPinned: post.isPinned,
      isActive: post.isActive,
      sortOrder: post.sortOrder,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const isUpdate = Boolean(editing.id);
      const url = isUpdate ? `/api/admin/inside/${editing.id}` : "/api/admin/inside";
      const method = isUpdate ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editing.title,
          tag: editing.tag,
          caption: editing.caption,
          imageUrl: editing.imageUrl,
          publishedAt: editing.publishedAt,
          ctaLabel: editing.ctaLabel || undefined,
          ctaHref: editing.ctaHref || undefined,
          isPinned: editing.isPinned,
          isActive: editing.isActive,
          sortOrder: Number(editing.sortOrder) || 0,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        onNotify(payload.error || "Failed saving Inside Max Daily post", true);
      } else {
        onNotify(isUpdate ? "Updated Inside Max Daily post" : "Published new Inside Max Daily post");
        setEditing(null);
        await onRefresh();
      }
    } catch {
      onNotify("Network error saving post", true);
    } finally {
      setSaving(false);
    }
  };

  const toggleQuickField = async (post: InsidePost, patch: Partial<InsidePost>) => {
    try {
      const res = await fetch(`/api/admin/inside/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        onNotify("Failed updating post status", true);
      } else {
        onNotify("Updated post status");
        await onRefresh();
      }
    } catch {
      onNotify("Network error updating post", true);
    }
  };

  const handleDelete = async (post: InsidePost) => {
    if (!window.confirm(`Delete "${post.title}" from Inside Max Daily?`)) return;
    try {
      const res = await fetch(`/api/admin/inside/${post.id}`, { method: "DELETE" });
      if (!res.ok) {
        onNotify("Failed deleting post", true);
      } else {
        onNotify(`Deleted "${post.title}"`);
        if (editing?.id === post.id) setEditing(null);
        await onRefresh();
      }
    } catch {
      onNotify("Network error deleting post", true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="rounded-[24px] bg-[#FAF6EE] border border-[#B5854B]/40 p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono-ledger text-[10px] font-medium uppercase tracking-[0.2em] text-[#77583C]">
            INSIDE MAX DAILY · NEWS & PHOTOS STUDIO
          </p>
          <h1 className="font-editorial italic text-2xl sm:text-3xl font-semibold text-[#141312] mt-0.5">
            Latest Stories, Drops & Café Photography
          </h1>
          <p className="text-xs text-[#625D57] mt-1">
            Every uploaded photo is automatically optimized to ultra-fast `.webp` on the server.
          </p>
        </div>

        <button
          type="button"
          onClick={startCreate}
          className="min-h-11 px-5 rounded-full bg-[#141312] text-[#FAF6EE] text-xs font-bold uppercase tracking-[0.18em] flex items-center gap-2 hover:bg-[#262422] transition pill-ledger-inset cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#B5854B]" />
          <span>Add News / Photo</span>
        </button>
      </div>

      {/* Create / Edit Drawer Card with Live Preview */}
      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-[26px] bg-[#FAF6EE] border-2 border-[#141312] p-5 sm:p-6 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial italic text-2xl font-semibold text-[#141312]">
                {editing.id ? "Edit Story & Photo" : "Publish New Story & Photo"}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close editor"
                className="w-9 h-9 rounded-full bg-[#F5EFE2] border border-[#B5854B]/35 flex items-center justify-center text-[#141312] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                  Headline *
                </label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="e.g. New Seasonal Matcha Pouring Today"
                  className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs text-[#141312]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                  Topic Tag
                </label>
                <select
                  value={editing.tag}
                  onChange={(e) => setEditing({ ...editing, tag: e.target.value as InsidePostTag })}
                  className="w-full min-h-11 px-3 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs font-semibold text-[#141312]"
                >
                  {TAG_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                Story Caption *
              </label>
              <textarea
                rows={3}
                required
                value={editing.caption}
                onChange={(e) => setEditing({ ...editing, caption: e.target.value })}
                placeholder="Share the story behind this photo, seasonal drop, or café announcement..."
                className="w-full p-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs text-[#141312]"
              />
            </div>

            <ImageUploadField
              label="Photo (Auto-converted to ultra-fast .webp on upload)"
              value={editing.imageUrl}
              onChange={(url) => setEditing({ ...editing, imageUrl: url })}
              helperText="Upload any JPG, PNG, or WebP — server automatically compresses & converts to .webp."
            />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                  Publish Date
                </label>
                <input
                  type="date"
                  value={editing.publishedAt}
                  onChange={(e) => setEditing({ ...editing, publishedAt: e.target.value })}
                  className="w-full min-h-11 px-3 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                  Sort Order
                </label>
                <input
                  type="number"
                  value={editing.sortOrder}
                  onChange={(e) =>
                    setEditing({ ...editing, sortOrder: Number(e.target.value) || 0 })
                  }
                  className="w-full min-h-11 px-3 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                  CTA Button Label
                </label>
                <input
                  type="text"
                  value={editing.ctaLabel}
                  onChange={(e) => setEditing({ ...editing, ctaLabel: e.target.value })}
                  placeholder="Explore Menu"
                  className="w-full min-h-11 px-3 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                  CTA Link
                </label>
                <input
                  type="text"
                  value={editing.ctaHref}
                  onChange={(e) => setEditing({ ...editing, ctaHref: e.target.value })}
                  placeholder="/menu"
                  className="w-full min-h-11 px-3 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex items-center gap-5">
                <label className="flex items-center gap-2 text-xs font-bold text-[#141312] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.isPinned}
                    onChange={(e) => setEditing({ ...editing, isPinned: e.target.checked })}
                  />
                  <span>Pin as Featured Lead</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-bold text-[#163828] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.isActive}
                    onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                  />
                  <span>Published on Homepage</span>
                </label>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="min-h-11 px-4 rounded-full bg-[#E9DFCE] text-[#141312] text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-11 px-6 rounded-full bg-[#141312] text-[#FAF6EE] text-xs font-bold uppercase tracking-[0.18em] flex items-center gap-2 hover:bg-[#262422] disabled:opacity-50 cursor-pointer"
                >
                  <Save className="w-4 h-4 text-[#B5854B]" />
                  <span>{saving ? "Saving..." : "Save Post"}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Live Card Preview */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <p className="font-mono-ledger text-[10px] uppercase tracking-[0.2em] text-[#77583C] mb-2">
              LIVE HOMEPAGE CARD PREVIEW
            </p>
            <div className="rounded-[24px] bg-[#F5EFE2] border border-[#B5854B]/40 overflow-hidden shadow-md">
              <div className="relative aspect-[16/10] bg-[#E9DFCE] overflow-hidden">
                {editing.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={editing.imageUrl}
                    alt={editing.title || "Preview"}
                    className="w-full h-full object-cover"
                  />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-[#141312]/65 via-transparent to-transparent" />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#FAF6EE]/95 text-[#141312] font-mono-ledger text-[10px] font-medium uppercase">
                  {editing.tag}
                </span>
                <span className="absolute bottom-2.5 left-3 font-mono-ledger text-[11px] text-[#FAF6EE]/90">
                  {editing.publishedAt}
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-editorial italic text-xl font-semibold text-[#141312]">
                  {editing.title || "Your Story Headline"}
                </h3>
                <p className="mt-1.5 text-xs text-[#4B4743] line-clamp-3">
                  {editing.caption || "Your story caption will appear here..."}
                </p>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        {(["All", ...TAG_OPTIONS] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setFilterTag(t)}
            className={`shrink-0 min-h-9 px-3.5 rounded-full font-mono-ledger text-[11px] uppercase tracking-[0.14em] border transition cursor-pointer ${
              filterTag === t
                ? "bg-[#141312] text-[#FAF6EE] border-[#141312]"
                : "bg-[#FAF6EE] text-[#4B4743] border-[#B5854B]/35 hover:border-[#141312]"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Existing Posts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visiblePosts.map((post) => (
          <div
            key={post.id}
            className={`rounded-[24px] bg-[#FAF6EE] border p-4 flex flex-col justify-between gap-4 transition ${
              post.isActive ? "border-[#B5854B]/40" : "border-dashed border-[#D4CFC7] opacity-70"
            }`}
          >
            <div className="flex gap-3.5">
              <div className="w-28 h-24 rounded-2xl overflow-hidden bg-[#E9DFCE] border border-[#B5854B]/25 shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.imageUrl}
                  alt={post.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F5EFE2] border border-[#B5854B]/30 font-mono-ledger text-[10px] font-medium uppercase text-[#77583C]">
                    {post.tag}
                  </span>
                  {post.isPinned && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E2EBE5] text-[#163828] font-mono-ledger text-[10px] uppercase">
                      <Pin className="w-2.5 h-2.5" />
                      <span>Pinned</span>
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 font-mono-ledger text-[10px] text-[#625D57] ml-auto">
                    <Calendar className="w-3 h-3" />
                    <span>{post.publishedAt}</span>
                  </span>
                </div>

                <h3 className="mt-1.5 font-editorial italic text-xl font-semibold text-[#141312] leading-snug line-clamp-1">
                  {post.title}
                </h3>
                <p className="mt-1 text-xs text-[#4B4743] line-clamp-2">{post.caption}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#D4CFC7]/55 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleQuickField(post, { isPinned: !post.isPinned })}
                  className={`min-h-9 px-3 rounded-full text-[11px] font-semibold border flex items-center gap-1 transition cursor-pointer ${
                    post.isPinned
                      ? "bg-[#E2EBE5] text-[#163828] border-[#163828]/30"
                      : "bg-[#F5EFE2] text-[#4B4743] border-[#B5854B]/30"
                  }`}
                >
                  <Pin className="w-3 h-3" />
                  <span>{post.isPinned ? "Pinned" : "Pin"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleQuickField(post, { isActive: !post.isActive })}
                  className={`min-h-9 px-3 rounded-full text-[11px] font-semibold border flex items-center gap-1 transition cursor-pointer ${
                    post.isActive
                      ? "bg-[#F5EFE2] text-[#141312] border-[#B5854B]/35"
                      : "bg-[#E9DFCE] text-[#625D57] border-[#D4CFC7]"
                  }`}
                >
                  {post.isActive ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  <span>{post.isActive ? "Visible" : "Hidden"}</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => startEdit(post)}
                  className="min-h-9 px-3.5 rounded-full bg-[#141312] text-[#FAF6EE] text-[11px] font-semibold flex items-center gap-1.5 hover:bg-[#262422] transition cursor-pointer"
                >
                  <Pencil className="w-3 h-3 text-[#B5854B]" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(post)}
                  aria-label={`Delete ${post.title}`}
                  className="w-9 h-9 rounded-full bg-[#FBEAEA] text-[#9B2C2C] border border-[#9B2C2C]/20 flex items-center justify-center hover:bg-[#9B2C2C] hover:text-[#FAF6EE] transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
