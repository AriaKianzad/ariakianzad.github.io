import sharp from "sharp";
import { Resvg } from "@resvg/resvg-js";
import { mkdir, readFile, readdir, rm } from "node:fs/promises";
import { join, resolve } from "node:path";

const root = process.cwd();
const data = JSON.parse(await readFile(".cache/blog-content.json", "utf8"));
const outputDir = resolve("public/og/blog");
const mediaOrigin = "https://bkohdqwecnvbmeaiuyyx.supabase.co";
const mediaPath = "/storage/v1/object/public/blog-media/";
const maxMediaBytes = 8 * 1024 * 1024;
const width = 1200;
const height = 630;
const accent = "#3949FF";
const fontFiles = [
  join(root, "assets-src/Estedad-Regular.ttf"),
  join(root, "assets-src/Estedad-SemiBold.ttf"),
];

function trustedMediaUrl(value) {
  if (typeof value !== "string" || !value) return null;

  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      url.origin !== mediaOrigin ||
      !url.pathname.startsWith(mediaPath) ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    ) {
      return null;
    }
    return url.href;
  } catch {
    return null;
  }
}

function safeSlug(value) {
  if (typeof value !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
    throw new Error("A published article has an invalid slug for its OG image.");
  }
  return value;
}

function xml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&apos;",
  })[character]);
}

async function readLimitedBody(response, limit) {
  if (!response.body) throw new Error("The media response has no body.");

  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > limit) {
        await reader.cancel();
        throw new Error("The media response exceeds the configured size limit.");
      }
      chunks.push(Buffer.from(value));
    }
  } finally {
    reader.releaseLock();
  }

  return Buffer.concat(chunks, total);
}

function renderFallbackSvg(svg) {
  return new Resvg(svg, {
    font: {
      fontFiles,
      loadSystemFonts: true,
    },
    textRendering: 1,
  }).render().asPng();
}

async function writeMediaPreview(url, target) {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(15000),
      redirect: "error",
    });
    if (!response.ok) return false;

    const declaredLength = Number(response.headers.get("content-length") || 0);
    if (Number.isFinite(declaredLength) && declaredLength > maxMediaBytes) {
      return false;
    }

    const bytes = await readLimitedBody(response, maxMediaBytes);
    await sharp(bytes)
      .rotate()
      .resize(width, height, { fit: "cover", position: "attention" })
      .jpeg({ quality: 88, mozjpeg: true })
      .toFile(target);
    return true;
  } catch {
    return false;
  }
}

async function writeFallbackPreview(post, target) {
  const title = xml(String(post.title || "Aria Kianzad").slice(0, 70));
  const svg = [
    '<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">',
    '<rect width="1200" height="630" fill="#F4F5F7"/>',
    '<circle cx="80" cy="90" r="230" fill="#E9EBF1"/>',
    '<circle cx="1140" cy="590" r="290" fill="#FCFCFD"/>',
    '<circle cx="1080" cy="110" r="18" fill="#D8F36A"/>',
    '<rect x="104" y="110" width="7" height="100" fill="' + accent + '"/>',
    '<text x="1080" y="150" text-anchor="end" font-family="Arial,sans-serif" font-size="22" letter-spacing="5" fill="#41465A">ARIA KIANZAD / WRITING</text>',
    '<text x="1080" y="330" text-anchor="end" direction="rtl" font-family="Estedad,sans-serif" font-size="62" font-weight="700" fill="#171A2B">' + title + '</text>',
    '<path d="M120 510 H1080" stroke="#3949FF" stroke-opacity=".24" stroke-width="2"/>',
    '<text x="1080" y="568" text-anchor="end" font-family="Arial,sans-serif" font-size="18" letter-spacing="4" fill="#526357">BRAND STRATEGY · PERSONAL BRANDING</text>',
    "</svg>",
  ].join("");

  await sharp(renderFallbackSvg(svg))
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(target);
}

async function verifyPreview(target) {
  const metadata = await sharp(target).metadata();
  if (metadata.width !== width || metadata.height !== height || metadata.format !== "jpeg") {
    throw new Error("Invalid article social preview output: " + target);
  }
}

await mkdir(outputDir, { recursive: true });
for (const name of await readdir(outputDir)) {
  if (/\.(jpe?g|png)$/i.test(name)) {
    await rm(resolve(outputDir, name), { force: true });
  }
}

const posts = Array.isArray(data.posts) ? data.posts : [];
for (const post of posts) {
  const slug = safeSlug(post.slug);
  const target = resolve(outputDir, slug + ".jpg");
  const mediaUrl = trustedMediaUrl(post.og_image_url || post.hero_image_url);
  const mediaWritten = mediaUrl ? await writeMediaPreview(mediaUrl, target) : false;

  if (!mediaWritten) {
    await writeFallbackPreview(post, target);
  }
  await verifyPreview(target);
}

console.log("Generated " + posts.length + " article social preview(s), with bounded media downloads and bundled Estedad fallback rendering.");
