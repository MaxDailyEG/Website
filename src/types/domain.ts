export type MenuSectionType = "breakfast" | "drinks";

export type InsidePostTag =
  | "News"
  | "New Drop"
  | "Atmosphere"
  | "Behind the Bar"
  | "Community";

export interface Category {
  id: string;
  name: string;
  nameAr?: string;
  slug: string;
  menuType: MenuSectionType;
  description: string;
  imageUrl: string;
  iconSlug: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductOption {
  id: string;
  productId: string;
  name: string;
  optionType: "size" | "temperature" | "flavor" | "chocolate" | "milk" | "note";
  priceAdjustment: number | null;
  explicitPrice: number | null;
  isRequired: boolean;
  sortOrder: number;
}

export interface Product {
  id: string;
  categoryId: string;
  name: string;
  nameAr?: string;
  slug: string;
  description: string;
  subtitleNote?: string;
  price: number;
  secondaryPrice: number | null;
  priceLabel?: string;
  currency: string;
  imageUrl: string;
  gallery: string[];
  ingredients: string[];
  allergens: string[];
  options: ProductOption[];
  availability: "available" | "sold_out" | "hidden";
  isFeatured: boolean;
  badge?: string;
  sortOrder: number;
  requiresVerification?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductExtra {
  id: string;
  name: string;
  categoryGroup: "espresso" | "milk" | "syrup" | "topping" | "side";
  applicableTo: MenuSectionType;
  price: number | null;
  isActive: boolean;
  sortOrder: number;
}

export interface InsidePost {
  id: string;
  title: string;
  tag: InsidePostTag;
  caption: string;
  imageUrl: string;
  publishedAt: string;
  ctaLabel?: string;
  ctaHref?: string;
  isPinned: boolean;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ContentPanel {
  id: "brand_story" | "coffee_experience";
  eyebrow: string;
  title: string;
  quote: string;
  body: string;
  highlights: string[];
  imageUrl: string;
  ctaLabel: string;
  ctaHref: string;
  updatedAt: string;
}

export interface WebsiteSettings {
  brandName: string;
  brandWordmarkTop: string;
  brandWordmarkBottom: string;
  taglinePrimary: string;
  taglineBreakfast: string;
  sloganPrimary: string;
  sloganSecondary: string;
  establishedText: string;
  currency: string;
  logoUrl: string;
  logoLightUrl: string;
  heroImageUrl: string;

  // Intro & Home Controls
  introEnabled: boolean;
  introDurationMs: number;
  introEyebrow: string;
  introHeadline: string;
  introSubheadline: string;
  introCtaLabel: string;

  homeHeroTitle: string;
  homeHeroSubtitle: string;
  homeBannerImageUrl: string;
  insideSectionEyebrow: string;
  insideSectionTitle: string;
  insideSectionSubtitle: string;
  breakfastCoverTitle: string;
  breakfastCoverSubtitle: string;
  breakfastCoverImageUrl: string;
  breakfastFooterNote: string;
  drinksCoverTitle: string;
  drinksCoverSubtitle: string;
  drinksCoverImageUrl: string;

  // Social Hub & Visit Info
  instagramUrl: string;
  instagramHandle: string;
  facebookUrl: string;
  facebookHandle: string;
  tiktokUrl: string;
  tiktokHandle: string;
  googleMapsUrl: string;
  googleReviewsUrl: string;
  googlePlaceId: string;
  whatsappUrl: string;
  whatsappNumber: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  openingHours: string;
  wifiNetwork: string;
  wifiPassword: string;
  socialWelcomeTitle: string;
  socialWelcomeBody: string;
  visitBannerImageUrl: string;
  businessInfoVerified: boolean;

  // Analytics
  ga4MeasurementId: string;
  gtmContainerId: string;
  clarityProjectId: string;
  updatedAt: string;
}

export interface ActivityLogEntry {
  id: string;
  action: string;
  entityType:
    | "product"
    | "category"
    | "extra"
    | "inside_post"
    | "settings"
    | "panel"
    | "upload";
  entityName: string;
  timestamp: string;
}

export interface StorefrontData {
  settings: WebsiteSettings;
  categories: Category[];
  products: Product[];
  extras: ProductExtra[];
  insidePosts: InsidePost[];
  panels: Record<"brand_story" | "coffee_experience", ContentPanel>;
  activityLogs: ActivityLogEntry[];
  storageAdapter: "local" | "supabase";
}
