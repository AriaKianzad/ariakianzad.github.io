import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { getBlogPosts, getBlogCategories, getBlogSettings, normalizeBlogCanonicalUrl } from "@/lib/blog-data";

export const dynamic = "force-static";

// The book landing page received a significant content and structured-data
// update on 2026-11-28. Keep this date tied to that verified change rather
// than the sitemap generation/build time.
const bookLastModified = new Date("2026-11-28T00:00:00.000Z");

export default function sitemap(): MetadataRoute.Sitemap {
  const settings = getBlogSettings();
  const allPosts = getBlogPosts();
  const latestModified = (items: typeof allPosts, settingsUpdatedAt = "") => {
    const timestamps = [
      Date.parse(settingsUpdatedAt),
      ...items.map((post) => Date.parse(post.updated_at || post.published_at)),
    ].filter((timestamp) => Number.isFinite(timestamp));
    return timestamps.length ? new Date(Math.max(...timestamps)) : undefined;
  };
  const posts = settings.sitemap_include_articles && settings.default_robots_index
    ? allPosts.filter((post) => post.robots_index !== false)
    : [];
  const archiveLastModified = latestModified(allPosts, settings.updated_at);
  const categories = settings.sitemap_include_categories && settings.default_robots_index
    ? getBlogCategories().filter((category) => {
        const seo = settings.category_seo?.[category.slug];
        if (seo?.robots_index === false) return false;
        if (settings.noindex_empty_categories && category.count === 0) return false;
        return true;
      })
    : [];

  return [
    { url: new URL("/", site.url).toString() },
    {
      url: new URL("/Mian-e-Ma/", site.url).toString(),
      lastModified: bookLastModified,
    },
    ...(settings.default_robots_index ? [{
      url: normalizeBlogCanonicalUrl(settings.canonical_url, new URL("/blog/", site.url).toString()),
      ...(archiveLastModified ? { lastModified: archiveLastModified } : {}),
    }] : []),
    { url: new URL("/blog/contact/", site.url).toString() },
    ...categories.map((category) => {
      const categoryPosts = allPosts.filter((post) => {
        const slugs = Array.isArray(post.categories) && post.categories.length
          ? post.categories
          : [post.primary_category || post.category].filter(Boolean);
        return slugs.includes(category.slug);
      });
      const categoryLastModified = latestModified(categoryPosts, settings.updated_at);
      return {
        url: normalizeBlogCanonicalUrl(settings.category_seo?.[category.slug]?.canonical_url,
          new URL("/blog/category/" + encodeURIComponent(category.slug) + "/", site.url).toString()),
        ...(categoryLastModified ? { lastModified: categoryLastModified } : {}),
      };
    }),
    ...posts.map((post) => ({
      url: normalizeBlogCanonicalUrl(post.canonical_url, new URL("/blog/" + post.slug + "/", site.url).toString()),
      lastModified: new Date(post.updated_at || post.published_at),
    })),
  ];
}
