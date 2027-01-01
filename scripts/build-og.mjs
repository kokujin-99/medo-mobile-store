// Generates public/og.jpg (1200x630 social preview). Usage: node scripts/build-og.mjs
import sharp from "sharp";
const W = 1200, H = 630;
const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><radialGradient id="g" cx="80%" cy="20%" r="70%"><stop offset="0" stop-color="#e8730c" stop-opacity=".35"/><stop offset="1" stop-color="#13222e" stop-opacity="0"/></radialGradient></defs>
  <rect width="100%" height="100%" fill="#13222e"/><rect width="100%" height="100%" fill="url(#g)"/>
  <circle cx="930" cy="315" r="215" fill="none" stroke="#e8730c" stroke-width="26"/>
  <circle cx="930" cy="315" r="255" fill="none" stroke="#ffffff" stroke-opacity=".12" stroke-width="2" stroke-dasharray="6 10"/>
  <text x="80" y="230" font-family="IBM Plex Sans, DejaVu Sans, sans-serif" font-weight="700" font-size="76" fill="#ff9a3d">MeDo</text>
  <text x="80" y="310" font-family="IBM Plex Sans, DejaVu Sans, sans-serif" font-weight="700" font-size="64" fill="#f4f5f2">Mobile Store</text>
  <text x="80" y="390" font-family="IBM Plex Sans, DejaVu Sans, sans-serif" font-size="32" fill="#c6d0d6">Phones · Accessories · Repair</text>
  <text x="80" y="440" font-family="IBM Plex Sans, DejaVu Sans, sans-serif" font-size="28" fill="#93a2ad">6th of October City, Egypt</text>
</svg>`);
const logo = await sharp("public/img/logo-512.webp").resize(330, 330).toBuffer();
const mask = Buffer.from(`<svg width="330" height="330"><circle cx="165" cy="165" r="165"/></svg>`);
const round = await sharp(logo).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
await sharp(bg).composite([{ input: round, left: 930 - 165, top: 315 - 165 }]).jpeg({ quality: 86, mozjpeg: true }).toFile("public/og.jpg");
console.log("public/og.jpg written");
