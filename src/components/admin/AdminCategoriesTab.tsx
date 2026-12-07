"use client";

import React, { useState } from "react";
import { Edit3, Plus, Trash2, X } from "lucide-react";
import type { Category, ProductExtra } from "@/types/domain";
import { CafeIcon } from "@/components/icons/CafeIcon";
import { IconPickerField } from "@/components/admin/IconPickerField";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

interface AdminCategoriesTabProps {
  categories: Category[];
  extras: ProductExtra[];
  currency: string;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function AdminCategoriesTab({
  categories,
  extras,
  currency,
  onRefresh,
  onNotify,
}: AdminCategoriesTabProps) {
  const [editingCat, setEditingCat] = useState<Partial<Category> | null>(null);
  const [isNewCat, setIsNewCat] = useState(false);

  const [newExtraName, setNewExtraName] = useState("");
  const [newExtraPrice, setNewExtraPrice] = useState("");

  const openNewCat = () => {
    setIsNewCat(true);
    setEditingCat({
      name: "",
      slug: "",
      menuType: "drinks",
      description: "",
      imageUrl: "",
      iconSlug: "cat-hot-drinks",
      sortOrder: categories.length + 1,
      isActive: true,
    });
  };

  const saveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCat || !editingCat.name) return;

    const payload = {
      name: editingCat.name,
      slug: editingCat.slug?.trim() ? slugify(editingCat.slug) : slugify(editingCat.name),
      menuType: editingCat.menuType || "drinks",
      description: editingCat.description || "",
      imageUrl: editingCat.imageUrl || "",
      iconSlug: editingCat.iconSlug || "cat-hot-drinks",
      sortOrder: Number(editingCat.sortOrder) || 1,
      isActive: editingCat.isActive !== false,
    };

