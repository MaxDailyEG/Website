import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createInitialStorefrontData } from "@/data/seed";
import { assetUrl } from "@/lib/assets";
import type {
  ActivityLogEntry,
  Category,
  ContentPanel,
  InsidePost,
  Product,
  ProductExtra,
  StorefrontData,
  WebsiteSettings,
} from "@/types/domain";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");
const PUBLISHED_SNAPSHOT_PATH = path.join(process.cwd(), "src", "data", "published-store.json");

let writeChain: Promise<unknown> = Promise.resolve();

function buildBaselineStore(): StorefrontData {
  const defaults = createInitialStorefrontData("local");
  if (fs.existsSync(PUBLISHED_SNAPSHOT_PATH)) {
    try {
      const snap = JSON.parse(fs.readFileSync(PUBLISHED_SNAPSHOT_PATH, "utf8")) as Partial<StorefrontData>;
      return {
        ...defaults,
        settings: snap.settings ? { ...defaults.settings, ...snap.settings } : defaults.settings,
        panels: snap.panels || defaults.panels,
        categories: Array.isArray(snap.categories) ? snap.categories : defaults.categories,
        products: Array.isArray(snap.products) ? snap.products : defaults.products,
        extras: Array.isArray(snap.extras) ? snap.extras : defaults.extras,
        insidePosts: Array.isArray(snap.insidePosts) ? snap.insidePosts : defaults.insidePosts,
        storageAdapter: "local",
      };
    } catch {
      return defaults;
    }
  }
  return defaults;
}

function ensureStore(): StorefrontData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial = buildBaselineStore();
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as StorefrontData;
    const defaults = createInitialStorefrontData("local");
    parsed.settings = { ...defaults.settings, ...parsed.settings };
    parsed.insidePosts = Array.isArray(parsed.insidePosts) ? parsed.insidePosts : defaults.insidePosts;
    parsed.storageAdapter = "local";
    return parsed;
  } catch {
    const initial = createInitialStorefrontData("local");
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
}

function saveStore(data: StorefrontData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmpPath, STORE_PATH);
}

function withWriteLock<T>(fn: (store: StorefrontData) => T): Promise<T> {
  const next = writeChain.then(() => {
    const store = ensureStore();
    const result = fn(store);
    saveStore(store);
    return result;
  });
  writeChain = next.catch(() => undefined);
  return next;
}

function pushLog(
  store: StorefrontData,
  action: string,
  entityType: ActivityLogEntry["entityType"],
  entityName: string
) {
  store.activityLogs.unshift({
    id: `log-${crypto.randomUUID().slice(0, 8)}`,
    action,
    entityType,
    entityName,
    timestamp: new Date().toISOString(),
  });
  if (store.activityLogs.length > 40) {
    store.activityLogs = store.activityLogs.slice(0, 40);
  }
}

