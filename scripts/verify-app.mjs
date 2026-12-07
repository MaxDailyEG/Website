import fs from "node:fs";
import path from "node:path";

const BASE = process.env.VERIFY_URL || "http://localhost:3040";
const ROOT = process.cwd();

let passed = 0;
let failed = 0;

function assert(cond, label) {
  if (cond) {
    passed++;
    console.log(`PASS: ${label}`);
  } else {
    failed++;
    console.error(`FAIL: ${label}`);
  }
}

function walkFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

console.log("=== 1. 100% WebP & Zero-360° Static Asset Audit ===");
assert(
  !fs.existsSync(path.join(ROOT, "public", "panorama")),
  "public/panorama removed (zero 360° static payload)"
);

const publicFiles = walkFiles(path.join(ROOT, "public"));
const nonWebpRasters = publicFiles.filter((f) => {
  const ext = path.extname(f).toLowerCase();
  return [".png", ".jpg", ".jpeg", ".gif", ".bmp", ".tiff", ".avif"].includes(ext);
});
assert(
  nonWebpRasters.length === 0,
  `Zero non-WebP raster images in public/ (found ${nonWebpRasters.length})`
);

const iconManifest = JSON.parse(
  fs.readFileSync(path.join(ROOT, "public", "icons", "cafe", "manifest.json"), "utf8")
);
assert(
  iconManifest.length === 34,
  `34 Editorial Duotone café SVG icons present (${iconManifest.length})`
);

console.log("=== 2. Public Storefront, Menu & Inside Max Daily Verification ===");
const sfRes = await fetch(`${BASE}/api/storefront`);
assert(sfRes.status === 200, "GET /api/storefront returns 200");
const sf = await sfRes.json();
assert(
  sf.products.length === 73,
  `Storefront serves all 73 V5 verified products (got ${sf.products.length})`
);
assert(
  sf.categories.length === 12,
  `Storefront serves 12 active V5 categories (got ${sf.categories.length})`
);
assert(sf.extras.length === 9, `Storefront serves 9 verified Cup Extras (got ${sf.extras.length})`);
assert(
  Array.isArray(sf.insidePosts) && sf.insidePosts.length >= 4,
  `Storefront serves active Inside Max Daily posts (got ${sf.insidePosts?.length})`
);
assert(
  sf.scenes === undefined && sf.hotspots === undefined,
  "Storefront payload stripped of removed 360° scenes & hotspots"
);

