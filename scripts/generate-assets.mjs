/**
 * Generates the shared brand favicon and Next.js raster icon variants.
 *
 * The vector source is committed at public/favicon.svg. The PNG files are
 * generated before dev/build and intentionally ignored by Git:
 *   src/app/icon.png        512x512 browser/Next.js icon
 *   src/app/apple-icon.png  180x180 Apple touch icon
 *
 * The compact AK monogram is drawn as vector geometry, so the icon
 * remains crisp at small sizes and does not depend on local system fonts.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import opentype from "opentype.js";
import sharp from "sharp";
import wawoff2Module from "wawoff2";

const wawoff2 = wawoff2Module.default ?? wawoff2Module;

const ROOT = process.cwd();
const PLUM = "#171A2B";
const BRASS = "#D8F36A";
const MARK = "#F4F5F7";

const toBufferSource = (data) =>
  data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);

/* ------------------------------------------------------------------ */
/* Verify the shipping web font before using it anywhere.              */
/* ------------------------------------------------------------------ */
const woff2 = readFileSync(join(ROOT, "src", "app", "fonts", "estedad-variable.woff2"));
const ttf = Buffer.from(await wawoff2.decompress(new Uint8Array(woff2)));
const vf = opentype.parse(toBufferSource(ttf));

const fvar = vf.tables && vf.tables.fvar;
const axes = ((fvar && fvar.axes) || []).map((axis) => `${axis.tag}:${axis.minValue}-${axis.maxValue}`);
console.log(`estedad-variable.woff2 fvar axes: ${axes.join(", ") || "none"}`);
if (!axes.includes("wght:100-900")) {
  throw new Error("wght axis must span 100-900; refusing to continue");
}

const sample = Array.from("AaBbGgKkRrZz0123456789&@?.!'-\u2019\u2013\u2026");
const missing = sample.filter((char) => {
  const glyph = vf.charToGlyph(char);
  return !glyph.name || glyph.name === ".notdef";
});
if (missing.length > 0) {
  throw new Error(`Missing Latin glyphs in Estedad woff2: ${missing.join(" ")}`);
}
console.log("wght axis and Latin coverage verified; generating assets");

/* ------------------------------------------------------------------ */
/* Shared vector favicon + raster platform variants                    */
/* ------------------------------------------------------------------ */

const iconSvg = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  <rect x="16" y="16" width="480" height="480" rx="112" fill="${PLUM}"/>
  <g fill="none" stroke="${MARK}" stroke-width="36" stroke-linecap="square" stroke-linejoin="miter">
    <path d="M104 358 180 154 256 358"/>
    <path d="M132 284H228"/>
    <path d="M320 154V358"/>
    <path d="M320 256 414 154"/>
    <path d="M320 256 414 358"/>
  </g>
  <path d="M388 108H428V148H388Z" fill="${BRASS}"/>
</svg>`;

const vectorIcon = iconSvg(512) + "\n";
writeFileSync(join(ROOT, "public", "favicon.svg"), vectorIcon, "utf8");
await sharp(Buffer.from(vectorIcon)).png().toFile(join(ROOT, "src", "app", "icon.png"));
await sharp(Buffer.from(iconSvg(180))).png().toFile(join(ROOT, "src", "app", "apple-icon.png"));

console.log("public/favicon.svg, src/app/icon.png (512), and src/app/apple-icon.png (180) generated");
