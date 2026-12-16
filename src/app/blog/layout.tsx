import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { getBlogSettings } from "@/lib/blog-data";
import { getBlogThemeStyles } from "@/lib/blog-style-variables";
import "./blog.css";
import "./blog-redesign.css";
import "./identity.css";

export const metadata: Metadata = {
  icons: {
    icon: [
      { url: "/favicon.svg?v=20261215-3", type: "image/svg+xml" },
      { url: "/icon.png?v=20261215-1", type: "image/png", sizes: "512x512" },
    ],
    shortcut: ["/favicon.svg?v=20261215-3"],
    apple: [{ url: "/apple-icon.png?v=20261215-1", type: "image/png", sizes: "180x180" }],
  },
};

export function generateViewport(): Viewport {
  const theme = getBlogSettings().background_theme;
  const themeColors: Record<string, string> = {
    dark: "#04090C",
    white: "#EDF3F6",
    warm: "#F6F1E9",
    light: "#EDF3F6",
    paper: "#04090C",
  };
  return { themeColor: themeColors[theme] || themeColors.dark };
}

export default function BlogLayout({ children }: { children: ReactNode }) {
  const settings = getBlogSettings();
  const language = settings.default_language === "en" ? "en" : "fa";
  const direction = language === "fa" ? "rtl" : "ltr";
  const themeStyles = getBlogThemeStyles(settings);
  return (
    <div
      lang={language}
      dir={direction}
      className={"blog-theme theme-" + (settings.background_theme || "dark") + " layout-" + (settings.layout_style || "editorial") + " cards-" + (settings.card_style || "editorial")}
    >
      <style>{themeStyles}</style>
      <script src="/admin/config.js" />
      <script src="/blog-ad-click.js" />
      <script src="/blog-listing.js" defer />
      {children}
    </div>
  );
}
