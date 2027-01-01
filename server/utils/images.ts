import sharp, { type Metadata } from "sharp";
import { randomUUID } from "node:crypto";

const ALLOWED = new Set(["jpeg", "png", "webp", "avif", "heif", "gif", "tiff"]);
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

/**
 * Decodes an untrusted upload and re-encodes it as WebP. Re-encoding discards EXIF/GPS metadata,
 * embedded scripts/polyglot payloads and anything that is not pixel data. Type is decided by decoding
 * the bytes, never by the client-supplied filename or MIME type.
 */
export async function processUpload(input: Buffer) {
  if (input.byteLength === 0 || input.byteLength > MAX_UPLOAD_BYTES) {
    throw createError({ statusCode: 413, statusMessage: "Image must be under 8 MB" });
  }
  let meta: Metadata;
  try {
    meta = await sharp(input, { limitInputPixels: 50_000_000 }).metadata();
  } catch {
    throw createError({ statusCode: 415, statusMessage: "Not a supported image" });
  }
  if (!meta.format || !ALLOWED.has(meta.format)) throw createError({ statusCode: 415, statusMessage: "Unsupported image type" });

  const { data, info } = await sharp(input, { limitInputPixels: 50_000_000, failOn: "error", animated: false })
    .rotate()
    .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82, effort: 4 })
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

export const newImagePath = (productId: string) => `${productId}/${randomUUID()}.webp`;
