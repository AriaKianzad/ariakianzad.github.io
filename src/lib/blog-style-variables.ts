import { createHash } from "node:crypto";
import type { BlogPost, BlogSettings } from "./blog-data";

function boundedNumber(value: unknown, min: number, max: number, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : fallback;
}

export function getBlogThemeStyles(settings: BlogSettings): string {
  const headingScale = boundedNumber(settings.heading_scale, 0.85, 1.2, 1);
  const lineHeight = boundedNumber(settings.body_line_height, 1.6, 2.4, 1.95);
  const theme = ["dark", "white", "warm"].includes(settings.background_theme) ? settings.background_theme : "dark";
  const rawAccent = typeof settings.accent_color === "string" && /^#[0-9a-f]{6}$/i.test(settings.accent_color)
    ? settings.accent_color
    : "#D8F36A";
  const normalizedAccent = ["#a86f54", "#7b3f58", "#782c44"].includes(rawAccent.toLowerCase())
    ? "#D8F36A"
    : rawAccent;
  const accent = theme === "dark"
    ? normalizedAccent
    : normalizedAccent.toLowerCase() === "#d8f36a"
      ? "#4C6417"
      : normalizedAccent;
  return `.blog-theme{--blog-heading-scale:${headingScale};--blog-line-height:${lineHeight}}.blog-theme.theme-${theme}:not([data-reader-theme]){--blog-accent:${accent}}`;
}

export function getBlogArticleStyles(post: BlogPost, settings: BlogSettings): string {
  const configuredLineHeight = Number(settings.body_line_height);
  const persianLineHeight = Number.isFinite(configuredLineHeight)
    ? Math.min(2.4, Math.max(1.6, configuredLineHeight))
    : 1.95;
  const articleLineHeight = post.language === "fa" ? persianLineHeight : 1.7;
  const paragraphGap = post.language === "fa" ? articleLineHeight * 1.05 : 1.45;
  return `.blog-article-main{--post-accent:var(--blog-accent);--blog-line-height:${articleLineHeight};--blog-paragraph-gap:${paragraphGap}em}`;
}

export function getBlogInlineStyleHashes(settings: BlogSettings, posts: BlogPost[]): string {
  const styles = new Set<string>([
    getBlogThemeStyles(settings),
    ...posts.map((post) => getBlogArticleStyles(post, settings)),
  ]);
  return [...styles]
    .map((css) => "'sha256-" + createHash("sha256").update(css, "utf8").digest("base64") + "'")
    .join(" ");
}
