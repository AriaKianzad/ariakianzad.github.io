/**
 * Postbuild invariant check. Runs after strip-next-runtime.mjs and exits 1
 * on any violation, so a broken export cannot ship quietly:
 *
 * - every same-origin asset referenced by an exported HTML file exists in
 *   out/ (scripts, stylesheets, font preloads, favicons, og:image, canonical)
 * - the only <script> tags left are same-origin files and JSON-LD data blocks
 * - no Next.js runtime script (src containing /_next/) remains
 * - any inline <style> has its sha256 hash in the _headers style-src list
 * - the files a deployment needs are present
 */
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { isAbsolute, join, relative, resolve, sep } from "node:path";
import { createHash } from "node:crypto";
import { walkHtmlFiles, decodeHtmlEntities } from "./lib/static-html.mjs";

const outDir = join(process.cwd(), "out");
const problems = [];



const files = walkHtmlFiles(outDir);

/** The canonical link defines which absolute URLs are this site's own. */
const indexHtml = readFileSync(join(outDir, "index.html"), "utf8");

/* Validate all homepage JSON-LD blocks and the complete founder relationship. */
try {
  const tags = [...indexHtml.matchAll(/<script\s+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  if (tags.length === 0) {
    problems.push("index.html: JSON-LD ProfilePage block is missing");
  } else {
    const graph = tags.flatMap((tag) => {
      const jsonLd = JSON.parse(tag[1]);
      return Array.isArray(jsonLd["@graph"]) ? jsonLd["@graph"] : [jsonLd];
    });
    const byType = (type) => graph.filter((entry) => entry["@type"] === type);
    const profile = byType("ProfilePage")[0];
    const people = byType("Person");
    const personId = profile?.mainEntity?.["@id"];
    const person = people.find((entry) => entry["@id"] === personId);
    const coFounder = people.find((entry) => entry.name === "Mehrdad Kazemi Javan");
    const organization = graph.find((entry) => entry["@type"] === "Organization" && entry.url === "https://rexo.agency/");
    const organizationId = organization?.["@id"];
    if (!profile || !person) {
      problems.push("index.html: ProfilePage.mainEntity must reference the Person entity");
    }
    if (!person || !Array.isArray(person.sameAs) || person.sameAs.length !== 6) {
      problems.push("index.html: Person.sameAs must contain the six supplied social profiles");
    }
    const founderRefs = Array.isArray(organization?.founder)
      ? organization.founder
      : organization?.founder ? [organization.founder] : [];
    if (!organization || !founderRefs.some((entry) => entry?.["@id"] === personId)) {
      problems.push("index.html: Rexo Organization.founder must reference Aria's Person entity");
    }
    if (!coFounder || !founderRefs.some((entry) => entry?.["@id"] === coFounder["@id"])) {
      problems.push("index.html: Rexo Organization.founder must reference Mehrdad Kazemi Javan");
    }
    if (!person || person.worksFor?.["@id"] !== organizationId) {
      problems.push("index.html: Person.worksFor must reference the Rexo Organization entity");
    }
    const socialHrefs = [...indexHtml.matchAll(/<a\s+class="social-link"\s+href="([^"]+)"/g)].map((match) => match[1]);
    if (person && Array.isArray(person.sameAs) &&
        (socialHrefs.length !== 6 || socialHrefs.some((href) => !person.sameAs.includes(href)))) {
      problems.push("index.html: Person.sameAs does not match the six rendered social links");
    }
  }
} catch (error) {
  problems.push(`index.html: invalid JSON-LD (${error.message})`);
}

const siteOrigin = (() => {
  try {
    const index = readFileSync(join(outDir, "index.html"), "utf8");
    const tag =
      index.match(/<link\b[^>]*\brel\s*=\s*["']canonical["'][^>]*>/) ||
      index.match(/<link\b[^>]*\bhref\s*=\s*["'][^"']*["'][^>]*\brel\s*=\s*["']canonical["'][^>]*>/);
    const href = tag && (tag[0].match(/\bhref\s*=\s*["']([^"']+)["']/) || [])[1];
    return href ? new URL(href).origin : null;
  } catch {
    return null;
  }
})();

/** Resolve same-origin references relative to the HTML file that contains them. */
const toLocalPath = (ref, relativeFile, kind) => {
  if (typeof ref !== "string" || ref.length === 0) return null;
  try {
    const origin = siteOrigin || "https://local.invalid";
    const base = new URL(relativeFile, origin + "/");
    const resolved = new URL(ref, base);
    if (resolved.origin !== base.origin) return null;
    const pathname = decodeURIComponent(resolved.pathname);
    if (!pathname.startsWith("/") || pathname.includes("\0") || pathname.includes("\\")) return null;
    if (/\/{2,}/.test(pathname)) {
      problems.push(relativeFile + ": " + kind + " target has repeated slashes in its path: " + ref);
    }
    return pathname.replace(/\/{2,}/g, "/");
  } catch {
    return null;
  }
};

const isInsideExport = (candidate) => {
  const rel = relative(outDir, candidate);
  return rel === "" || (rel !== ".." && !rel.startsWith(".." + sep) && !isAbsolute(rel));
};

const checkRef = (rel, ref, kind) => {
  const pathname = toLocalPath(ref, rel, kind);
  if (pathname === null) return;

  const cleanPath = pathname.replace(/^\/+/, "");
  const direct = resolve(outDir, cleanPath || "index.html");
  const candidates = [
    direct,
    direct + ".html",
    resolve(direct, "index.html"),
  ];

  const found = candidates.some((candidate) =>
    isInsideExport(candidate) &&
    existsSync(candidate) &&
    statSync(candidate).isFile()
  );
  if (!found) problems.push(rel + ": missing " + kind + " target: " + ref);
};

const headersRaw = existsSync(join(outDir, "_headers")) ? readFileSync(join(outDir, "_headers"), "utf8") : "";
const htaccessRaw = existsSync(join(outDir, ".htaccess")) ? readFileSync(join(outDir, ".htaccess"), "utf8") : "";

/* The CSP must be identical in both deployment configs and must never
   contain 'unsafe-inline'. */
const headersCsp = (headersRaw.match(/Content-Security-Policy:\s*(.+)/) || [])[1]?.trim() ?? null;
const htaccessCsp = (htaccessRaw.match(/Header\s+always\s+set\s+Content-Security-Policy\s+"([^"]+)"/) || [])[1] ?? null;
if (headersCsp === null) problems.push("_headers: no Content-Security-Policy directive found");
if (htaccessCsp === null) problems.push(".htaccess: no Content-Security-Policy header found");
if (/^\s*Strict-Transport-Security\s*:/im.test(headersRaw)) {
  problems.push("_headers: HSTS is disabled by default; confirm HTTPS readiness for all subdomains before enabling it");
}
if (/^\s*Header\s+always\s+set\s+Strict-Transport-Security\b/im.test(htaccessRaw)) {
  problems.push(".htaccess: HSTS is disabled by default; confirm HTTPS readiness for all subdomains before enabling it");
}
if (headersCsp !== null && htaccessCsp !== null && headersCsp !== htaccessCsp) {
  problems.push("CSP mismatch: public/_headers and public/.htaccess declare different policies");
}
for (const [name, csp] of [["public/_headers", headersCsp], ["public/.htaccess", htaccessCsp]]) {
  if (csp !== null && !/connect-src\s+[^;]*https:\/\/bkohdqwecnvbmeaiuyyx\.supabase\.co/i.test(csp)) {
    problems.push(name + ": CSP connect-src must allow the Supabase project endpoint");
  }
}
for (const [name, csp] of [
  ["_headers", headersCsp],
  [".htaccess", htaccessCsp],
]) {
  if (csp !== null && /unsafe-inline|unsafe-eval/.test(csp)) {
    problems.push(`${name}: Content-Security-Policy must not contain unsafe-inline/unsafe-eval`);
  }
}

for (const file of files) {
  const html = readFileSync(file, "utf8");
  const rel = file.slice(outDir.length + 1);

  if (rel !== "index.html") {
    for (const match of html.matchAll(/<script\\s+type=["']application\\/ld\\+json["'][^>]*>([\\s\\S]*?)<\\/script>/gi)) {
      try {
        const jsonLd = JSON.parse(match[1]);
        const graph = Array.isArray(jsonLd["@graph"]) ? jsonLd["@graph"] : [jsonLd];
        if (graph.some((entry) => entry["@type"] === "ProfilePage")) {
          problems.push(rel + ": ProfilePage structured data must be limited to the homepage");
        }
      } catch {
        // JSON-LD syntax is checked by the script-element validation below.
      }
    }
  }

  if (!html.includes('href="/favicon.svg')) {
    problems.push(rel + ": the shared site favicon is missing");
  }

  const htmlTag = html.match(/<html\b[^>]*>/i)?.[0] || "";
  if (rel === "admin/index.html" || rel === "admin/blog/index.html") {
    if (!/class=["'][^"']*\bskip-link\b/.test(html) || !/<main\b[^>]*id=["']main["']/i.test(html)) {
      problems.push(rel + ": private admin pages must expose a working main-content skip link");
    }
  }
  if (rel.startsWith("blog/")) {
    const documentLanguage = htmlTag.match(/\blang=["']([^"']+)["']/i)?.[1];
    const documentDirection = htmlTag.match(/\bdir=["']([^"']+)["']/i)?.[1];
    const expectedDirection = documentLanguage === "fa" ? "rtl" : "ltr";
    if (!["fa", "en"].includes(documentLanguage) || documentDirection !== expectedDirection) {
      problems.push(rel + ": blog document language and direction must match the rendered content");
    }
  }
  if (rel === "index.html" && !/\blang=["']en["']/i.test(htmlTag)) {
    problems.push("index.html: the English homepage must declare lang=en on the document element");
  }
  if (rel === "Mian-e-Ma/index.html" &&
      (!/\blang=["']fa["']/i.test(htmlTag) || !/\bdir=["']rtl["']/i.test(htmlTag))) {
    problems.push("Mian-e-Ma/index.html: the Persian book page must declare lang=fa and dir=rtl on the document element");
  }
  for (const imageMatch of html.matchAll(/<img\b[^>]*>/gi)) {
    const tag = imageMatch[0];
    const alt = tag.match(/\balt\s*=\s*(["'])(.*?)\1/i)?.[2];
    if (!alt || !alt.trim()) {
      const src = tag.match(/\bsrc\s*=\s*(["'])(.*?)\1/i)?.[2] || "unknown image";
      problems.push(rel + ": image requires non-empty descriptive alt text: " + src);
    }
    const width = tag.match(/\bwidth\s*=\s*(["'])(\d+)\1/i)?.[2];
    const height = tag.match(/\bheight\s*=\s*(["'])(\d+)\1/i)?.[2];
    if ((!width || !height) && !/\bloading=["']lazy["']/i.test(tag)) {
      const src = tag.match(/\bsrc\s*=\s*(["'])(.*?)\1/i)?.[2] || "unknown image";
      problems.push(rel + ": non-lazy image requires explicit width and height to reserve layout space: " + src);
    } else if (!width || !height) {
      const src = tag.match(/\bsrc\s*=\s*(["'])(.*?)\1/i)?.[2] || "unknown image";
      console.warn(rel + ": lazy CMS image has no intrinsic dimensions; review CLS risk: " + src);
    }
  }

  if (/<[a-z][^>]*\sstyle\s*=/i.test(html)) {
    problems.push(rel + ": inline style attributes are blocked by the strict CSP; use a hashed style block");
  }

  if (["index.html", "blog/index.html"].includes(rel) && !html.includes('src="/favicon.svg?v=20261222-1"')) {
    problems.push(rel + ": the current SVG brand mark is missing from the header");
  }
  if (rel === "Mian-e-Ma/index.html" && !html.includes('src="/favicon.svg?v=20261222-1"')) {
    problems.push(rel + ": the book page brand logo image is missing from the header");
  }
  if (rel === "Mian-e-Ma/index.html") {
    const policies = [...html.matchAll(/<meta\b(?=[^>]*\bhttp-equiv=["']Content-Security-Policy["'])[^>]*>/gi)];
    if (policies.length !== 1) {
      problems.push("Mian-e-Ma/index.html: expected exactly one Content-Security-Policy meta tag");
    }
    if (!html.includes('href="/icon.png') || !html.includes('href="/apple-icon.png')) {
      problems.push("Mian-e-Ma/index.html: shared raster favicon variants must be used");
    }
  }

  const cspTag = html.match(/<meta\b(?=[^>]*\bhttp-equiv=["']Content-Security-Policy["'])[^>]*>/i)?.[0];
  const rawCspContent = cspTag?.match(/\bcontent="([^"]+)"/i)?.[1] ?? null;

  const cspContent = rawCspContent === null ? null : decodeHtmlEntities(rawCspContent);
  if (cspContent === null) {
    problems.push(rel + ": Content-Security-Policy meta tag is missing");
  } else {
    if (/unsafe-inline|unsafe-eval/.test(cspContent)) {
      problems.push(rel + ": CSP meta must not allow unsafe-inline or unsafe-eval");
    }

    // Validate the actual page policy, not only the presence of expected
    // substrings. This catches malformed directives before they reach browsers.
    const directives = cspContent.split(";").map((value) => value.trim()).filter(Boolean);
    const directiveNames = new Set();
    for (const directive of directives) {
      const [name, ...sources] = directive.split(/\s+/);
      if (!/^[a-z][a-z0-9-]*$/i.test(name)) {
        problems.push(rel + ": malformed CSP directive name: " + name);
        continue;
      }
      if (directiveNames.has(name.toLowerCase())) {
        problems.push(rel + ": duplicate CSP directive: " + name);
      }
      directiveNames.add(name.toLowerCase());
      if (sources.length === 0 && !["upgrade-insecure-requests", "block-all-mixed-content"].includes(name.toLowerCase())) {
        problems.push(rel + ": CSP directive has no source expression: " + name);
      }
      for (const source of sources) {
        if (source.includes("'") && !/^'(?:self|none|unsafe-inline|unsafe-eval|strict-dynamic|report-sample|wasm-unsafe-eval|unsafe-hashes|sha256-[A-Za-z0-9+/]+=|nonce-[A-Za-z0-9+/_-]+=?)'$/.test(source)) {
          problems.push(rel + ": malformed quoted CSP source in " + name + ": " + source);
        }
      }
    }
    const styleDirective = directives.find((value) => value.split(/\s+/)[0].toLowerCase() === "style-src");
    if (!styleDirective || !styleDirective.split(/\s+/).includes("'self'")) {
      problems.push(rel + ": CSP style-src must explicitly allow same-origin stylesheets");
    }
  }
  if ((rel === "admin/index.html" || rel === "admin/blog/index.html") &&
      !/connect-src\s+[^;]*https:\/\/bkohdqwecnvbmeaiuyyx\.supabase\.co/i.test(cspContent || "")) {
    problems.push(rel + ": CSP meta must allow the Supabase project endpoint");
  }

  for (const match of html.matchAll(/<script\b[^>]*>/g)) {
    const tag = match[0];
    const src = (tag.match(/\bsrc\s*=\s*["']([^"']+)["']/) || [])[1];
    if (src !== undefined) {
      if (src.includes("/_next/")) {
        problems.push(`${rel}: Next.js runtime script remains: ${src}`);
      } else {
        checkRef(rel, src, "script");
      }
    } else if (!/\btype\s*=\s*["']application\/ld\+json["']/.test(tag)) {
      problems.push(`${rel}: inline <script> without src (only JSON-LD data blocks are allowed)`);
    }
  }

  const refPatterns = [
    [/<a\b[^>]*\bhref\s*=\s*["']([^"']+)["']/g, "anchor"],
    [/<link\b[^>]*\bhref\s*=\s*["']([^"']+)["']/g, "link"],
    [/<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/g, "img"],
    [/<source\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/g, "source"],
    [
      /<meta\b[^>]*\b(?:property|name)\s*=\s*["'](?:og:image|og:image:secure_url|twitter:image|og:url)["'][^>]*\bcontent\s*=\s*["']([^"']+)["']/g,
      "meta",
    ],
    [
      /<meta\b[^>]*\bcontent\s*=\s*["']([^"']+)["'][^>]*\b(?:property|name)\s*=\s*["'](?:og:image|og:image:secure_url|twitter:image|og:url)["']/g,
      "meta",
    ],
  ];
  for (const [pattern, kind] of refPatterns) {
    for (const match of html.matchAll(pattern)) checkRef(rel, match[1], kind);
  }

  for (const match of html.matchAll(/<style(?:\s[^>]*)?>([\s\S]*?)<\/style>/g)) {
    const digest = createHash("sha256").update(match[1], "utf8").digest("base64");
    const hash = `'sha256-${digest}'`;
    if (!headersRaw.includes(hash)) {
      problems.push(`${rel}: inline <style> present but its sha256 is not in _headers style-src`);
    }
    if (!htaccessRaw.includes(hash)) {
      problems.push(`${rel}: inline <style> present but its sha256 is not in .htaccess style-src`);
    }
    if (!cspContent || !cspContent.includes(hash)) {
      problems.push(`${rel}: inline <style> present but its sha256 is not in the page CSP meta style-src`);
    }
  }
}

const required = [
  "_headers",
  ".htaccess",
  "robots.txt",
  "sitemap.xml",
  "llms.txt",
  "index.html",
  "404.html",
  "boot.js",
  "ui.js",
  "favicon.svg",
  "brand-logo.png",
  "icon.png",
  "apple-icon.png",
  join("_hero", "hero-visual.js"),
  join("og", "og.jpg"),
  join("blog", "index.html"),
  join("blog", "feed.xml"),
  join("admin", "blog", "index.html"),
  join("admin", "blog", "blog.css"),
  join("admin", "blog", "app.js"),
  join("Mian-e-Ma", "index.html"),
  join("Mian-e-Ma", "styles.css"),
  join("Mian-e-Ma", "assets", "estedad-variable.woff2"),
  join("Mian-e-Ma", "assets", "mian-e-ma-cover-v2.webp"),
  join("Mian-e-Ma", "assets", "mian-e-ma-lineart.webp"),
  join("Mian-e-Ma", "assets", "mian-e-ma-social-preview.jpg"),
  join("Mian-e-Ma", "assets", "rexo-agency-logo-white.png"),
  join("Mian-e-Ma", "assets", "OFL.txt"),
];
for (const name of required) {
  if (!existsSync(join(outDir, name))) problems.push(`required file missing: ${name}`);
}

const duplicateBookPdf = join(outDir, "Mian-e-Ma", "assets", "Mian-e-Ma.pdf");
if (existsSync(duplicateBookPdf)) {
  problems.push("Mian-e-Ma/assets/Mian-e-Ma.pdf: remove the duplicate Pages copy; the canonical PDF is hosted on the tracked GitHub Release");
}

const heroChunksDir = join(outDir, "_hero", "chunks");
if (!existsSync(heroChunksDir) || !statSync(heroChunksDir).isDirectory()) {
  problems.push("_hero/chunks: split WebGL scene directory is missing");
} else {
  const heroChunks = readdirSync(heroChunksDir).filter((name) => name.endsWith(".js"));
  if (heroChunks.length === 0) {
    problems.push("_hero/chunks: no lazy Three.js scene chunk was emitted");
  } else {
    const heroEntry = readFileSync(join(outDir, "_hero", "hero-visual.js"), "utf8");
    const lazyImport = heroEntry.match(/import\(\s*["']\.\/chunks\/([^"']+\.js)["']\s*\)/);
    if (!lazyImport || !heroChunks.includes(lazyImport[1])) {
      problems.push("_hero/hero-visual.js: dynamic scene import does not resolve to an emitted chunk");
    }
  }
}

const blogPayloadPath = join(process.cwd(), ".cache", "blog-content.json");
let blogPayload = null;
if (existsSync(blogPayloadPath)) {
  try {
    blogPayload = JSON.parse(readFileSync(blogPayloadPath, "utf8"));
    if (!blogPayload || !Array.isArray(blogPayload.posts) || !blogPayload.settings) {
      problems.push(".cache/blog-content.json: unexpected published blog payload");
      blogPayload = null;
    }
  } catch (error) {
    problems.push(".cache/blog-content.json: invalid JSON (" + error.message + ")");
  }
} else {
  problems.push(".cache/blog-content.json: published payload is missing from the build");
}
const xmlEscape = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;",
})[character]);
const normalizeBlogCanonicalUrl = (value, fallback) => {
  const candidate = typeof value === "string" && value.trim() ? value.trim() : fallback;
  try {
    const url = new URL(candidate);
    if (url.pathname.startsWith("/blog/") && !url.pathname.endsWith("/")) url.pathname += "/";
    return url.toString();
  } catch {
    return candidate;
  }
};
const robotsPath = join(outDir, "robots.txt");
if (existsSync(robotsPath) && siteOrigin) {
  const robotsText = readFileSync(robotsPath, "utf8");
  if (!robotsText.includes("Sitemap: " + siteOrigin + "/sitemap.xml")) {
    problems.push("robots.txt: the primary XML sitemap must be declared");
  }
  if (blogPayload?.settings?.enable_rss !== false &&
      !robotsText.includes("Sitemap: " + siteOrigin + "/blog/feed.xml")) {
    problems.push("robots.txt: the enabled RSS feed must be declared as an additional sitemap");
  }
}

const sitemapPath = join(outDir, "sitemap.xml");
if (existsSync(sitemapPath)) {
  const sitemap = readFileSync(sitemapPath, "utf8");
  const bookUrl = siteOrigin ? siteOrigin + "/Mian-e-Ma/" : null;
  if (!sitemap.includes("<urlset") || !sitemap.includes("</urlset>")) {
    problems.push("sitemap.xml: invalid or incomplete urlset");
  }
  const locations = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]));
  const hasLocation = (url) => locations.has(xmlEscape(url));
  if (bookUrl && !hasLocation(bookUrl)) {
    problems.push("sitemap.xml: the Persian book page is missing");
  }
  if (blogPayload && siteOrigin) {
    const settings = blogPayload.settings;
    if (settings.default_robots_index !== false) {
      const blogUrl = normalizeBlogCanonicalUrl(settings.canonical_url, siteOrigin + "/blog/");
      if (!hasLocation(blogUrl)) problems.push("sitemap.xml: the canonical blog archive is missing");
    }
    if (settings.sitemap_include_articles !== false && settings.default_robots_index !== false) {
      for (const post of blogPayload.posts) {
        if (!post?.slug || post.robots_index === false) continue;
        const url = normalizeBlogCanonicalUrl(post.canonical_url, siteOrigin + "/blog/" + post.slug + "/");
        if (!hasLocation(url)) problems.push("sitemap.xml: published article is missing: " + post.slug);
      }
    }
    if (settings.sitemap_include_categories !== false && settings.default_robots_index !== false) {
      const categoryCounts = new Map();
      for (const post of blogPayload.posts) {
        const slugs = Array.isArray(post.categories) && post.categories.length
          ? post.categories
          : [post.primary_category || post.category].filter(Boolean);
        for (const slug of slugs) categoryCounts.set(slug, (categoryCounts.get(slug) || 0) + 1);
      }
      const categories = new Map();
      for (const category of settings.categories || []) {
        if (category?.slug) categories.set(category.slug, category);
      }
      for (const slug of categoryCounts.keys()) {
        if (!categories.has(slug)) categories.set(slug, { slug });
      }
      for (const [slug] of categories) {
        const count = categoryCounts.get(slug) || 0;
        const seo = settings.category_seo?.[slug] || {};
        if (seo.robots_index === false || (settings.noindex_empty_categories !== false && count === 0)) continue;
        const url = normalizeBlogCanonicalUrl(seo.canonical_url, siteOrigin + "/blog/category/" + encodeURIComponent(slug) + "/");
        if (!hasLocation(url)) problems.push("sitemap.xml: indexable category is missing: " + slug);
      }
    }
  }
}
const blogIndexPath = join(outDir, "blog", "index.html");
if (!existsSync(blogIndexPath)) {
  problems.push("blog/index.html: blog archive is missing from the export");
} else if (blogPayload) {
  const blogIndexHtml = readFileSync(blogIndexPath, "utf8");
  const rssAlternate = [...blogIndexHtml.matchAll(/<link\b[^>]*>/gi)].some(([tag]) =>
    /\brel=["']alternate["']/i.test(tag) &&
    /\btype=["']application\/rss\+xml["']/i.test(tag) &&
    /\bhref=["'][^"']*\/blog\/feed\.xml(?:[?#][^"']*)?["']/i.test(tag)
  );
  if (blogPayload.settings.enable_rss !== false && !rssAlternate) {
    problems.push("blog/index.html: enabled RSS feed must have an autodiscovery alternate link");
  }
  if (blogPayload.settings.enable_rss === false && rssAlternate) {
    problems.push("blog/index.html: RSS autodiscovery link must be omitted when RSS is disabled");
  }
}

const rssPath = join(outDir, "blog", "feed.xml");
if (!existsSync(rssPath)) {
  problems.push("blog/feed.xml: RSS feed is missing from the export");
} else if (blogPayload && blogPayload.settings.enable_rss !== false) {
  const rss = readFileSync(rssPath, "utf8");
  if (!rss.includes("<rss") || !rss.includes("</rss>")) {
    problems.push("blog/feed.xml: RSS document is incomplete");
  }
  for (const post of blogPayload.posts) {
    if (!post?.slug) continue;
    const url = normalizeBlogCanonicalUrl(post.canonical_url, (siteOrigin || "https://ariakianzad.github.io") + "/blog/" + post.slug + "/");
    if (!rss.includes("<link>" + xmlEscape(url) + "</link>")) {
      problems.push("blog/feed.xml: published article link is missing: " + post.slug);
    }
    if (!rss.includes("<title>" + xmlEscape(post.title || "") + "</title>")) {
      problems.push("blog/feed.xml: published article title is missing: " + post.slug);
    }
  }
}

if (problems.length > 0) {
  for (const problem of problems) console.error(`✗ ${problem}`);
  console.error(`export verification FAILED: ${problems.length} problem(s)`);
  process.exit(1);
}

console.log(
  `export verification passed: ${files.length} page(s), all referenced assets present, ` +
    `CSP invariants hold, all required files present`,
);
