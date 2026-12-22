"use client";

import { useSyncExternalStore } from "react";

const SITE_THEME_KEY = "aria-site-theme-v1";
const READING_KEY = "aria-blog-reading-preferences-v1";
const THEME_CHANGE_EVENT = "aria-theme-change";

type Theme = "light" | "dark";

function readTheme(): Theme {
  return document.documentElement.dataset.siteTheme === "light" ? "light" : "dark";
}

function subscribeToTheme(onStoreChange: () => void) {
  window.addEventListener(THEME_CHANGE_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);

  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

function persistTheme(theme: Theme) {
  document.documentElement.dataset.siteTheme = theme;
  document.documentElement.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#151725" : "#F4F5F7");

  try {
    window.localStorage.setItem(SITE_THEME_KEY, theme);
    const current = JSON.parse(window.localStorage.getItem(READING_KEY) || "{}");
    window.localStorage.setItem(READING_KEY, JSON.stringify({
      ...current,
      theme,
    }));
  } catch {
    // The active page still changes theme when browser storage is unavailable.
  }

  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    readTheme,
    () => "dark",
  );

  function toggleTheme() {
    persistTheme(theme === "dark" ? "light" : "dark");
  }

  return (
    <button
      className="theme-toggle"
      type="button"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={theme === "dark"}
      title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      data-theme-toggle
    >
      <span className="theme-toggle__orbit" aria-hidden="true">
        <svg className="theme-toggle__sun" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="3.7" />
          <path d="M12 1.8v2.1M12 20.1v2.1M4.79 4.79l1.48 1.48m11.46 11.46 1.48 1.48M1.8 12h2.1m16.2 0h2.1M4.79 19.21l1.48-1.48M17.73 6.27l1.48-1.48" />
        </svg>
        <svg className="theme-toggle__moon" viewBox="0 0 24 24" fill="none">
          <path d="M19.2 15.1A8.3 8.3 0 0 1 8.9 4.8 8.5 8.5 0 1 0 19.2 15.1Z" />
          <path d="m16.8 3 .55 1.65L19 5.2l-1.65.55L16.8 7.4l-.55-1.65L14.6 5.2l1.65-.55L16.8 3Z" />
        </svg>
      </span>
      <span className="theme-toggle__track" aria-hidden="true"><span /></span>
    </button>
  );
}
