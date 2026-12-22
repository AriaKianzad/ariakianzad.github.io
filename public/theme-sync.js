(() => {
  "use strict";

  const SITE_THEME_KEY = "aria-site-theme-v1";
  const READING_KEY = "aria-blog-reading-preferences-v1";
  const root = document.documentElement;

  function readStoredTheme() {
    try {
      const stored = window.localStorage.getItem(SITE_THEME_KEY);
      if (stored === "light" || stored === "dark") return stored;

      const reading = JSON.parse(window.localStorage.getItem(READING_KEY) || "{}");
      const legacy = reading.theme;
      const theme = legacy === "light" || legacy === "paper" ? "light" : "dark";
      window.localStorage.setItem(SITE_THEME_KEY, theme);
      return theme;
    } catch {
      return "dark";
    }
  }

  function updateToggleControls(theme) {
    const isDark = theme === "dark";
    document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
      button.setAttribute("aria-pressed", String(isDark));
      const label = isDark ? "Switch to light mode" : "Switch to dark mode";
      button.setAttribute("aria-label", label);
      button.setAttribute("title", label);
    });
  }

  function applyTheme(value, persist = false) {
    const theme = value === "light" ? "light" : "dark";
    root.dataset.siteTheme = theme;
    root.style.colorScheme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      "content",
      theme === "dark" ? "#151725" : "#F4F5F7"
    );

    if (persist) {
      try {
        window.localStorage.setItem(SITE_THEME_KEY, theme);
        const current = JSON.parse(window.localStorage.getItem(READING_KEY) || "{}");
        window.localStorage.setItem(READING_KEY, JSON.stringify({ ...current, theme }));
      } catch {
        // The current page still changes theme when storage is unavailable.
      }
    }

    updateToggleControls(theme);
    window.dispatchEvent(new Event("aria-theme-change"));
  }

  applyTheme(readStoredTheme());

  // Delegate from document so the control works without React hydration and
  // remains functional when Next.js replaces the header during navigation.
  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const button = target?.closest("[data-theme-toggle]");
    if (!button) return;

    event.preventDefault();
    const current = root.dataset.siteTheme === "light" ? "light" : "dark";
    applyTheme(current === "dark" ? "light" : "dark", true);
  });

  // Keep the control's accessible state correct after client-side navigation.
  const syncControls = () => updateToggleControls(root.dataset.siteTheme === "light" ? "light" : "dark");
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", syncControls, { once: true });
  } else {
    syncControls();
  }
  window.addEventListener("pageshow", syncControls);
  if ("MutationObserver" in window) {
    new MutationObserver(syncControls).observe(root, { attributes: true, attributeFilter: ["data-site-theme"] });
  }

  window.addEventListener("storage", (event) => {
    if (event.key === SITE_THEME_KEY) applyTheme(event.newValue);
  });
})();
