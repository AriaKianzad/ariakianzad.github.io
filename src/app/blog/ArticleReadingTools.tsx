"use client";

import { useEffect, useState } from "react";

type ReaderTheme = "light" | "paper" | "dark";
type Props = { storageKey: string; language?: "fa" | "en" };

const STORAGE_KEY = "aria-blog-reading-preferences-v1";

export function ArticleReadingTools({ storageKey, language = "fa" }: Props) {
  const isFa = language === "fa";
  const [fontScale, setFontScale] = useState(1);
  const [theme, setTheme] = useState<ReaderTheme>("light");
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let savedPreferences: { fontScale?: number; theme?: ReaderTheme } | null = null;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) savedPreferences = JSON.parse(saved) as { fontScale?: number; theme?: ReaderTheme };
    } catch {
      // Preferences remain usable when browser storage is unavailable.
    }
    const frame = window.requestAnimationFrame(() => {
      if (savedPreferences) {
        if (typeof savedPreferences.fontScale === "number" && savedPreferences.fontScale >= 0.9 && savedPreferences.fontScale <= 1.25) {
          setFontScale(savedPreferences.fontScale);
        }
        if (savedPreferences.theme === "light" || savedPreferences.theme === "paper" || savedPreferences.theme === "dark") {
          setTheme(savedPreferences.theme);
        }
      }
      setReady(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const main = document.querySelector<HTMLElement>(".blog-article-main");
    if (main) {
      main.dataset.readerTheme = theme;
      main.style.setProperty("--reader-font-scale", String(fontScale));
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ fontScale, theme }));
    } catch {
      // Preferences still apply to the current page without browser storage.
    }
  }, [fontScale, theme, ready, storageKey]);

  useEffect(() => {
    const updateProgress = () => {
      const article = document.querySelector<HTMLElement>(".blog-prose-content");
      if (!article) return;
      const articleTop = article.getBoundingClientRect().top + window.scrollY;
      const articleHeight = article.scrollHeight;
      const start = articleTop;
      const end = articleTop + articleHeight - window.innerHeight * 0.72;
      const next = end <= start
        ? (window.scrollY >= start ? 100 : 0)
        : Math.min(100, Math.max(0, ((window.scrollY - start) / (end - start)) * 100));
      setProgress(Math.round(next));
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, [storageKey]);

  const adjustFont = (amount: number) => {
    setFontScale((current) => Math.min(1.25, Math.max(0.9, Math.round((current + amount) * 100) / 100)));
  };

  return (
    <>
      <div
        className="blog-reading-progress"
        role="progressbar"
        aria-label={isFa ? "میزان پیشرفت مطالعه مقاله" : "Article reading progress"}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
      >
        <span style={{ width: progress + "%" }} />
      </div>
      <section className="blog-reading-tools blog-container" aria-label={isFa ? "تنظیمات مطالعه" : "Reading preferences"} dir={isFa ? "rtl" : "ltr"}>
        <span className="blog-reading-tools-label">{isFa ? "تنظیم مطالعه" : "Reading settings"}</span>
        <div className="blog-reading-font" role="group" aria-label={isFa ? "اندازه متن" : "Text size"}>
          <button type="button" onClick={() => adjustFont(-0.05)} disabled={fontScale <= 0.9} aria-label={isFa ? "کوچک‌تر کردن متن" : "Decrease text size"}>A−</button>
          <span aria-live="polite">{Math.round(fontScale * 100).toLocaleString(isFa ? "fa-IR" : "en-US")}٪</span>
          <button type="button" onClick={() => adjustFont(0.05)} disabled={fontScale >= 1.25} aria-label={isFa ? "بزرگ‌تر کردن متن" : "Increase text size"}>A+</button>
        </div>
        <div className="blog-reading-themes" role="group" aria-label={isFa ? "حالت نمایش" : "Display theme"}>
          <button type="button" className={theme === "light" ? "is-active" : ""} aria-pressed={theme === "light"} onClick={() => setTheme("light")}>{isFa ? "روشن" : "Light"}</button>
          <button type="button" className={theme === "paper" ? "is-active" : ""} aria-pressed={theme === "paper"} onClick={() => setTheme("paper")}>{isFa ? "کاغذی" : "Paper"}</button>
          <button type="button" className={theme === "dark" ? "is-active" : ""} aria-pressed={theme === "dark"} onClick={() => setTheme("dark")}>{isFa ? "تیره" : "Dark"}</button>
        </div>
        <span className="blog-reading-progress-label" aria-live="off">{progress.toLocaleString(isFa ? "fa-IR" : "en-US")}٪ {isFa ? "مطالعه شده" : "read"}</span>
        <button type="button" className="blog-reading-reset" onClick={() => { setFontScale(1); setTheme("light"); }}>
          {isFa ? "بازنشانی" : "Reset"}
        </button>
      </section>
    </>
  );
}
