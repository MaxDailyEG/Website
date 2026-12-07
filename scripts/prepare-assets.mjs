import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = "D:\\Muhammed El-Telemy\\Max Daily\\generic 3d website";
const ASSETS = path.join(ROOT, "assets");

const ensure = (p) => fs.mkdirSync(p, { recursive: true });

ensure(path.join(ROOT, "public", "images", "cafe"));
ensure(path.join(ROOT, "public", "images", "menu"));
ensure(path.join(ROOT, "public", "branding"));
ensure(path.join(ROOT, "public", "uploads"));

console.log("1/3 Optimizing 4 real café photographs to high-speed WebP...");
const cafePhotos = [
  ["WhatsApp Image 2026-11-08 at 9.37.34 PM.jpeg", "cafe-main-interior.webp"],
  ["WhatsApp Image 2026-11-28 at 4.33.42 AM (1).jpeg", "cafe-espresso-bar.webp"],
  ["WhatsApp Image 2026-11-28 at 4.33.43 AM.jpeg", "cafe-prep-station.webp"],
  ["WhatsApp Image 2026-11-28 at 4.33.42 AM.jpeg", "cafe-story-wall.webp"],
];
for (const [src, dst] of cafePhotos) {
  await sharp(path.join(ASSETS, src))
    .rotate()
    .resize({ width: 1400, height: 1400, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82, effort: 5 })
    .toFile(path.join(ROOT, "public", "images", "cafe", dst));
}

console.log("2/3 Optimizing branding logos & cotton paper texture to WebP...");
const brandFiles = [
  ["1_Front_Vertical_Logo_Black_Transparent.png", "logo-black.webp", 800],
  ["1_Front_Vertical_Logo_White_Transparent.png", "logo-white.webp", 800],
  ["MAX_DAILY_vertical_stacked_cream_gold_transparent.png", "logo-cream-gold.webp", 800],
  ["2_Back_Slogan_And_Hands_Continuous_Line_White_Transparent.png", "slogan-hands-white.webp", 800],
];
for (const [src, dst, maxW] of brandFiles) {
  await sharp(path.join(ASSETS, src))
    .resize({ width: maxW, withoutEnlargement: true })
    .webp({ quality: 88 })
    .toFile(path.join(ROOT, "public", "branding", dst));
}
await sharp(path.join(ASSETS, "assets", "paper_bg_300dpi.jpg"))
  .resize({ width: 1200, withoutEnlargement: true })
  .webp({ quality: 75 })
  .toFile(path.join(ROOT, "public", "branding", "paper-texture.webp"));

console.log("3/3 Optimizing 77 HD menu transparent cutouts to lightweight WebP...");
const breakfastMap = [
  ["01_smoked_turkey_bagel_whole.png", "smoked-turkey-bagel.webp"],
  ["02_tuna_bagel_whole_v5.png", "tuna-bagel.webp"],
  ["03_smoked_salmon_sourdough_v5.png", "smoked-salmon-sourdough.webp"],
  ["04_avocado_delight_v5.png", "avocado-delight.webp"],
  ["05_roast_beef_croissant.png", "roast-beef-croissant.webp"],
  ["06_mixed_cheese_croissant.png", "mixed-cheese-croissant.webp"],
  ["07_chicken_caesar_salad_deep.png", "chicken-caesar-salad.webp"],
];
for (const [src, dst] of breakfastMap) {
  await sharp(path.join(ASSETS, "assets", "breakfast_back_final", src))
    .resize({ width: 680, height: 680, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 84, alphaQuality: 92, effort: 5 })
    .toFile(path.join(ROOT, "public", "images", "menu", dst));
}

const hdRoot = path.join(ASSETS, "12_All_Menu_Items_HD");
const hdFolders = fs.readdirSync(hdRoot, { withFileTypes: true }).filter((d) => d.isDirectory());
let drinkCount = 0;
for (const folder of hdFolders) {
  const dirPath = path.join(hdRoot, folder.name);
  const files = fs.readdirSync(dirPath).filter((f) => /\.(png|jpg|jpeg|webp)$/i.test(f));
  for (const file of files) {
    const slug = file
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    await sharp(path.join(dirPath, file))
      .resize({ width: 640, height: 640, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 84, alphaQuality: 92, effort: 5 })
      .toFile(path.join(ROOT, "public", "images", "menu", `${slug}.webp`));
    drinkCount++;
  }
}

console.log(`Done! All 4 café photos, branding assets, 7 breakfast cutouts, and ${drinkCount} drink/dessert cutouts exported strictly as WebP.`);
