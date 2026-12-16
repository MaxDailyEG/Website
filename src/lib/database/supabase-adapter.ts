import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createInitialStorefrontData } from "@/data/seed";
import type {
  Category,
  ContentPanel,
  InsidePost,
  Product,
  ProductExtra,
  StorefrontData,
  WebsiteSettings,
} from "@/types/domain";

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_URL.startsWith("http") &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      process.env.SUPABASE_SERVICE_ROLE_KEY.length > 15
  );
}

function getServiceClient(): SupabaseClient {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );
}

export const supabaseAdapter = {
  async ensureSeeded(sb: SupabaseClient): Promise<void> {
    const { count } = await sb.from("categories").select("*", { count: "exact", head: true });
    if (count && count > 0) return;

    const defaults = createInitialStorefrontData("supabase");
    let seed = defaults;
    try {
      const snapPath = path.join(process.cwd(), "src", "data", "published-store.json");
      if (fs.existsSync(snapPath)) {
        const snap = JSON.parse(fs.readFileSync(snapPath, "utf8")) as Partial<StorefrontData>;
        seed = {
          ...defaults,
          settings: snap.settings ? { ...defaults.settings, ...snap.settings } : defaults.settings,
          panels: snap.panels || defaults.panels,
          categories: Array.isArray(snap.categories) ? snap.categories : defaults.categories,
          products: Array.isArray(snap.products) ? snap.products : defaults.products,
          extras: Array.isArray(snap.extras) ? snap.extras : defaults.extras,
          insidePosts: Array.isArray(snap.insidePosts) ? snap.insidePosts : defaults.insidePosts,
          storageAdapter: "supabase",
        };
      }
    } catch {
      seed = defaults;
    }
    await sb.from("website_settings").upsert({
      setting_key: "main",
      setting_value: seed.settings,
    });
    await sb.from("categories").upsert(
      seed.categories.map((c) => ({
        id: c.id,
        name: c.name,
        name_ar: c.nameAr ?? null,
        slug: c.slug,
        menu_type: c.menuType,
        description: c.description,
        image_url: c.imageUrl,
        icon_slug: c.iconSlug,
        sort_order: c.sortOrder,
        is_active: c.isActive,
      }))
    );
    await sb.from("products").upsert(
      seed.products.map((p) => ({
        id: p.id,
        category_id: p.categoryId,
        name: p.name,
        name_ar: p.nameAr ?? null,
        slug: p.slug,
        description: p.description,
        subtitle_note: p.subtitleNote ?? null,
        price: p.price,
        secondary_price: p.secondaryPrice,
        price_label: p.priceLabel ?? null,
        currency: p.currency,
        image_url: p.imageUrl,
        gallery: p.gallery,
        ingredients: p.ingredients,
        allergens: p.allergens,
        availability: p.availability,
        is_featured: p.isFeatured,
        badge: p.badge ?? null,
        sort_order: p.sortOrder,
        requires_verification: Boolean(p.requiresVerification),
      }))
    );
    const allOpts = seed.products.flatMap((p) =>
      p.options.map((o) => ({
        id: o.id,
        product_id: p.id,
        name: o.name,
        option_type: o.optionType,
        price_adjustment: o.priceAdjustment,
        explicit_price: o.explicitPrice,
        is_required: o.isRequired,
        sort_order: o.sortOrder,
      }))
    );
    if (allOpts.length > 0) {
      await sb.from("product_options").upsert(allOpts);
    }
    await sb.from("product_extras").upsert(
      seed.extras.map((e) => ({
        id: e.id,
        name: e.name,
        category_group: e.categoryGroup,
        applicable_to: e.applicableTo,
        price: e.price,
        is_active: e.isActive,
        sort_order: e.sortOrder,
      }))
    );
    await sb.from("inside_posts").upsert(
      seed.insidePosts.map((post) => ({
        id: post.id,
        title: post.title,
        tag: post.tag,
        caption: post.caption,
        image_url: post.imageUrl,
        published_at: post.publishedAt,
        cta_label: post.ctaLabel ?? null,
        cta_href: post.ctaHref ?? null,
        is_pinned: post.isPinned,
        is_active: post.isActive,
        sort_order: post.sortOrder,
      }))
    );
    await sb.from("content_panels").upsert(
      Object.values(seed.panels).map((p) => ({
        id: p.id,
        eyebrow: p.eyebrow,
        title: p.title,
        quote: p.quote,
        body: p.body,
        highlights: p.highlights,
        image_url: p.imageUrl,
        cta_label: p.ctaLabel,
        cta_href: p.ctaHref,
      }))
    );
  },

  async log(sb: SupabaseClient, action: string, entityType: string, entityName: string) {
    await sb.from("activity_logs").insert({
      id: `log-${crypto.randomUUID().slice(0, 8)}`,
      action,
      entity_type: entityType,
      entity_name: entityName,
    });
  },

  async getAdminStore(): Promise<StorefrontData> {
    const sb = getServiceClient();
    await this.ensureSeeded(sb);
    const fallback = createInitialStorefrontData("supabase");

    const [
      settingsRes,
      catsRes,
      prodsRes,
      optsRes,
      extrasRes,
      postsRes,
      panelsRes,
      logsRes,
    ] = await Promise.all([
      sb.from("website_settings").select("*").eq("setting_key", "main").maybeSingle(),
      sb.from("categories").select("*").order("sort_order", { ascending: true }),
      sb.from("products").select("*").order("sort_order", { ascending: true }),
      sb.from("product_options").select("*").order("sort_order", { ascending: true }),
      sb.from("product_extras").select("*").order("sort_order", { ascending: true }),
      sb
        .from("inside_posts")
        .select("*")
        .order("is_pinned", { ascending: false })
        .order("sort_order", { ascending: true }),
      sb.from("content_panels").select("*"),
      sb.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(40),
    ]);

    const optsByProd = new Map<string, Product["options"]>();
    for (const o of optsRes.data || []) {
      const list = optsByProd.get(o.product_id) || [];
      list.push({
        id: o.id,
        productId: o.product_id,
        name: o.name,
        optionType: o.option_type,
        priceAdjustment: o.price_adjustment !== null ? Number(o.price_adjustment) : null,
        explicitPrice: o.explicit_price !== null ? Number(o.explicit_price) : null,
        isRequired: Boolean(o.is_required),
        sortOrder: o.sort_order,
      });
      optsByProd.set(o.product_id, list);
    }

    const panels = { ...fallback.panels };
    for (const p of panelsRes.data || []) {
      if (p.id === "brand_story" || p.id === "coffee_experience") {
        panels[p.id as "brand_story" | "coffee_experience"] = {
          id: p.id,
          eyebrow: p.eyebrow,
          title: p.title,
          quote: p.quote,
          body: p.body,
          highlights: Array.isArray(p.highlights) ? p.highlights : [],
          imageUrl: p.image_url,
          ctaLabel: p.cta_label,
          ctaHref: p.cta_href,
          updatedAt: p.updated_at,
        };
      }
    }

    return {
      settings: {
        ...fallback.settings,
        ...((settingsRes.data?.setting_value as Partial<WebsiteSettings>) || {}),
      },
      categories: (catsRes.data || []).map((c) => ({
        id: c.id,
        name: c.name,
        nameAr: c.name_ar ?? undefined,
        slug: c.slug,
        menuType: c.menu_type,
        description: c.description,
        imageUrl: c.image_url,
        iconSlug: c.icon_slug,
        sortOrder: c.sort_order,
        isActive: c.is_active,
        createdAt: c.created_at,
        updatedAt: c.updated_at,
      })),
      products: (prodsRes.data || []).map((p) => ({
        id: p.id,
        categoryId: p.category_id,
        name: p.name,
        nameAr: p.name_ar ?? undefined,
        slug: p.slug,
        description: p.description,
        subtitleNote: p.subtitle_note ?? undefined,
        price: Number(p.price),
        secondaryPrice: p.secondary_price !== null ? Number(p.secondary_price) : null,
        priceLabel: p.price_label ?? undefined,
        currency: p.currency,
        imageUrl: p.image_url,
        gallery: Array.isArray(p.gallery) ? p.gallery : [],
        ingredients: Array.isArray(p.ingredients) ? p.ingredients : [],
        allergens: Array.isArray(p.allergens) ? p.allergens : [],
        options: optsByProd.get(p.id) || [],
        availability: p.availability,
        isFeatured: Boolean(p.is_featured),
        badge: p.badge ?? undefined,
        sortOrder: p.sort_order,
        requiresVerification: Boolean(p.requires_verification),
        createdAt: p.created_at,
        updatedAt: p.updated_at,
      })),
      extras: (extrasRes.data || []).map((e) => ({
        id: e.id,
        name: e.name,
        categoryGroup: e.category_group,
        applicableTo: e.applicable_to,
        price: e.price !== null ? Number(e.price) : null,
        isActive: Boolean(e.is_active),
        sortOrder: e.sort_order,
      })),
      insidePosts: (postsRes.data || []).map((post) => ({
        id: post.id,
        title: post.title,
        tag: post.tag,
        caption: post.caption,
        imageUrl: post.image_url,
        publishedAt: post.published_at,
        ctaLabel: post.cta_label ?? undefined,
        ctaHref: post.cta_href ?? undefined,
        isPinned: Boolean(post.is_pinned),
        isActive: Boolean(post.is_active),
        sortOrder: post.sort_order,
        createdAt: post.created_at,
        updatedAt: post.updated_at,
      })),
      panels,
      activityLogs: (logsRes.data || []).map((l) => ({
        id: l.id,
        action: l.action,
        entityType: l.entity_type,
        entityName: l.entity_name,
        timestamp: l.created_at,
      })),
      storageAdapter: "supabase",
    };
  },

  async getPublicStorefront(): Promise<StorefrontData> {
    const store = await this.getAdminStore();
    const activeCatIds = new Set(store.categories.filter((c) => c.isActive).map((c) => c.id));
    return {
      ...store,
      categories: store.categories.filter((c) => c.isActive),
      products: store.products.filter(
        (p) => p.availability !== "hidden" && activeCatIds.has(p.categoryId)
      ),
      extras: store.extras.filter((e) => e.isActive),
      insidePosts: store.insidePosts
        .filter((post) => post.isActive)
        .sort((a, b) => Number(b.isPinned) - Number(a.isPinned) || a.sortOrder - b.sortOrder),
    };
  },

  async createProduct(input: Omit<Product, "id" | "createdAt" | "updatedAt">): Promise<Product> {
    const sb = getServiceClient();
    const id = `prod-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    await sb.from("products").insert({
      id,
      category_id: input.categoryId,
      name: input.name,
      name_ar: input.nameAr ?? null,
      slug: input.slug,
      description: input.description,
      subtitle_note: input.subtitleNote ?? null,
      price: input.price,
      secondary_price: input.secondaryPrice,
      price_label: input.priceLabel ?? null,
      currency: input.currency,
      image_url: input.imageUrl,
      gallery: input.gallery,
      ingredients: input.ingredients,
      allergens: input.allergens,
      availability: input.availability,
      is_featured: input.isFeatured,
      badge: input.badge ?? null,
      sort_order: input.sortOrder,
      requires_verification: Boolean(input.requiresVerification),
    });
    if (input.options?.length) {
      await sb.from("product_options").insert(
        input.options.map((o, i) => ({
          id: `${id}-opt-${i + 1}`,
          product_id: id,
          name: o.name,
          option_type: o.optionType,
          price_adjustment: o.priceAdjustment,
          explicit_price: o.explicitPrice,
          is_required: o.isRequired,
          sort_order: i + 1,
        }))
      );
    }
    await this.log(sb, "Created product", "product", input.name);
    return { ...input, id, createdAt: now, updatedAt: now };
  },

  async updateProduct(
    id: string,
    input: Partial<Omit<Product, "id" | "createdAt" | "updatedAt">>
  ): Promise<Product | null> {
    const sb = getServiceClient();
    const store = await this.getAdminStore();
    const existing = store.products.find((p) => p.id === id);
    if (!existing) return null;
    const merged: Product = { ...existing, ...input, id, updatedAt: new Date().toISOString() };
    await sb
      .from("products")
      .update({
        category_id: merged.categoryId,
        name: merged.name,
        name_ar: merged.nameAr ?? null,
        slug: merged.slug,
        description: merged.description,
        subtitle_note: merged.subtitleNote ?? null,
        price: merged.price,
        secondary_price: merged.secondaryPrice,
        price_label: merged.priceLabel ?? null,
        currency: merged.currency,
        image_url: merged.imageUrl,
        gallery: merged.gallery,
        ingredients: merged.ingredients,
        allergens: merged.allergens,
        availability: merged.availability,
        is_featured: merged.isFeatured,
        badge: merged.badge ?? null,
        sort_order: merged.sortOrder,
        requires_verification: Boolean(merged.requiresVerification),
      })
      .eq("id", id);
    if (input.options) {
      await sb.from("product_options").delete().eq("product_id", id);
      if (input.options.length > 0) {
        await sb.from("product_options").insert(
          input.options.map((o, i) => ({
            id: `${id}-opt-${i + 1}`,
            product_id: id,
            name: o.name,
            option_type: o.optionType,
            price_adjustment: o.priceAdjustment,
            explicit_price: o.explicitPrice,
            is_required: o.isRequired,
            sort_order: i + 1,
          }))
        );
      }
    }
    await this.log(sb, "Updated product", "product", merged.name);
    return merged;
  },

  async deleteProduct(id: string): Promise<boolean> {
    const sb = getServiceClient();
    const { error } = await sb.from("products").delete().eq("id", id);
    if (!error) await this.log(sb, "Deleted product", "product", id);
    return !error;
  },

  async duplicateProduct(id: string): Promise<Product | null> {
    const store = await this.getAdminStore();
    const src = store.products.find((p) => p.id === id);
    if (!src) return null;
    const suffix = crypto.randomUUID().slice(0, 4);
    return this.createProduct({
      ...src,
      name: `${src.name} (Copy)`,
      slug: `${src.slug}-copy-${suffix}`,
    });
  },

  async createCategory(input: Omit<Category, "id" | "createdAt" | "updatedAt">): Promise<Category> {
    const sb = getServiceClient();
    const id = `cat-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    await sb.from("categories").insert({
      id,
      name: input.name,
      name_ar: input.nameAr ?? null,
      slug: input.slug,
      menu_type: input.menuType,
      description: input.description,
      image_url: input.imageUrl,
      icon_slug: input.iconSlug,
      sort_order: input.sortOrder,
      is_active: input.isActive,
    });
    await this.log(sb, "Created category", "category", input.name);
    return { ...input, id, createdAt: now, updatedAt: now };
  },

  async updateCategory(
    id: string,
    input: Partial<Omit<Category, "id" | "createdAt" | "updatedAt">>
  ): Promise<Category | null> {
    const sb = getServiceClient();
    const store = await this.getAdminStore();
    const existing = store.categories.find((c) => c.id === id);
    if (!existing) return null;
    const merged: Category = { ...existing, ...input, id, updatedAt: new Date().toISOString() };
    await sb
      .from("categories")
      .update({
        name: merged.name,
        name_ar: merged.nameAr ?? null,
        slug: merged.slug,
        menu_type: merged.menuType,
        description: merged.description,
        image_url: merged.imageUrl,
        icon_slug: merged.iconSlug,
        sort_order: merged.sortOrder,
        is_active: merged.isActive,
      })
      .eq("id", id);
    await this.log(sb, "Updated category", "category", merged.name);
    return merged;
  },

  async deleteCategory(id: string): Promise<{ deleted: boolean; reason?: string }> {
    const sb = getServiceClient();
    const { count } = await sb
      .from("products")
      .select("*", { count: "exact", head: true })
      .eq("category_id", id);
    if (count && count > 0) {
      return { deleted: false, reason: "Move or delete products in this category before removing it." };
    }
    const { error } = await sb.from("categories").delete().eq("id", id);
    if (error) return { deleted: false, reason: error.message };
    await this.log(sb, "Deleted category", "category", id);
    return { deleted: true };
  },

  async createExtra(input: Omit<ProductExtra, "id">): Promise<ProductExtra> {
    const sb = getServiceClient();
    const id = `ext-${crypto.randomUUID().slice(0, 8)}`;
    await sb.from("product_extras").insert({
      id,
      name: input.name,
      category_group: input.categoryGroup,
      applicable_to: input.applicableTo,
      price: input.price,
      is_active: input.isActive,
      sort_order: input.sortOrder,
    });
    await this.log(sb, "Created cup extra", "extra", input.name);
    return { ...input, id };
  },

  async updateExtra(id: string, input: Partial<Omit<ProductExtra, "id">>): Promise<ProductExtra | null> {
    const sb = getServiceClient();
    const store = await this.getAdminStore();
    const existing = store.extras.find((e) => e.id === id);
    if (!existing) return null;
    const merged: ProductExtra = { ...existing, ...input, id };
    await sb
      .from("product_extras")
      .update({
        name: merged.name,
        category_group: merged.categoryGroup,
        applicable_to: merged.applicableTo,
        price: merged.price,
        is_active: merged.isActive,
        sort_order: merged.sortOrder,
      })
      .eq("id", id);
    await this.log(sb, "Updated cup extra", "extra", merged.name);
    return merged;
  },

  async deleteExtra(id: string): Promise<boolean> {
    const sb = getServiceClient();
    const { error } = await sb.from("product_extras").delete().eq("id", id);
    return !error;
  },

  async createInsidePost(
    input: Omit<InsidePost, "id" | "createdAt" | "updatedAt">
  ): Promise<InsidePost> {
    const sb = getServiceClient();
    const id = `post-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    await sb.from("inside_posts").insert({
      id,
      title: input.title,
      tag: input.tag,
      caption: input.caption,
      image_url: input.imageUrl,
      published_at: input.publishedAt,
      cta_label: input.ctaLabel ?? null,
      cta_href: input.ctaHref ?? null,
      is_pinned: input.isPinned,
      is_active: input.isActive,
      sort_order: input.sortOrder,
    });
    await this.log(sb, "Published Inside MAX DAILY post", "inside_post", input.title);
    return { ...input, id, createdAt: now, updatedAt: now };
  },

  async updateInsidePost(
    id: string,
    input: Partial<Omit<InsidePost, "id" | "createdAt" | "updatedAt">>
  ): Promise<InsidePost | null> {
    const sb = getServiceClient();
    const store = await this.getAdminStore();
    const existing = store.insidePosts.find((p) => p.id === id);
    if (!existing) return null;
    const merged: InsidePost = {
      ...existing,
      ...input,
      id,
      updatedAt: new Date().toISOString(),
    };
    await sb
      .from("inside_posts")
      .update({
        title: merged.title,
        tag: merged.tag,
        caption: merged.caption,
        image_url: merged.imageUrl,
        published_at: merged.publishedAt,
        cta_label: merged.ctaLabel ?? null,
        cta_href: merged.ctaHref ?? null,
        is_pinned: merged.isPinned,
        is_active: merged.isActive,
        sort_order: merged.sortOrder,
      })
      .eq("id", id);
    await this.log(sb, "Updated Inside MAX DAILY post", "inside_post", merged.title);
    return merged;
  },

  async deleteInsidePost(id: string): Promise<boolean> {
    const sb = getServiceClient();
    const { error } = await sb.from("inside_posts").delete().eq("id", id);
    if (!error) await this.log(sb, "Removed Inside MAX DAILY post", "inside_post", id);
    return !error;
  },

  async updateSettings(input: Partial<WebsiteSettings>): Promise<WebsiteSettings> {
    const sb = getServiceClient();
    const store = await this.getAdminStore();
    const merged: WebsiteSettings = {
      ...store.settings,
      ...input,
      updatedAt: new Date().toISOString(),
    };
    await sb.from("website_settings").upsert(
      { setting_key: "main", setting_value: merged },
      { onConflict: "setting_key" }
    );
    await this.log(sb, "Updated website & brand settings", "settings", merged.brandName);
    return merged;
  },

  async updatePanel(input: ContentPanel): Promise<ContentPanel> {
    const sb = getServiceClient();
    const updated: ContentPanel = { ...input, updatedAt: new Date().toISOString() };
    await sb.from("content_panels").upsert({
      id: updated.id,
      eyebrow: updated.eyebrow,
      title: updated.title,
      quote: updated.quote,
      body: updated.body,
      highlights: updated.highlights,
      image_url: updated.imageUrl,
      cta_label: updated.ctaLabel,
      cta_href: updated.ctaHref,
    });
    await this.log(sb, "Updated story/experience panel", "panel", updated.title);
    return updated;
  },

  async uploadMedia(fileName: string, buffer: Buffer, mimeType: string): Promise<string> {
    const sb = getServiceClient();
    const bucket = process.env.SUPABASE_STORAGE_BUCKET || "max-daily-media";
    const safeName = `uploads/${Date.now().toString(36)}-${fileName.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
    const { error } = await sb.storage.from(bucket).upload(safeName, buffer, {
      contentType: mimeType,
      upsert: false,
    });
    if (error) throw new Error(error.message);
    const { data } = sb.storage.from(bucket).getPublicUrl(safeName);
    await this.log(sb, "Uploaded WebP media asset", "upload", safeName);
    return data.publicUrl;
  },
};
