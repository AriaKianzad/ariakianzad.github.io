import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const files = [
  "src/app/layout.tsx",
  "src/components/SiteChrome.tsx",
  "src/app/blog/[slug]/page.tsx",
  "scripts/fetch-blog-content.mjs",
  "public/admin/blog/index.html",
  "public/admin/blog/app.js",
  "supabase/functions/blog-admin/index.ts",
];
const [layout, chrome, article, fetchBlog, adminHtml, adminApp, adminEdge] =
  await Promise.all(files.map((path) => readFile(path, "utf8")));

assert.match(layout, /<html lang="fa"/, "Persian blog pages need a Persian document language");
assert.match(chrome, /<main id="main" tabIndex=\{-1\} lang="en">/, "the English homepage must declare its own language");
assert.match(chrome, /<header className="site-header" data-header lang="en">[\s\S]*<footer className="site-footer" lang="en">/, "the English homepage header and footer must declare their own language");
assert.match(chrome, /<a href="\/Mian-e-Ma\/" lang="fa">/, "the Persian book link in the English footer must retain its language");

const metadata = article.slice(
  article.indexOf("export async function generateMetadata"),
  article.indexOf("export default async function BlogArticlePage"),
);
assert.equal(
  (metadata.match(/title: post\.title/g) || []).length,
  3,
  "HTML title, Open Graph title and Twitter title must all use the visible article title",
);
assert.ok(!metadata.includes("settings.default_og_title"), "the global blog title must not override an article's social title");

assert.match(
  fetchBlog,
  /\.map\(\(post\)=>\(\{\.\.\.post,seo_title:post\.title,og_title:post\.title\}\)\)/,
  "the static build must normalize article title fields from the authoritative title",
);
assert.match(adminHtml, /id="post-seo-title"[^>]*readonly/, "the SEO title must not drift from the article title in the CMS");
assert.match(adminHtml, /id="post-og-title"[^>]*readonly/, "the social title must not drift from the article title in the CMS");
assert.match(adminApp, /post\.seo_title=post\.title/, "the editor payload must synchronize the SEO title");
assert.match(adminApp, /post\.og_title=post\.title/, "the editor payload must synchronize the social title");
assert.match(adminApp, /"#post-seo-title":"title"/, "the SEO preview field must display the authoritative title");
assert.match(adminApp, /"#post-og-title":"title"/, "the social preview field must display the authoritative title");
assert.match(adminEdge, /seo_title: title/, "the trusted CMS write endpoint must enforce the SEO title");
assert.match(adminEdge, /og_title: title/, "the trusted CMS write endpoint must enforce the social title");

console.log("Blog title contract OK: article, SEO, social, CMS and document-language signals stay aligned.");
