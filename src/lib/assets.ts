export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

/**
 * Prefixes root-relative public asset paths (/images/..., /icons/..., /branding/...)
 * with NEXT_PUBLIC_BASE_PATH when deployed under a GitHub Pages subpath (/WEBSITE).
 */
export function assetUrl(src: string): string {
  if (!src || !src.startsWith("/")) return src;
  if (BASE_PATH && src.startsWith(`${BASE_PATH}/`)) return src;
  return `${BASE_PATH}${src}`;
}