    const url = isNewCat ? "/api/admin/categories" : `/api/admin/categories/${editingCat.id}`;
    const method = isNewCat ? "POST" : "PATCH";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      onNotify(data.error || "Failed saving category", true);
    } else {
      onNotify(isNewCat ? `Created "${data.name}"` : `Updated "${data.name}"`);
      setEditingCat(null);
      await onRefresh();
    }
  };

  const toggleCategory = async (cat: Category) => {
    const res = await fetch(`/api/admin/categories/${cat.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !cat.isActive }),
    });
    if (res.ok) {
      onNotify(`${cat.name} ${!cat.isActive ? "activated" : "deactivated"}`);
      await onRefresh();
    }
  };

  const deleteCategory = async (cat: Category) => {
    const res = await fetch(`/api/admin/categories/${cat.id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      onNotify(data.error || "Cannot delete category", true);
    } else {
      onNotify(`Deleted "${cat.name}"`);
      await onRefresh();
    }
  };

  const createExtra = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExtraName.trim()) return;
    const res = await fetch("/api/admin/extras", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newExtraName.trim(),
        categoryGroup: "topping",
        applicableTo: "drinks",
        price: newExtraPrice.trim() === "" ? null : Number(newExtraPrice),
        isActive: true,
        sortOrder: extras.length + 1,
      }),
    });
    if (res.ok) {
      setNewExtraName("");
      setNewExtraPrice("");
      onNotify("Added cup extra");
      await onRefresh();
    }
  };

  const patchExtra = async (ext: ProductExtra, patch: Partial<ProductExtra>) => {
    const res = await fetch(`/api/admin/extras/${ext.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      onNotify(`Updated "${ext.name}"`);
      await onRefresh();
    }
  };

  const deleteExtra = async (ext: ProductExtra) => {
    const res = await fetch(`/api/admin/extras/${ext.id}`, { method: "DELETE" });
    if (res.ok) {
      onNotify(`Removed "${ext.name}"`);
      await onRefresh();
    }
  };

  return (
    <div className="space-y-7">
      {/* Categories Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-editorial italic text-2xl font-semibold text-[#141312]">
              Menu Categories
            </h2>
            <p className="text-xs text-[#625D57]">
              Assign categories to Breakfast or Drinks, upload covers, pick Editorial Duotone icons, and toggle active visibility.
            </p>
          </div>
          <button
            type="button"
            onClick={openNewCat}
            className="min-h-11 px-4 rounded-full bg-[#141312] text-[#FAF6EE] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#B5854B]" />
            <span>New Category</span>
          </button>
        </div>

        {editingCat && (
          <form
            onSubmit={saveCategory}
            className="rounded-[24px] bg-[#FAF6EE] border-2 border-[#141312] p-5 space-y-4 shadow-md"
          >
            <div className="flex items-center justify-between border-b border-[#B5854B]/30 pb-2.5">
              <h3 className="font-editorial italic text-xl font-semibold">
                {isNewCat ? "Create Category" : `Edit ${editingCat.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingCat(null)}
                className="w-8 h-8 rounded-full bg-[#F5EFE2] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={editingCat.name || ""}
                  onChange={(e) =>
                    setEditingCat({
                      ...editingCat,
                      name: e.target.value,
                      slug: isNewCat ? slugify(e.target.value) : editingCat.slug,
                    })
                  }
                  className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                  Menu Chapter
                </label>
                <select
                  value={editingCat.menuType || "drinks"}
                  onChange={(e) =>
                    setEditingCat({
                      ...editingCat,
                      menuType: e.target.value as "breakfast" | "drinks",
                    })
                  }
                  className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs font-semibold"
                >
                  <option value="breakfast">Breakfast Menu</option>
                  <option value="drinks">Drinks & Desserts Menu</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                  Sort Order
                </label>
                <input
                  type="number"
                  value={editingCat.sortOrder ?? 1}
                  onChange={(e) =>
                    setEditingCat({ ...editingCat, sortOrder: Number(e.target.value) })
                  }
                  className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                Short Description
              </label>
              <input
                type="text"
                value={editingCat.description || ""}
                onChange={(e) => setEditingCat({ ...editingCat, description: e.target.value })}
                className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
              />
            </div>

            <ImageUploadField
              label="Category Cover Image"
              value={editingCat.imageUrl || ""}
              onChange={(url) => setEditingCat({ ...editingCat, imageUrl: url })}
            />

            <IconPickerField
              label="Editorial Duotone Café Icon"
              value={editingCat.iconSlug || "cat-hot-drinks"}
              onChange={(slug) => setEditingCat({ ...editingCat, iconSlug: slug })}
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingCat(null)}
                className="min-h-10 px-4 rounded-full border border-[#B5854B]/40 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-10 px-5 rounded-full bg-[#141312] text-[#FAF6EE] text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Save Category
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {categories
            .slice()
            .sort((a, b) => a.menuType.localeCompare(b.menuType) || a.sortOrder - b.sortOrder)
            .map((cat) => (
              <div
                key={cat.id}
                className="rounded-2xl bg-[#FAF6EE] border border-[#B5854B]/35 p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/25 flex items-center justify-center shrink-0">
                    <CafeIcon slug={cat.iconSlug} size={21} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-[#141312] truncate">{cat.name}</p>
                      <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#E9DFCE] text-[#77583C] font-bold">
                        {cat.menuType}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#625D57] truncate">
                      Order #{cat.sortOrder} · {cat.isActive ? "Active on site" : "Inactive / Hidden"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className={`min-h-9 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      cat.isActive
                        ? "bg-[#E2EBE5] text-[#163828] border-[#163828]/25"
                        : "bg-[#F5EFE2] text-[#625D57] border-[#D4CFC7]"
                    }`}
                  >
                    {cat.isActive ? "Active" : "Off"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsNewCat(false);
                      setEditingCat({ ...cat });
                    }}
                    className="w-9 h-9 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/30 flex items-center justify-center cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCategory(cat)}
                    className="w-9 h-9 rounded-xl bg-[#FAF6EE] border border-[#D4CFC7] flex items-center justify-center text-[#9B2C2C] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Cup Extras Manager */}
      <div className="rounded-[24px] bg-[#FAF6EE] border border-[#B5854B]/40 p-5 space-y-4">
        <div>
          <h2 className="font-editorial italic text-2xl font-semibold text-[#141312]">
            Cup Extras & Additions
          </h2>
          <p className="text-xs text-[#625D57]">
            Leave price empty until confirmed by management (no unconfirmed prices are displayed).
          </p>
        </div>

        <form onSubmit={createExtra} className="flex flex-wrap gap-2">
          <input
            type="text"
            value={newExtraName}
            onChange={(e) => setNewExtraName(e.target.value)}
            placeholder="New extra (e.g. Pistachio Cream)"
            className="flex-1 min-w-[200px] min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
          />
          <input
            type="number"
            min={0}
            step="0.5"
            value={newExtraPrice}
            onChange={(e) => setNewExtraPrice(e.target.value)}
            placeholder={`Optional price (${currency})`}
            className="w-40 min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
          />
          <button
            type="submit"
            className="min-h-11 px-4 rounded-xl bg-[#141312] text-[#FAF6EE] text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            Add Extra
          </button>
        </form>

        <div className="divide-y divide-[#D4CFC7]/50">
          {extras.map((ext) => (
            <div key={ext.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CafeIcon slug="cat-extras" size={17} />
                <span className="text-xs font-bold text-[#141312]">{ext.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  placeholder="No price"
                  defaultValue={ext.price ?? ""}
                  onBlur={(e) => {
                    const val = e.target.value.trim() === "" ? null : Number(e.target.value);
                    if (val !== ext.price) patchExtra(ext, { price: val });
                  }}
                  className="w-24 min-h-9 px-2.5 rounded-lg bg-[#F5EFE2] border border-[#B5854B]/30 text-xs"
                />
                <button
                  type="button"
                  onClick={() => patchExtra(ext, { isActive: !ext.isActive })}
                  className={`min-h-9 px-3 rounded-lg text-[11px] font-bold cursor-pointer ${
                    ext.isActive ? "bg-[#E2EBE5] text-[#163828]" : "bg-[#E9DFCE] text-[#625D57]"
                  }`}
                >
                  {ext.isActive ? "Active" : "Hidden"}
                </button>
                <button
                  type="button"
                  onClick={() => deleteExtra(ext)}
                  className="w-8 h-8 rounded-lg text-[#9B2C2C] flex items-center justify-center hover:bg-[#FBEAEA] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
