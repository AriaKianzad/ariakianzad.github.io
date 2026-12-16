import sharp from "sharp";
import { Resvg } from "@resvg/resvg-js";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

const root = process.cwd();
const outputRoot = join(root, "out");
const width = 1200;
const height = 630;

// Load Estedad as real font files. SVG @font-face data URIs are ignored by
// librsvg (the SVG renderer bundled with sharp), so use resvg's explicit font
// database to keep Persian text from silently falling back to a system font.
const estedadFontFiles = [
  join(root, "assets-src/Estedad-Regular.ttf"),
  join(root, "assets-src/Estedad-SemiBold.ttf"),
];

const renderSvg = (svg) =>
  new Resvg(svg, {
    font: {
      fontFiles: estedadFontFiles,
      loadSystemFonts: true,
    },
    textRendering: 1,
  }).render().asPng();

const homepageSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#10171D"/>
  <rect x="36" y="36" width="1128" height="558" fill="#17232B"/>
<path d="M36 112V36H112 M1088 36H1164V112 M36 518V594H112 M1088 594H1164V518" fill="none" stroke="#465663" stroke-width="2"/>
  <path d="M82 130H1118" stroke="#465663" stroke-width="1"/>
  <path d="M82 510H1118" stroke="#465663" stroke-width="1"/>
  <g font-family="Arial, Helvetica, sans-serif">
    <text x="82" y="94" font-size="18" font-weight="700" letter-spacing="1.1" fill="#E6EDF1">Aria Kianzad</text>
    <text x="82" y="165" font-size="13" letter-spacing=".6" fill="#A5B2BC">Brand strategy / Creative copywriting</text>
    <path d="M82 192V232" stroke="#D6F55C" stroke-width="3"/>
    <text x="82" y="310" font-size="60" font-weight="700" fill="#E6EDF1">Find the difference.</text>
    <text x="82" y="382" font-size="58" font-weight="500" fill="#D6F55C">Make it matter.</text>
    <text x="84" y="444" font-size="18" fill="#C2CDD5">Research / Positioning / Identity / Storytelling</text>
    <text x="84" y="552" font-family="monospace" font-size="13" letter-spacing=".4" fill="#A5B2BC">ariakianzad.github.io</text>
    <text x="1118" y="94" text-anchor="end" font-family="monospace" font-size="12" fill="#D6F55C">01 / Signal</text>
  </g>
  <g>
    <path d="M804 178H1118M804 280H1118M804 382H1118" stroke="#465663" stroke-width="1"/>
    <text x="804" y="164" font-family="monospace" font-size="12" fill="#A5B2BC">Method / 01</text>
    <text x="804" y="220" font-family="Arial, Helvetica, sans-serif" font-size="25" fill="#E6EDF1">Research</text>
    <text x="804" y="266" font-family="monospace" font-size="12" fill="#D6F55C">02 / Position</text>
    <text x="804" y="322" font-family="Arial, Helvetica, sans-serif" font-size="25" fill="#E6EDF1">Position</text>
    <text x="804" y="368" font-family="monospace" font-size="12" fill="#D6F55C">03 / Expression</text>
    <text x="804" y="424" font-family="Arial, Helvetica, sans-serif" font-size="25" fill="#E6EDF1">Expression</text>
  </g>
</svg>`;

const coverPath = join(root, "public/Mian-e-Ma/assets/mian-e-ma-cover-v2.webp");
const coverMetadata = await sharp(coverPath).metadata();
if (!coverMetadata.width || !coverMetadata.height) {
  throw new Error("Book cover image metadata could not be read.");
}
const coverCropHeight = Math.round(coverMetadata.height * 0.892);
const coverForCard = await sharp(coverPath)
  .extract({
    left: 0,
    top: 0,
    width: coverMetadata.width,
    height: coverCropHeight,
  })
  .png()
  .toBuffer();

const coverData = `data:image/png;base64,${coverForCard.toString("base64")}`;
const bookSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#10171D"/>
  <rect x="36" y="36" width="1128" height="558" fill="#17232B"/>
<path d="M36 112V36H112 M1088 36H1164V112 M36 518V594H112 M1088 594H1164V518" fill="none" stroke="#465663" stroke-width="2"/>
  <path d="M82 124H1118" stroke="#465663" stroke-width="1"/>
  <path d="M82 520H1118" stroke="#465663" stroke-width="1"/>
  <text x="770" y="104" text-anchor="end" direction="rtl" font-family="Estedad, sans-serif" font-size="20" fill="#A5B2BC">نسخۀ دیجیتال، برای مطالعۀ رایگان</text>
  <text x="770" y="202" text-anchor="end" direction="rtl" font-family="Estedad, sans-serif" font-size="68" font-weight="700" fill="#E6EDF1">میان ما</text>
  <rect x="678" y="234" width="92" height="4" fill="#D6F55C"/>
  <text x="770" y="294" text-anchor="end" direction="rtl" font-family="Estedad, sans-serif" font-size="32" font-weight="700" fill="#E6EDF1">شناخت رابطه، صمیمیت و</text>
  <text x="770" y="338" text-anchor="end" direction="rtl" font-family="Estedad, sans-serif" font-size="32" font-weight="700" fill="#E6EDF1">مسئولیت‌پذیری عاطفی</text>
  <text x="770" y="398" text-anchor="end" direction="rtl" font-family="Estedad, sans-serif" font-size="24" fill="#C2CDD5">برای فهم بهترِ گفت‌وگو، تعهد و آنچه</text>
  <text x="770" y="436" text-anchor="end" direction="rtl" font-family="Estedad, sans-serif" font-size="24" fill="#C2CDD5">میان دو نفر شکل می‌گیرد.</text>
  <text x="82" y="558" font-family="monospace" font-size="12" letter-spacing=".5" fill="#A5B2BC">Mian-e-Ma / Between us</text>
  <image href="${coverData}" x="850" y="76" width="285" height="382" preserveAspectRatio="xMidYMid meet"/>
  <path d="M850 118V76H892 M1093 76H1135V118 M850 416V458H892 M1093 458H1135V416" fill="none" stroke="#465663" stroke-width="2"/>
</svg>`;

await mkdir(join(outputRoot, "og"), { recursive: true });
await mkdir(join(outputRoot, "Mian-e-Ma/assets"), { recursive: true });

await sharp(renderSvg(homepageSvg))
  .jpeg({ quality: 91, mozjpeg: true, chromaSubsampling: "4:4:4" })
  .toFile(join(outputRoot, "og/og.jpg"));

await sharp(renderSvg(bookSvg))
  .jpeg({ quality: 93, mozjpeg: true, chromaSubsampling: "4:4:4" })
  .toFile(join(outputRoot, "Mian-e-Ma/assets/mian-e-ma-social-preview.jpg"));

for (const file of [
  join(outputRoot, "og/og.jpg"),
  join(outputRoot, "Mian-e-Ma/assets/mian-e-ma-social-preview.jpg"),
]) {
  const info = await sharp(file).metadata();
  if (info.width !== width || info.height !== height || info.format !== "jpeg") {
    throw new Error(`Invalid social preview output: ${file}`);
  }
}

console.log("Social previews generated with bundled Estedad fonts: homepage and book page (1200x630 JPEG).");
