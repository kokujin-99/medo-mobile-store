// Builds favicons + PWA icons from public/img/logo.webp. Usage: node scripts/build-icons.mjs
import sharp from "sharp";
import { writeFileSync } from "node:fs";

const SRC = "public/img/logo-512.webp";
const round = (n) => Buffer.from(`<svg width="${n}" height="${n}"><circle cx="${n / 2}" cy="${n / 2}" r="${n / 2}"/></svg>`);

/** Circular logo with transparent corners (tab icons, "any" purpose icons). */
async function circle(n) {
  const img = await sharp(SRC).resize(n, n, { kernel: "lanczos3" }).ensureAlpha().toBuffer();
  return sharp(img).composite([{ input: round(n), blend: "dest-in" }]).png({ compressionLevel: 9 }).toBuffer();
}
/** Logo on a solid square (Apple touch / maskable): `scale` keeps it inside the safe zone. */
async function square(n, scale, bg = "#ffffff") {
  const inner = Math.round(n * scale);
  const logo = await circle(inner);
  return sharp({ create: { width: n, height: n, channels: 4, background: bg } })
    .composite([{ input: logo, left: Math.round((n - inner) / 2), top: Math.round((n - inner) / 2) }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

const out = {
  "public/favicon-16.png": await circle(16),
  "public/favicon-32.png": await circle(32),
  "public/favicon.png": await circle(64),
  "public/apple-touch-icon.png": await square(180, 0.9),
  "public/icons/icon-192.png": await circle(192),
  "public/icons/icon-512.png": await circle(512),
  "public/icons/maskable-512.png": await square(512, 0.78),
  "public/icons/maskable-192.png": await square(192, 0.78),
};
for (const [f, b] of Object.entries(out)) writeFileSync(f, b);

// favicon.ico: PNG-compressed entries (16/32/48) — supported by all current browsers.
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map(circle));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((s, i) => {
  const e = 6 + i * 16;
  header.writeUInt8(s, e); header.writeUInt8(s, e + 1); header.writeUInt8(0, e + 2); header.writeUInt8(0, e + 3);
  header.writeUInt16LE(1, e + 4); header.writeUInt16LE(32, e + 6);
  header.writeUInt32LE(pngs[i].length, e + 8); header.writeUInt32LE(offset, e + 12);
  offset += pngs[i].length;
});
writeFileSync("public/favicon.ico", Buffer.concat([header, ...pngs]));
console.log("icons written:", Object.keys(out).length + 1);
