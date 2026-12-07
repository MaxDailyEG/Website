export interface CafeIconMeta {
  slug: string;
  label: string;
  group: "navigation" | "hotspot" | "category" | "social" | "visit";
  path: string;
}

export const CAFE_ICONS: CafeIconMeta[] = [
  { slug: "nav-home", label: "Café Home", group: "navigation", path: "/icons/cafe/nav-home.svg" },
  { slug: "nav-explore", label: "360° Explore", group: "navigation", path: "/icons/cafe/nav-explore.svg" },
  { slug: "nav-menu", label: "Editorial Menu", group: "navigation", path: "/icons/cafe/nav-menu.svg" },
  { slug: "nav-visit", label: "Visit & Map", group: "navigation", path: "/icons/cafe/nav-visit.svg" },

  { slug: "hotspot-menu-board", label: "Digital Menu Board", group: "hotspot", path: "/icons/cafe/hotspot-menu-board.svg" },
  { slug: "hotspot-social-tablet", label: "Social Hub Tablet", group: "hotspot", path: "/icons/cafe/hotspot-social-tablet.svg" },
  { slug: "hotspot-brand-story", label: "Brand Story", group: "hotspot", path: "/icons/cafe/hotspot-brand-story.svg" },
  { slug: "hotspot-coffee-bar", label: "Coffee Craft", group: "hotspot", path: "/icons/cafe/hotspot-coffee-bar.svg" },
  { slug: "hotspot-portal", label: "Explore View", group: "hotspot", path: "/icons/cafe/hotspot-portal.svg" },
  { slug: "hotspot-panorama", label: "360° Panorama", group: "hotspot", path: "/icons/cafe/hotspot-panorama.svg" },

  { slug: "cat-bagels", label: "Bagels & Sourdough", group: "category", path: "/icons/cafe/cat-bagels.svg" },
  { slug: "cat-croissants", label: "Croissants", group: "category", path: "/icons/cafe/cat-croissants.svg" },
  { slug: "cat-salads", label: "Salads", group: "category", path: "/icons/cafe/cat-salads.svg" },
  { slug: "cat-hot-drinks", label: "Hot Drinks", group: "category", path: "/icons/cafe/cat-hot-drinks.svg" },
  { slug: "cat-pour-over", label: "Pour Over V60", group: "category", path: "/icons/cafe/cat-pour-over.svg" },
  { slug: "cat-matcha", label: "Signatures & Matcha", group: "category", path: "/icons/cafe/cat-matcha.svg" },
  { slug: "cat-iced-coffee", label: "Iced Coffee", group: "category", path: "/icons/cafe/cat-iced-coffee.svg" },
  { slug: "cat-soda", label: "Sparkling Soda", group: "category", path: "/icons/cafe/cat-soda.svg" },
  { slug: "cat-refreshers", label: "Refreshers", group: "category", path: "/icons/cafe/cat-refreshers.svg" },
  { slug: "cat-milkshakes", label: "Milkshakes", group: "category", path: "/icons/cafe/cat-milkshakes.svg" },
  { slug: "cat-smoothies", label: "Smoothies", group: "category", path: "/icons/cafe/cat-smoothies.svg" },
  { slug: "cat-desserts", label: "Desserts", group: "category", path: "/icons/cafe/cat-desserts.svg" },
  { slug: "cat-cookies", label: "Bakery & Cookies", group: "category", path: "/icons/cafe/cat-cookies.svg" },
  { slug: "cat-extras", label: "Cup Extras", group: "category", path: "/icons/cafe/cat-extras.svg" },
  { slug: "cat-tea", label: "Fine Tea", group: "category", path: "/icons/cafe/cat-tea.svg" },

  { slug: "social-instagram", label: "Instagram", group: "social", path: "/icons/cafe/social-instagram.svg" },
  { slug: "social-facebook", label: "Facebook", group: "social", path: "/icons/cafe/social-facebook.svg" },
  { slug: "social-whatsapp", label: "WhatsApp", group: "social", path: "/icons/cafe/social-whatsapp.svg" },
  { slug: "social-tiktok", label: "TikTok", group: "social", path: "/icons/cafe/social-tiktok.svg" },
  { slug: "social-reviews", label: "Google Reviews", group: "social", path: "/icons/cafe/social-reviews.svg" },

  { slug: "visit-directions", label: "Directions", group: "visit", path: "/icons/cafe/visit-directions.svg" },
  { slug: "visit-hours", label: "Opening Hours", group: "visit", path: "/icons/cafe/visit-hours.svg" },
  { slug: "visit-phone", label: "Phone", group: "visit", path: "/icons/cafe/visit-phone.svg" },
  { slug: "visit-wifi", label: "Guest Wi-Fi", group: "visit", path: "/icons/cafe/visit-wifi.svg" },
];

export function getCafeIconPath(slug?: string): string {
  const found = CAFE_ICONS.find((i) => i.slug === slug);
  return found ? found.path : "/icons/cafe/cat-hot-drinks.svg";
}