export const localAdapter = {
  async getAdminStore(): Promise<StorefrontData> {
    return ensureStore();
  },

  async getPublicStorefront(): Promise<StorefrontData> {
    const store = ensureStore();
    const activeCatIds = new Set(store.categories.filter((c) => c.isActive).map((c) => c.id));
    return {
      ...store,
      settings: {
        ...store.settings,
        logoUrl: assetUrl(store.settings.logoUrl),
        logoLightUrl: assetUrl(store.settings.logoLightUrl),
        heroImageUrl: assetUrl(store.settings.heroImageUrl),
        homeBannerImageUrl: assetUrl(store.settings.homeBannerImageUrl),
        breakfastCoverImageUrl: assetUrl(store.settings.breakfastCoverImageUrl),
        drinksCoverImageUrl: assetUrl(store.settings.drinksCoverImageUrl),
        visitBannerImageUrl: assetUrl(store.settings.visitBannerImageUrl),
      },
      panels: {
        brand_story: {
          ...store.panels.brand_story,
          imageUrl: assetUrl(store.panels.brand_story.imageUrl),
        },
        coffee_experience: {
          ...store.panels.coffee_experience,
          imageUrl: assetUrl(store.panels.coffee_experience.imageUrl),
        },
      },
      categories: store.categories
        .filter((c) => c.isActive)
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((c) => ({ ...c, imageUrl: assetUrl(c.imageUrl) })),
      products: store.products
        .filter((p) => p.availability !== "hidden" && activeCatIds.has(p.categoryId))
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((p) => ({ ...p, imageUrl: assetUrl(p.imageUrl) })),
      extras: store.extras
        .filter((e) => e.isActive)
        .sort((a, b) => a.sortOrder - b.sortOrder),
      insidePosts: store.insidePosts
        .filter((post) => post.isActive)
        .sort((a, b) => Number(b.isPinned) - Number(a.isPinned) || a.sortOrder - b.sortOrder)
        .map((post) => ({ ...post, imageUrl: assetUrl(post.imageUrl) })),
    };
  },

  async createProduct(input: Omit<Product, "id" | "createdAt" | "updatedAt">): Promise<Product> {
    return withWriteLock((store) => {
      const id = `prod-${crypto.randomUUID().slice(0, 8)}`;
      const now = new Date().toISOString();
      const uniqueSlug = store.products.some((p) => p.slug === input.slug)
        ? `${input.slug}-${id.slice(-4)}`
        : input.slug;
      const prod: Product = {
        ...input,
        id,
        slug: uniqueSlug,
        options: (input.options || []).map((o, i) => ({
          ...o,
          id: o.id || `${id}-opt-${i + 1}`,
          productId: id,
          sortOrder: i + 1,
        })),
        sortOrder: input.sortOrder || store.products.length + 1,
        createdAt: now,
        updatedAt: now,
      };
      store.products.push(prod);
      pushLog(store, "Created product", "product", prod.name);
      return prod;
    });
  },

  async updateProduct(
    id: string,
    input: Partial<Omit<Product, "id" | "createdAt" | "updatedAt">>
  ): Promise<Product | null> {
    return withWriteLock((store) => {
      const idx = store.products.findIndex((p) => p.id === id);
      if (idx === -1) return null;
      const existing = store.products[idx];
      const nextSlug =
        input.slug && input.slug !== existing.slug
          ? store.products.some((p) => p.id !== id && p.slug === input.slug)
            ? `${input.slug}-${id.slice(-4)}`
            : input.slug
          : existing.slug;
      const updated: Product = {
        ...existing,
        ...input,
        id,
        slug: nextSlug,
        options: input.options
          ? input.options.map((o, i) => ({
              ...o,
              id: o.id || `${id}-opt-${i + 1}`,
              productId: id,
              sortOrder: i + 1,
            }))
          : existing.options,
        updatedAt: new Date().toISOString(),
      };
      store.products[idx] = updated;
      pushLog(store, "Updated product", "product", updated.name);
      return updated;
    });
  },

  async deleteProduct(id: string): Promise<boolean> {
    return withWriteLock((store) => {
      const target = store.products.find((p) => p.id === id);
      if (!target) return false;
      store.products = store.products.filter((p) => p.id !== id);
      pushLog(store, "Deleted product", "product", target.name);
      return true;
    });
  },

  async duplicateProduct(id: string): Promise<Product | null> {
    return withWriteLock((store) => {
      const src = store.products.find((p) => p.id === id);
      if (!src) return null;
      const newId = `prod-${crypto.randomUUID().slice(0, 8)}`;
      const now = new Date().toISOString();
      const copy: Product = {
        ...src,
        id: newId,
        name: `${src.name} (Copy)`,
        slug: `${src.slug}-copy-${newId.slice(-4)}`,
        options: src.options.map((o, i) => ({
          ...o,
          id: `${newId}-opt-${i + 1}`,
          productId: newId,
        })),
        sortOrder: src.sortOrder + 1,
        createdAt: now,
        updatedAt: now,
      };
      store.products.push(copy);
      pushLog(store, "Duplicated product", "product", copy.name);
      return copy;
    });
  },

  async createCategory(input: Omit<Category, "id" | "createdAt" | "updatedAt">): Promise<Category> {
    return withWriteLock((store) => {
      const id = `cat-${crypto.randomUUID().slice(0, 8)}`;
      const now = new Date().toISOString();
      const cat: Category = {
        ...input,
        id,
        slug: store.categories.some((c) => c.slug === input.slug)
          ? `${input.slug}-${id.slice(-4)}`
          : input.slug,
        createdAt: now,
        updatedAt: now,
      };
      store.categories.push(cat);
      pushLog(store, "Created category", "category", cat.name);
      return cat;
    });
  },

  async updateCategory(
    id: string,
    input: Partial<Omit<Category, "id" | "createdAt" | "updatedAt">>
  ): Promise<Category | null> {
    return withWriteLock((store) => {
      const idx = store.categories.findIndex((c) => c.id === id);
      if (idx === -1) return null;
      const updated: Category = {
        ...store.categories[idx],
        ...input,
        id,
        updatedAt: new Date().toISOString(),
      };
      store.categories[idx] = updated;
      pushLog(store, "Updated category", "category", updated.name);
      return updated;
    });
  },

  async deleteCategory(id: string): Promise<{ deleted: boolean; reason?: string }> {
    return withWriteLock((store) => {
      const hasProducts = store.products.some((p) => p.categoryId === id);
      if (hasProducts) {
        return {
          deleted: false,
          reason: "Move or delete products in this category before removing it.",
        };
      }
      const target = store.categories.find((c) => c.id === id);
      if (!target) return { deleted: false, reason: "Category not found." };
      store.categories = store.categories.filter((c) => c.id !== id);
      pushLog(store, "Deleted category", "category", target.name);
      return { deleted: true };
    });
  },

  async createExtra(input: Omit<ProductExtra, "id">): Promise<ProductExtra> {
    return withWriteLock((store) => {
      const extra: ProductExtra = {
        ...input,
        id: `ext-${crypto.randomUUID().slice(0, 8)}`,
      };
      store.extras.push(extra);
      pushLog(store, "Created cup extra", "extra", extra.name);
      return extra;
    });
  },

  async updateExtra(id: string, input: Partial<Omit<ProductExtra, "id">>): Promise<ProductExtra | null> {
    return withWriteLock((store) => {
      const idx = store.extras.findIndex((e) => e.id === id);
      if (idx === -1) return null;
      store.extras[idx] = { ...store.extras[idx], ...input, id };
      pushLog(store, "Updated cup extra", "extra", store.extras[idx].name);
      return store.extras[idx];
    });
  },

  async deleteExtra(id: string): Promise<boolean> {
    return withWriteLock((store) => {
      const target = store.extras.find((e) => e.id === id);
      if (!target) return false;
      store.extras = store.extras.filter((e) => e.id !== id);
      pushLog(store, "Deleted cup extra", "extra", target.name);
      return true;
    });
  },

  async createInsidePost(
    input: Omit<InsidePost, "id" | "createdAt" | "updatedAt">
  ): Promise<InsidePost> {
    return withWriteLock((store) => {
      const now = new Date().toISOString();
      const post: InsidePost = {
        ...input,
        id: `post-${crypto.randomUUID().slice(0, 8)}`,
        sortOrder: input.sortOrder || store.insidePosts.length + 1,
        createdAt: now,
        updatedAt: now,
      };
      store.insidePosts.unshift(post);
      pushLog(store, "Published Inside MAX DAILY post", "inside_post", post.title);
      return post;
    });
  },

  async updateInsidePost(
    id: string,
    input: Partial<Omit<InsidePost, "id" | "createdAt" | "updatedAt">>
  ): Promise<InsidePost | null> {
    return withWriteLock((store) => {
      const idx = store.insidePosts.findIndex((p) => p.id === id);
      if (idx === -1) return null;
      const updated: InsidePost = {
        ...store.insidePosts[idx],
        ...input,
        id,
        updatedAt: new Date().toISOString(),
      };
      store.insidePosts[idx] = updated;
      pushLog(store, "Updated Inside MAX DAILY post", "inside_post", updated.title);
      return updated;
    });
  },

  async deleteInsidePost(id: string): Promise<boolean> {
    return withWriteLock((store) => {
      const target = store.insidePosts.find((p) => p.id === id);
      if (!target) return false;
      store.insidePosts = store.insidePosts.filter((p) => p.id !== id);
      pushLog(store, "Removed Inside MAX DAILY post", "inside_post", target.title);
      return true;
    });
  },

  async updateSettings(input: Partial<WebsiteSettings>): Promise<WebsiteSettings> {
    return withWriteLock((store) => {
      store.settings = {
        ...store.settings,
        ...input,
        updatedAt: new Date().toISOString(),
      };
      pushLog(store, "Updated website & brand settings", "settings", store.settings.brandName);
      return store.settings;
    });
  },

  async updatePanel(input: ContentPanel): Promise<ContentPanel> {
    return withWriteLock((store) => {
      const updated: ContentPanel = {
        ...input,
        updatedAt: new Date().toISOString(),
      };
      store.panels[input.id] = updated;
      pushLog(store, "Updated story/experience panel", "panel", updated.title);
      return updated;
    });
  },

  async uploadMedia(fileName: string, buffer: Buffer, _mimeType?: string): Promise<string> {
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    const ext = path.extname(fileName).toLowerCase() || ".webp";
    const base =
      path
        .basename(fileName, ext)
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 48) || "asset";
    const safeName = `${base}-${Date.now().toString(36)}${ext}`;
    fs.writeFileSync(path.join(uploadsDir, safeName), buffer);
    await withWriteLock((store) => {
      pushLog(store, "Uploaded WebP media asset", "upload", safeName);
    });
    return `/uploads/${safeName}`;
  },
};
