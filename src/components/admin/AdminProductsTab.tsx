"use client";

import React, { useMemo, useState } from "react";
import { Copy, Edit3, Plus, Search, Star, Trash2, X } from "lucide-react";
import type { Category, Product, ProductOption } from "@/types/domain";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

interface AdminProductsTabProps {
  products: Product[];
  categories: Category[];
  currency: string;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function AdminProductsTab({
  products,
  categories,
  currency,
  onRefresh,
  onNotify,
}: AdminProductsTabProps) {
  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [editing, setEditing] = useState<Partial<Product> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => (catFilter === "all" ? true : p.categoryId === catFilter))
      .filter((p) => (!q ? true : p.name.toLowerCase().includes(q) || p.slug.includes(q)))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [products, catFilter, query]);

  const openCreate = () => {
    setIsNew(true);
    setEditing({
      categoryId: categories[0]?.id || "",
      name: "",
      slug: "",
      description: "",
      subtitleNote: "",
      price: 100,
      secondaryPrice: null,
      priceLabel: "",
      currency,
      imageUrl: "",
      gallery: [],
      ingredients: [],
      allergens: [],
      options: [],
      availability: "available",
      isFeatured: false,
      badge: "",
      sortOrder: products.length + 1,
    });
  };

  const openEdit = (prod: Product) => {
    setIsNew(false);
    setEditing(JSON.parse(JSON.stringify(prod)));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name || !editing.categoryId) return;
    setSaving(true);

    const payload = {
      categoryId: editing.categoryId,
      name: editing.name,
      slug: editing.slug && editing.slug.trim() ? slugify(editing.slug) : slugify(editing.name),
      description: editing.description || "",
      subtitleNote: editing.subtitleNote || undefined,
      price: Number(editing.price) || 0,
      secondaryPrice:
        editing.secondaryPrice !== null &&
        editing.secondaryPrice !== undefined &&
        String(editing.secondaryPrice) !== ""
          ? Number(editing.secondaryPrice)
          : null,
      priceLabel: editing.priceLabel || undefined,
      currency: editing.currency || currency,
      imageUrl: editing.imageUrl || "",
      gallery: editing.imageUrl ? [editing.imageUrl] : [],
      ingredients: editing.ingredients || [],
      allergens: editing.allergens || [],
      options: editing.options || [],
      availability: editing.availability || "available",
      isFeatured: Boolean(editing.isFeatured),
      badge: editing.badge || undefined,
      sortOrder: Number(editing.sortOrder) || 1,
    };

    try {
      const url = isNew ? "/api/admin/products" : `/api/admin/products/${editing.id}`;
      const method = isNew ? "POST" : "PATCH";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed saving product", true);
      } else {
        onNotify(isNew ? `Added "${data.name}"` : `Saved "${data.name}"`);
        setEditing(null);
        await onRefresh();
      }
    } catch {
      onNotify("Network error saving product", true);
    } finally {
      setSaving(false);
    }
  };

  const handleQuickPatch = async (prod: Product, patch: Partial<Product>) => {
    const res = await fetch(`/api/admin/products/${prod.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      onNotify(`Updated "${prod.name}"`);
      await onRefresh();
    } else {
      onNotify("Update failed", true);
    }
  };

  const handleDuplicate = async (prod: Product) => {
    const res = await fetch(`/api/admin/products/${prod.id}/duplicate`, { method: "POST" });
    if (res.ok) {
      onNotify(`Duplicated "${prod.name}"`);
      await onRefresh();
    } else {
      onNotify("Duplicate failed", true);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      onNotify("Product deleted");
      setDeleteConfirmId(null);
      await onRefresh();
    } else {
      onNotify("Delete failed", true);
    }
  };

  const addOptionRow = () => {
    if (!editing) return;
    const nextOpts: ProductOption[] = [
      ...(editing.options || []),
      {
        id: `opt-${Date.now()}`,
        productId: editing.id || "",
        name: "",
        optionType: "flavor",
        priceAdjustment: null,
        explicitPrice: null,
        isRequired: false,
        sortOrder: (editing.options?.length || 0) + 1,
      },
    ];
    setEditing({ ...editing, options: nextOpts });
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="w-4 h-4 text-[#77583C] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search 73+ products..."
              className="w-full min-h-11 pl-10 pr-4 rounded-xl bg-[#FAF6EE] border border-[#B5854B]/40 text-xs text-[#141312]"
            />
          </div>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            aria-label="Filter by category"
            className="min-h-11 px-3.5 rounded-xl bg-[#FAF6EE] border border-[#B5854B]/40 text-xs font-semibold text-[#141312]"
          >
            <option value="all">All Categories ({products.length})</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.menuType})
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="min-h-11 px-4 rounded-full bg-[#141312] text-[#FAF6EE] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 hover:bg-[#262422] transition cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#B5854B]" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Product Editor Drawer / Card */}
      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-[24px] bg-[#FAF6EE] border-2 border-[#141312] p-5 sm:p-6 space-y-4 shadow-lg"
        >
          <div className="flex items-center justify-between border-b border-[#B5854B]/30 pb-3">
            <h3 className="font-editorial italic text-2xl font-semibold text-[#141312]">
              {isNew ? "Add New Product" : `Edit: ${editing.name}`}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="w-9 h-9 rounded-full bg-[#F5EFE2] flex items-center justify-center text-[#141312] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Fields */}
            <div className="lg:col-span-8 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.name || ""}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        name: e.target.value,
                        slug: isNew ? slugify(e.target.value) : editing.slug,
                      })
                    }
                    className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                    Category *
                  </label>
                  <select
                    value={editing.categoryId || ""}
                    onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}
                    className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs font-semibold"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.menuType})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                    Price ({currency}) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.5"
                    required
                    value={editing.price ?? 0}
                    onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                    className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                    2nd Price (Opt)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.5"
                    value={editing.secondaryPrice ?? ""}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        secondaryPrice: e.target.value === "" ? null : Number(e.target.value),
                      })
                    }
                    placeholder="e.g. 70"
                    className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                    Availability
                  </label>
                  <select
                    value={editing.availability || "available"}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        availability: e.target.value as Product["availability"],
                      })
                    }
                    className="w-full min-h-11 px-3 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs font-semibold"
                  >
                    <option value="available">Available</option>
                    <option value="sold_out">Sold Out</option>
                    <option value="hidden">Hidden</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={editing.sortOrder ?? 1}
                    onChange={(e) => setEditing({ ...editing, sortOrder: Number(e.target.value) })}
                    className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={editing.slug || ""}
                    onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                    className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                    Subtitle / Flavor Note
                  </label>
                  <input
                    type="text"
                    value={editing.subtitleNote || ""}
                    onChange={(e) => setEditing({ ...editing, subtitleNote: e.target.value })}
                    placeholder="e.g. White / Dark or Hot / Iced"
                    className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                    Badge & Featured
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editing.badge || ""}
                      onChange={(e) => setEditing({ ...editing, badge: e.target.value })}
                      placeholder="Signature"
                      className="flex-1 min-h-11 px-3 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
                    />
                    <label className="flex items-center gap-1.5 text-xs font-semibold px-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editing.isFeatured)}
                        onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                      />
                      <span>Featured</span>
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={editing.description || ""}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full p-3 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                  Confirmed Ingredients (comma-separated)
                </label>
                <input
                  type="text"
                  value={(editing.ingredients || []).join(", ")}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      ingredients: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="Smoked salmon, Cream cheese, Avocado, Sourdough"
                  className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
                />
              </div>

              <ImageUploadField
                label="Product Cutout / Photograph"
                value={editing.imageUrl || ""}
                onChange={(url) => setEditing({ ...editing, imageUrl: url })}
              />

              {/* Options / Variants Editor */}
              <div className="rounded-xl bg-[#F5EFE2] border border-[#B5854B]/30 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Product Options & Variants
                  </span>
                  <button
                    type="button"
                    onClick={addOptionRow}
                    className="text-xs font-bold text-[#77583C] hover:text-[#141312] cursor-pointer"
                  >
                    + Add Option
                  </button>
                </div>
                {(editing.options || []).map((opt, idx) => (
                  <div key={opt.id || idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      placeholder="Option name (e.g. Double)"
                      value={opt.name}
                      onChange={(e) => {
                        const next = [...(editing.options || [])];
                        next[idx] = { ...opt, name: e.target.value };
                        setEditing({ ...editing, options: next });
                      }}
                      className="col-span-5 min-h-9 px-2.5 rounded-lg bg-[#FAF6EE] border border-[#B5854B]/30 text-xs"
                    />
                    <select
                      value={opt.optionType}
                      onChange={(e) => {
                        const next = [...(editing.options || [])];
                        next[idx] = {
                          ...opt,
                          optionType: e.target.value as ProductOption["optionType"],
                        };
                        setEditing({ ...editing, options: next });
                      }}
                      className="col-span-4 min-h-9 px-2 rounded-lg bg-[#FAF6EE] border border-[#B5854B]/30 text-xs"
                    >
                      <option value="size">Size</option>
                      <option value="temperature">Temperature</option>
                      <option value="flavor">Flavor</option>
                      <option value="chocolate">Chocolate</option>
                      <option value="milk">Milk</option>
                    </select>
                    <input
                      type="number"
                      placeholder="Price"
                      value={opt.explicitPrice ?? ""}
                      onChange={(e) => {
                        const next = [...(editing.options || [])];
                        next[idx] = {
                          ...opt,
                          explicitPrice: e.target.value === "" ? null : Number(e.target.value),
                        };
                        setEditing({ ...editing, options: next });
                      }}
                      className="col-span-2 min-h-9 px-2 rounded-lg bg-[#FAF6EE] border border-[#B5854B]/30 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = (editing.options || []).filter((_, i) => i !== idx);
                        setEditing({ ...editing, options: next });
                      }}
                      className="col-span-1 text-[#9B2C2C] flex justify-center cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Customer Card Preview */}
            <div className="lg:col-span-4 flex flex-col justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#77583C] mb-2">
                  Live Customer Card Preview
                </p>
                <div className="rounded-[24px] bg-[#FAF6EE] border border-[#B5854B]/45 p-5 shadow-md">
                  <div className="h-44 flex items-center justify-center">
                    {editing.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={editing.imageUrl}
                        alt={editing.name || "Preview"}
                        className="max-h-40 w-auto object-contain drop-shadow-md"
                      />
                    ) : (
                      <span className="text-xs text-[#625D57]">Upload or select cutout</span>
                    )}
                  </div>
                  <div className="pt-3 border-t border-[#B5854B]/30">
                    {editing.badge && (
                      <span className="inline-block text-[9px] font-bold uppercase tracking-widest text-[#163828] mb-1">
                        {editing.badge}
                      </span>
                    )}
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-base font-bold text-[#141312]">
                        {editing.name || "Product Name"}
                      </p>
                      <p className="text-base font-bold text-[#77583C]">
                        {editing.secondaryPrice
                          ? `${editing.price || 0} / ${editing.secondaryPrice}`
                          : editing.price || 0}{" "}
                        <span className="text-[10px]">{currency}</span>
                      </p>
                    </div>
                    {editing.subtitleNote && (
                      <p className="font-editorial italic text-xs text-[#625D57] mt-0.5">
                        {editing.subtitleNote}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="min-h-11 px-4 rounded-full border border-[#B5854B]/45 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-11 px-6 rounded-full bg-[#141312] text-[#FAF6EE] text-xs font-bold uppercase tracking-wider hover:bg-[#262422] disabled:opacity-50 cursor-pointer"
                >
                  {saving ? "Saving..." : isNew ? "Create Product" : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Products Table / Cards */}
      <div className="rounded-[22px] bg-[#FAF6EE] border border-[#B5854B]/35 overflow-hidden">
        <div className="divide-y divide-[#D4CFC7]/55">
          {filtered.map((prod) => {
            const cat = categories.find((c) => c.id === prod.categoryId);
            return (
              <div
                key={prod.id}
                className="p-3.5 sm:px-5 flex flex-wrap items-center justify-between gap-3 hover:bg-[#F5EFE2]/60 transition"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={prod.imageUrl}
                    alt={prod.name}
                    loading="lazy"
                    className="w-12 h-12 object-contain rounded-xl bg-[#F5EFE2] p-1 border border-[#B5854B]/20 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-bold text-[#141312] truncate">{prod.name}</p>
                      <span className="text-xs font-bold text-[#77583C]">
                        {prod.secondaryPrice ? `${prod.price} / ${prod.secondaryPrice}` : prod.price}{" "}
                        {prod.currency}
                      </span>
                      {prod.availability !== "available" && (
                        <span className="px-2 py-0.5 rounded-full bg-[#FBEAEA] text-[#9B2C2C] text-[10px] font-bold uppercase">
                          {prod.availability}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#625D57] truncate">
                      {cat?.name || "Uncategorized"}
                      {prod.subtitleNote ? ` · ${prod.subtitleNote}` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    title="Toggle Featured"
                    onClick={() => handleQuickPatch(prod, { isFeatured: !prod.isFeatured })}
                    className={`w-9 h-9 rounded-xl border flex items-center justify-center transition cursor-pointer ${
                      prod.isFeatured
                        ? "bg-[#E9DFCE] border-[#B5854B] text-[#B5854B]"
                        : "bg-[#FAF6EE] border-[#D4CFC7] text-[#625D57]"
                    }`}
                  >
                    <Star className={`w-4 h-4 ${prod.isFeatured ? "fill-[#B5854B]" : ""}`} />
                  </button>

                  <button
                    type="button"
                    onClick={() => openEdit(prod)}
                    className="min-h-9 px-3 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs font-semibold text-[#141312] flex items-center gap-1 hover:bg-[#E9DFCE] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    title="Duplicate product"
                    onClick={() => handleDuplicate(prod)}
                    className="w-9 h-9 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 flex items-center justify-center text-[#141312] hover:bg-[#E9DFCE] cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>

                  {deleteConfirmId === prod.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleDelete(prod.id)}
                        className="min-h-9 px-2.5 rounded-xl bg-[#9B2C2C] text-[#FAF6EE] text-[11px] font-bold cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(null)}
                        className="min-h-9 px-2 rounded-xl bg-[#E9DFCE] text-[11px] font-semibold cursor-pointer"
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      title="Delete product"
                      onClick={() => setDeleteConfirmId(prod.id)}
                      className="w-9 h-9 rounded-xl bg-[#FAF6EE] border border-[#D4CFC7] flex items-center justify-center text-[#9B2C2C] hover:bg-[#FBEAEA] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
