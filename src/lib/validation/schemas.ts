import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Valid admin email is required"),
  password: z.string().min(4, "Password is required"),
});

export const productOptionSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1).max(80),
  optionType: z.enum(["size", "temperature", "flavor", "chocolate", "milk", "note"]),
  priceAdjustment: z.number().nullable().optional(),
  explicitPrice: z.number().nonnegative().nullable().optional(),
  isRequired: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
});

export const productInputSchema = z.object({
  categoryId: z.string().trim().min(1),
  name: z.string().trim().min(1, "Product name is required").max(120),
  nameAr: z.string().trim().max(120).optional(),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(140)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only"),
  description: z.string().trim().max(600).default(""),
  subtitleNote: z.string().trim().max(200).optional(),
  price: z.number().nonnegative("Price must be 0 or greater"),
  secondaryPrice: z.number().nonnegative().nullable().optional(),
  priceLabel: z.string().trim().max(80).optional(),
  currency: z.string().trim().min(1).max(10).default("EGP"),
  imageUrl: z.string().trim().max(500).default(""),
  gallery: z.array(z.string().trim()).default([]),
  ingredients: z.array(z.string().trim()).default([]),
  allergens: z.array(z.string().trim()).default([]),
  options: z.array(productOptionSchema).default([]),
  availability: z.enum(["available", "sold_out", "hidden"]).default("available"),
  isFeatured: z.boolean().default(false),
  badge: z.string().trim().max(50).optional(),
  sortOrder: z.number().int().default(0),
  requiresVerification: z.boolean().optional(),
});

export const categoryInputSchema = z.object({
  name: z.string().trim().min(1).max(100),
  nameAr: z.string().trim().max(100).optional(),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
  menuType: z.enum(["breakfast", "drinks"]),
  description: z.string().trim().max(400).default(""),
  imageUrl: z.string().trim().max(500).default(""),
  iconSlug: z.string().trim().max(80).default("cat-hot-drinks"),
  sortOrder: z.number().int().default(0),
  isActive: z.boolean().default(true),
});

export const extraInputSchema = z.object({
  name: z.string().trim().min(1).max(100),
  categoryGroup: z.enum(["espresso", "milk", "syrup", "topping", "side"]).default("topping"),
  applicableTo: z.enum(["breakfast", "drinks"]).default("drinks"),
  price: z.number().nonnegative().nullable().default(null),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});

export const insidePostInputSchema = z.object({
  title: z.string().trim().min(1, "Post title is required").max(160),
  tag: z.enum(["News", "New Drop", "Atmosphere", "Behind the Bar", "Community"]).default("News"),
  caption: z.string().trim().min(1, "Caption is required").max(800),
  imageUrl: z.string().trim().min(1, "WebP photo is required").max(500),
  publishedAt: z.string().trim().min(1).max(40),
  ctaLabel: z.string().trim().max(80).optional(),
  ctaHref: z.string().trim().max(300).optional(),
  isPinned: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});

export const panelInputSchema = z.object({
  id: z.enum(["brand_story", "coffee_experience"]),
  eyebrow: z.string().trim().max(100),
  title: z.string().trim().min(1).max(160),
  quote: z.string().trim().max(200).default(""),
  body: z.string().trim().max(1200),
  highlights: z.array(z.string().trim().max(160)).default([]),
  imageUrl: z.string().trim().max(500).default(""),
  ctaLabel: z.string().trim().max(80).default("Explore Menu"),
  ctaHref: z.string().trim().max(300).default("/menu"),
});

export const settingsInputSchema = z.object({
  brandName: z.string().trim().min(1).max(80),
  brandWordmarkTop: z.string().trim().min(1).max(40),
  brandWordmarkBottom: z.string().trim().min(1).max(40),
  taglinePrimary: z.string().trim().max(160),
  taglineBreakfast: z.string().trim().max(160),
  sloganPrimary: z.string().trim().max(160),
  sloganSecondary: z.string().trim().max(160),
  establishedText: z.string().trim().max(60),
  currency: z.string().trim().min(1).max(10),
  logoUrl: z.string().trim().max(500),
  logoLightUrl: z.string().trim().max(500),
  heroImageUrl: z.string().trim().max(500),
  introEnabled: z.boolean(),
  introDurationMs: z.number().int().min(1000).max(6000),
  introEyebrow: z.string().trim().max(140),
  introHeadline: z.string().trim().max(160),
  introSubheadline: z.string().trim().max(160),
  introCtaLabel: z.string().trim().max(80),
  homeHeroTitle: z.string().trim().max(180),
  homeHeroSubtitle: z.string().trim().max(400),
  homeBannerImageUrl: z.string().trim().max(500),
  insideSectionEyebrow: z.string().trim().max(80),
  insideSectionTitle: z.string().trim().max(160),
  insideSectionSubtitle: z.string().trim().max(320),
  breakfastCoverTitle: z.string().trim().max(120),
  breakfastCoverSubtitle: z.string().trim().max(220),
  breakfastCoverImageUrl: z.string().trim().max(500),
  breakfastFooterNote: z.string().trim().max(240),
  drinksCoverTitle: z.string().trim().max(120),
  drinksCoverSubtitle: z.string().trim().max(220),
  drinksCoverImageUrl: z.string().trim().max(500),
  instagramUrl: z.string().trim().max(400),
  instagramHandle: z.string().trim().max(120),
  facebookUrl: z.string().trim().max(400),
  facebookHandle: z.string().trim().max(120),
  tiktokUrl: z.string().trim().max(400),
  tiktokHandle: z.string().trim().max(120),
  googleMapsUrl: z.string().trim().max(500),
  googleReviewsUrl: z.string().trim().max(500),
  googlePlaceId: z.string().trim().max(200),
  whatsappUrl: z.string().trim().max(400),
  whatsappNumber: z.string().trim().max(60),
  phone: z.string().trim().max(60),
  addressLine1: z.string().trim().max(240),
  addressLine2: z.string().trim().max(240),
  openingHours: z.string().trim().max(240),
  wifiNetwork: z.string().trim().max(100),
  wifiPassword: z.string().trim().max(100),
  socialWelcomeTitle: z.string().trim().max(160),
  socialWelcomeBody: z.string().trim().max(400),
  visitBannerImageUrl: z.string().trim().max(500),
  businessInfoVerified: z.boolean(),
  ga4MeasurementId: z.string().trim().max(60),
  gtmContainerId: z.string().trim().max(60),
  clarityProjectId: z.string().trim().max(60),
});
