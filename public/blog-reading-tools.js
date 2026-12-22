(() => {
  "use strict";

  const STORAGE_KEY = "aria-blog-reading-preferences-v1";
  const SCALES = [0.9, 0.95, 1, 1.05, 1.1, 1.15, 1.2, 1.25];
  const THEMES = ["light", "paper", "dark"];

  function readPreferences() {
    try {
      const value = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "{}");
      const fontScale = SCALES.includes(value.fontScale) ? value.fontScale : 1;
      const storedSiteTheme = window.localStorage.getItem("aria-site-theme-v1");
      const fallbackTheme = storedSiteTheme === "light" ? "light" : "dark";
      const theme = THEMES.includes(value.theme) ? value.theme : fallbackTheme;
      return { fontScale, theme };
    } catch {
      return { fontScale: 1, theme: document.documentElement?.dataset?.siteTheme === "light" ? "light" : "dark" };
    }
  }

  function savePreferences(preferences) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
      window.localStorage.setItem("aria-site-theme-v1", preferences.theme === "dark" ? "dark" : "light");
    } catch {
      // The controls still work for the current page when storage is unavailable.
    }
  }

  function initialize(main) {
    const tools = main.querySelector("[data-reader-tools]");
    const article = main.querySelector(".blog-prose-content");
    const progress = main.querySelector("[data-reader-progress]");
    const fontLabel = main.querySelector("[data-reader-font-label]");
    if (!tools || !article || !progress || !fontLabel) return;

    const isFa = main.lang === "fa";
    const locale = isFa ? "fa-IR" : "en-US";
    const blogShell = main.closest(".blog-theme");
    const preferences = readPreferences();
    let fontScale = preferences.fontScale;
    let theme = preferences.theme;
    let progressFrame = 0;

    function renderPreferences() {
      main.dataset.readerTheme = theme;
      if (blogShell) blogShell.dataset.readerTheme = theme;
      if (document.documentElement) {
        document.documentElement.dataset.siteTheme = theme === "dark" ? "dark" : "light";
        document.documentElement.style.colorScheme = theme === "dark" ? "dark" : "light";
      }
      main.dataset.readerFontScale = fontScale.toFixed(2);
      fontLabel.textContent = Math.round(fontScale * 100).toLocaleString(locale) + "٪";

      tools.querySelectorAll("[data-reader-font-step]").forEach((button) => {
        const step = Number(button.dataset.readerFontStep);
        button.disabled = step < 0 ? fontScale <= SCALES[0] : fontScale >= SCALES[SCALES.length - 1];
      });

      tools.querySelectorAll("[data-reader-theme-choice]").forEach((button) => {
        const active = button.dataset.readerThemeChoice === theme;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      });
    }

    function updateProgress() {
      progressFrame = 0;
      const articleRect = article.getBoundingClientRect();
      const articleHeight = Math.max(article.scrollHeight, articleRect.height || 0);
      const readingLine = window.innerHeight * 0.35;
      const distanceRead = readingLine - articleRect.top;
      const value = articleHeight > 0
        ? Math.min(100, Math.max(0, (distanceRead / articleHeight) * 100))
        : 0;
      const rounded = Math.round(value);
      progress.value = rounded;
      progress.setAttribute("aria-valuenow", String(rounded));
    }

    function scheduleProgress() {
      if (progressFrame) return;
      progressFrame = window.requestAnimationFrame(updateProgress);
    }

    tools.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      const fontButton = target && target.closest("[data-reader-font-step]");
      const themeButton = target && target.closest("[data-reader-theme-choice]");
      const resetButton = target && target.closest("[data-reader-reset]");

      if (fontButton && !fontButton.disabled) {
        const direction = Number(fontButton.dataset.readerFontStep);
        const currentIndex = SCALES.indexOf(fontScale);
        fontScale = SCALES[Math.min(SCALES.length - 1, Math.max(0, currentIndex + direction))];
      } else if (themeButton) {
        const selected = themeButton.dataset.readerThemeChoice;
        if (THEMES.includes(selected)) theme = selected;
      } else if (resetButton) {
        fontScale = 1;
        theme = "light";
      } else {
        return;
      }

      renderPreferences();
      savePreferences({ fontScale, theme });
    });

    renderPreferences();
    updateProgress();
    window.addEventListener("scroll", scheduleProgress, { passive: true });
    window.addEventListener("resize", scheduleProgress);
    window.addEventListener("load", scheduleProgress, { once: true });

    if ("ResizeObserver" in window) {
      const observer = new ResizeObserver(scheduleProgress);
      observer.observe(article);
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(scheduleProgress).catch(() => {});
    }
  }

  document.querySelectorAll(".blog-article-main").forEach(initialize);
})();