let missingImages = 0;
for (const p of sf.products) {
  const localImg = path.join(ROOT, "public", p.imageUrl.replace(/^\//, ""));
  if (!p.imageUrl.endsWith(".webp") || !fs.existsSync(localImg)) {
    console.error(`Invalid or missing WebP cutout: ${p.slug} -> ${p.imageUrl}`);
    missingImages++;
  }
}
assert(
  missingImages === 0,
  `All 73 products map to existing .webp cutouts (missing: ${missingImages})`
);

let missingInsidePhotos = 0;
for (const post of sf.insidePosts) {
  const localImg = path.join(ROOT, "public", post.imageUrl.replace(/^\//, ""));
  if (!post.imageUrl.endsWith(".webp") || !fs.existsSync(localImg)) {
    console.error(`Invalid or missing Inside post .webp photo: ${post.id} -> ${post.imageUrl}`);
    missingInsidePhotos++;
  }
}
assert(
  missingInsidePhotos === 0,
  `All Inside Max Daily posts map to existing .webp photos (missing: ${missingInsidePhotos})`
);

console.log("=== 3. Page, Motion Sections & Removed /explore Route Verification ===");
const exploreRes = await fetch(`${BASE}/explore`);
assert(exploreRes.status === 404, `GET /explore returns 404 (got ${exploreRes.status})`);

for (const route of [
  "/",
  "/menu",
  "/menu?section=breakfast",
  "/menu?section=drinks",
  "/product/ube-matcha-cloud",
  "/product/smoked-salmon-sourdough",
  "/visit",
  "/sitemap.xml",
  "/robots.txt",
]) {
  const r = await fetch(`${BASE}${route}`);
  assert(r.status === 200, `GET ${route} returns 200`);
}

const homeHtml = await (await fetch(`${BASE}/`)).text();
assert(
  homeHtml.includes("inside-max-daily") && !homeHtml.includes("Curated Counter Pairings"),
  "Homepage renders Inside Max Daily section & excludes removed Tasting Runway section"
);

console.log("=== 4. Admin Security & Authentication Gate ===");
const unauthAdminPage = await fetch(`${BASE}/admin`, { redirect: "manual" });
assert(
  unauthAdminPage.status === 307 || unauthAdminPage.status === 308,
  `Unauthenticated /admin redirects to /admin/login (status ${unauthAdminPage.status})`
);

const unauthApi = await fetch(`${BASE}/api/admin/store`);
assert(unauthApi.status === 401, "Unauthenticated GET /api/admin/store returns 401");

const badLogin = await fetch(`${BASE}/api/auth/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: "admin@maxdaily.cafe", password: "wrong-password" }),
});
assert(badLogin.status === 401, "Invalid admin credentials rejected with 401");

const goodLogin = await fetch(`${BASE}/api/auth/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    email: process.env.ADMIN_EMAIL || "admin@maxdaily.cafe",
    password: process.env.ADMIN_PASSWORD || "MaxDaily2026!",
  }),
});
assert(goodLogin.status === 200, "Valid admin login returns 200");
const setCookie = goodLogin.headers.get("set-cookie") || "";
assert(
  setCookie.includes("max_daily_admin_session=") && setCookie.toLowerCase().includes("httponly"),
  "Admin login issues HttpOnly signed session cookie"
);
const cookieHeader = setCookie.split(";")[0];

const adminInsidePage = await fetch(`${BASE}/admin/inside`, {
  headers: { Cookie: cookieHeader },
});
assert(adminInsidePage.status === 200, "Authenticated GET /admin/inside returns 200");

console.log("=== 5. Admin Live CRUD (Products + Inside Max Daily + Auto-WebP Upload) ===");
// 5A. Test PNG upload -> automatic server-side .webp conversion
const onePxPngBase64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC";
const pngBuffer = Buffer.from(onePxPngBase64, "base64");
const fd = new FormData();
fd.append("file", new Blob([pngBuffer], { type: "image/png" }), "qa-upload-test.png");
const uploadRes = await fetch(`${BASE}/api/admin/upload`, {
  method: "POST",
  headers: { Cookie: cookieHeader },
  body: fd,
});
assert(uploadRes.status === 201, `POST /api/admin/upload succeeds (status ${uploadRes.status})`);
const uploaded = await uploadRes.json();
assert(
  uploaded.mimeType === "image/webp" && String(uploaded.url).endsWith(".webp"),
  `PNG upload automatically converted to .webp (${uploaded.url})`
);
// Clean up temporary uploaded test WebP file
const uploadedDiskPath = path.join(ROOT, "public", String(uploaded.url).replace(/^\//, ""));
if (fs.existsSync(uploadedDiskPath)) {
  fs.unlinkSync(uploadedDiskPath);
}

// 5B. Inside Max Daily CRUD round-trip
const createInsideRes = await fetch(`${BASE}/api/admin/inside`, {
  method: "POST",
  headers: { "Content-Type": "application/json", Cookie: cookieHeader },
  body: JSON.stringify({
    title: "QA Seasonal Pour-Over Morning",
    tag: "New Drop",
    caption: "Automated QA story verifying Inside Max Daily live CMS.",
    imageUrl: "/images/cafe/cafe-espresso-bar.webp",
    publishedAt: "2026-12-07",
    ctaLabel: "Explore Menu",
    ctaHref: "/menu",
    isPinned: false,
    isActive: true,
    sortOrder: 99,
  }),
});
assert(createInsideRes.status === 201, "POST /api/admin/inside creates new story & photo (201)");
const createdPost = await createInsideRes.json();

const patchInsideRes = await fetch(`${BASE}/api/admin/inside/${createdPost.id}`, {
  method: "PATCH",
  headers: { "Content-Type": "application/json", Cookie: cookieHeader },
  body: JSON.stringify({ title: "QA Updated Espresso Story", isPinned: true }),
});
assert(patchInsideRes.status === 200, "PATCH /api/admin/inside/[id] updates post (200)");

const sfAfterInside = await (await fetch(`${BASE}/api/storefront`)).json();
const livePost = sfAfterInside.insidePosts.find((p) => p.id === createdPost.id);
assert(
  livePost && livePost.title === "QA Updated Espresso Story" && livePost.isPinned === true,
  "Updated Inside Max Daily post immediately appears on live customer storefront"
);

const delInsideRes = await fetch(`${BASE}/api/admin/inside/${createdPost.id}`, {
  method: "DELETE",
  headers: { Cookie: cookieHeader },
});
assert(delInsideRes.status === 200, "DELETE /api/admin/inside/[id] removes test post (200)");

// 5C. Product CRUD round-trip
const createRes = await fetch(`${BASE}/api/admin/products`, {
  method: "POST",
  headers: { "Content-Type": "application/json", Cookie: cookieHeader },
  body: JSON.stringify({
    categoryId: "cat-hot-drinks",
    name: "QA Test Cortado Reserve",
    slug: "qa-test-cortado-reserve",
    description: "Automated QA verification item",
    price: 95,
    currency: "EGP",
    imageUrl: "/images/menu/cortado.webp",
    availability: "available",
    isFeatured: false,
    sortOrder: 999,
  }),
});
assert(createRes.status === 201, "POST /api/admin/products creates new product (201)");
const createdProd = await createRes.json();

const patchRes = await fetch(`${BASE}/api/admin/products/${createdProd.id}`, {
  method: "PATCH",
  headers: { "Content-Type": "application/json", Cookie: cookieHeader },
  body: JSON.stringify({ price: 110 }),
});
assert(patchRes.status === 200, "PATCH /api/admin/products/[id] updates product price (200)");

const sfAfterCreate = await (await fetch(`${BASE}/api/storefront`)).json();
const liveCheck = sfAfterCreate.products.find((p) => p.id === createdProd.id);
assert(
  liveCheck && liveCheck.price === 110,
  "Updated admin product immediately appears on live customer storefront"
);

const dupRes = await fetch(`${BASE}/api/admin/products/${createdProd.id}/duplicate`, {
  method: "POST",
  headers: { Cookie: cookieHeader },
});
assert(dupRes.status === 201, "POST /api/admin/products/[id]/duplicate duplicates product (201)");
const dupProd = await dupRes.json();

const del1 = await fetch(`${BASE}/api/admin/products/${createdProd.id}`, {
  method: "DELETE",
  headers: { Cookie: cookieHeader },
});
const del2 = await fetch(`${BASE}/api/admin/products/${dupProd.id}`, {
  method: "DELETE",
  headers: { Cookie: cookieHeader },
});
assert(
  del1.status === 200 && del2.status === 200,
  "DELETE /api/admin/products/[id] cleans up test products"
);

const sfFinal = await (await fetch(`${BASE}/api/storefront`)).json();
assert(
  sfFinal.products.length === 73 && sfFinal.insidePosts.length === 4,
  "Storefront cleanly restored to 73 verified V5 products & 4 Inside Max Daily stories"
);

console.log(`\n=== SUMMARY: ${passed} passed, ${failed} failed ===`);
process.exit(failed > 0 ? 1 : 0);
