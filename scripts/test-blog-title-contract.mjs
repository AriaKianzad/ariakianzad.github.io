import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const files = [
  "src/app/layout.tsx",
  "src/app/blog/layout.tsx",
  "src/components/SiteChrome.tsx",
  "src/app/blog/[slug]/page.tsx",
  "scripts/fetch-blog-content.mjs",
  "public/admin/blog/index.html",
  "public/admin/blog/app.js",
  "supabase/functions/blog-admin/index.ts",
];
const [layout, blogLayout, chrome, article, fetchBlog, adminHtml, adminApp, adminEdge] =
  await Promise.all(files.map((path) => readFile(path, "utf8")));

assert.match(layout, /<html lang="en"/, "the portfolio document language must match its English primary content");
assert.match(blogLayout, /<div\s+lang=\{language\}/, "the Persian blog layout must declare its own language independently of the portfolio document");
assert.match(chrome, /<main id="main" tabIndex=\{-1\} lang="en">/, "the English homepage must declare its own language");
assert.match(chrome, /<header className="site-header" data-header lang="en">[\s\S]*<footer className="site-footer" lang="en">/, "the English homepage header and footer must declare their own language");
assert.match(chrome, /<a href="\/Mian-e-Ma\/" lang="fa">/, "the Persian book link in the English footer must retain its language");

const metadata = article.slice(
  article.indexOf("export async function generateMetadata"),
  article.indexOf("export default async function BlogArticlePage"),
);
assert.match(metadata, /title: post\.seo_title \|\| post\.title/, "HTML title must use SEO title with visible-title fallback");
assert.equal(
  (metadata.match(/title: post\.og_title \|\| post\.title/g) || []).length,
  2,
  "Open Graph and Twitter titles must use the independent social title with visible-title fallback",
);
assert.ok(article.includes("headline: post.title"), "structured-data headline must preserve the visible article title");
assert.ok(!metadata.includes("settings.default_og_title"), "the global blog title must not override an article's social title");

assert.match(
  fetchBlog,
  /\.map\(\(post\)=>\(\{\.\.\.post,seo_title:post\.seo_title\|\|post\.title,og_title:post\.og_title\|\|post\.title\}\)\)/,
  "the static build must preserve custom metadata titles and only fall back when empty",
);
assert.match(adminHtml, /id="post-seo-title"[^>]*data-field="seo_title"/, "the SEO title must be independently editable in the CMS");
assert.match(adminHtml, /id="post-og-title"[^>]*data-field="og_title"/, "the social title must be independently editable in the CMS");
assert.doesNotMatch(adminHtml, /id="post-(?:seo|og)-title"[^>]*readonly/, "metadata title fields must not be readonly");
assert.match(adminApp, /"#post-seo-title":"seo_title"/, "the editor must load the stored SEO title");
assert.match(adminApp, /"#post-og-title":"og_title"/, "the editor must load the stored social title");
assert.match(adminApp, /post\.seo_title=String\(post\.seo_title\|\|""\)\.trim\(\)\|\|post\.title/, "the editor must preserve custom SEO titles and fall back only when empty");
assert.match(adminApp, /post\.og_title=String\(post\.og_title\|\|""\)\.trim\(\)\|\|post\.title/, "the editor must preserve custom social titles and fall back only when empty");
assert.doesNotMatch(adminApp, /\$\("#post-(?:seo|og)-title"\)\.value=\$\("#post-title"\)\.value/, "editing the visible title must not overwrite metadata titles");
assert.match(adminEdge, /seo_title: textValue\(input\?\.seo_title, 75, "عنوان SEO"\) \|\| title/, "the trusted CMS endpoint must preserve the SEO title");
assert.match(adminEdge, /og_title: textValue\(input\?\.og_title, 100, "عنوان اشتراک‌گذاری"\) \|\| title/, "the trusted CMS endpoint must preserve the social title");

console.log("Blog title contract OK: visible, SEO and social titles remain independently editable and render through the build.");
