import { getBlogPosts, getBlogSettings, getBlogCategoryName, getPostCategorySlugs, normalizeBlogCanonicalUrl } from "@/lib/blog-data";
import { site } from "@/lib/site";

export const dynamic = "force-static";

function xml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;",
  })[character] || character);
}

export function GET() {
  const settings = getBlogSettings();
  const blogUrl = normalizeBlogCanonicalUrl(settings.canonical_url, site.url + "/blog/");
  const posts = getBlogPosts();
  const latestBuildTimestamp = [
    Date.parse(settings.updated_at || ""),
    ...posts.map((post) => Date.parse(post.updated_at || post.published_at)),
  ]
    .filter((timestamp) => Number.isFinite(timestamp))
    .reduce((latest, timestamp) => Math.max(latest, timestamp), 0);
  const lastBuildDate = new Date(latestBuildTimestamp || Date.now()).toUTCString();
  const channelDescription =
    settings.description?.trim() ||
    settings.default_meta_description?.trim() ||
    "یادداشت‌هایی درباره برند، معنا و ارتباط از آریا کیانزاد.";
  const items = posts.map((post) => {
    const articleUrl = normalizeBlogCanonicalUrl(post.canonical_url, site.url + "/blog/" + post.slug + "/");
    return [
    "<item>",
    "<title>" + xml(post.title) + "</title>",
    "<link>" + xml(articleUrl) + "</link>",
    "<guid isPermaLink=\"true\">" + xml(articleUrl) + "</guid>",
    "<description>" + xml(post.excerpt || post.meta_description || "") + "</description>",
    "<pubDate>" + new Date(post.published_at).toUTCString() + "</pubDate>",
    ...getPostCategorySlugs(post).map((slug) => "<category>" + xml(getBlogCategoryName(slug)) + "</category>"),
    "</item>",
  ].join("");
  }).join("");
  const body = '<?xml version="1.0" encoding="UTF-8"?>' +
    '<rss version="2.0"><channel><title>' + xml(settings.title) + '</title>' +
    '<link>' + xml(blogUrl) + '</link><description>' + xml(channelDescription) + '</description>' +
    '<lastBuildDate>' + lastBuildDate + '</lastBuildDate>' +
    '<language>' + (settings.default_language === "fa" ? "fa-ir" : "en-us") + '</language>' +
    items + '</channel></rss>';
  return new Response(body, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
