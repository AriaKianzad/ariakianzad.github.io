(() => {
  "use strict";
  const SITE_THEME_KEY = "aria-site-theme-v1";
  const READING_KEY = "aria-blog-reading-preferences-v1";
  let theme = "dark";

  try {
    const stored = window.localStorage.getItem(SITE_THEME_KEY);
    if (stored === "light" || stored === "dark") {
      theme = stored;
    } else {
      const reading = JSON.parse(window.localStorage.getItem(READING_KEY) || "{}");
      theme = reading.theme === "dark" ? "dark" : (reading.theme === "light" || reading.theme === "paper" ? "light" : "dark");
      window.localStorage.setItem(SITE_THEME_KEY, theme);
    }
  } catch {
    theme = "dark";
  }

  const apply = (value) => {
    const next = value === "light" ? "light" : "dark";
    document.documentElement.dataset.siteTheme = next;
    document.documentElement.style.colorScheme = next;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "dark" ? "#151725" : "#F4F5F7");
  };

  apply(theme);
  window.addEventListener("storage", (event) => {
    if (event.key === SITE_THEME_KEY) apply(event.newValue);
  });
})();
