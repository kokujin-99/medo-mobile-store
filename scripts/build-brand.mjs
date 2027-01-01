// Builds circle-masked WebP brand images from scripts/brand-src/*.jpg (black corners removed).
// Usage: node scripts/build-brand.mjs   (then: node scripts/build-icons.mjs && node scripts/build-og.mjs)
import sharp from "sharp";

const circle = (n, r = 0.492) => Buffer.from(`<svg width="${n}" height="${n}"><circle cx="${n / 2}" cy="${n / 2}" r="${n * r}"/></svg>`);
export async function round(src, n, r) {
  const img = await sharp(src).resize(n, n, { kernel: "lanczos3" }).ensureAlpha().toBuffer();
  return sharp(img).composite([{ input: circle(n, r), blend: "dest-in" }]);
}

const jobs = [
  ["scripts/brand-src/logo.jpg", "public/img/logo.webp", 256, 0.495],
  ["scripts/brand-src/logo.jpg", "public/img/logo-512.webp", 512, 0.495],
  ["scripts/brand-src/customer-service.jpg", "public/img/customer-service.webp", 720, 0.49],
  ["scripts/brand-src/repair.jpg", "public/img/repair.webp", 720, 0.485],
];
for (const [src, out, n, r] of jobs) {
  const info = await (await round(src, n, r)).webp({ quality: 82, alphaQuality: 90, effort: 5 }).toFile(out);
  console.log(out, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)} KB`);
}
