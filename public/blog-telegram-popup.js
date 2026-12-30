/* Static controller for the Telegram invitation. The site export removes React hydration. */
(() => {
  "use strict";

  const dialog = document.querySelector(".telegram-subscribe-dialog");
  if (!dialog) return;

  const segments = (window.location.pathname || "/").split("/").filter(Boolean);
  const excludedRoutes = new Set(["category", "contact", "feed.xml"]);
  const isBlogIndex = segments.length === 1 && segments[0] === "blog";
  const isArticle =
    segments.length === 2 &&
    segments[0] === "blog" &&
    !excludedRoutes.has(segments[1]);

  if (!isBlogIndex && !isArticle) return;

  const closeDialog = () => {
    if (typeof dialog.close === "function") {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
      dialog.removeAttribute("aria-modal");
    }
  };

  const closeButton = dialog.querySelector(".telegram-subscribe-dialog__close");
  closeButton?.addEventListener("click", closeDialog);

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeDialog();
  });

  // showModal() provides native focus containment, Escape handling and a top-layer backdrop.
  // Keep a non-modal fallback for older or restricted browser implementations.
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && dialog.open) closeDialog();
  });

  window.setTimeout(() => {
    const readerTheme = document
      .querySelector(".blog-article-main")
      ?.dataset.readerTheme;
    const siteTheme = document.documentElement.dataset.siteTheme;

    dialog.dataset.theme =
      readerTheme === "dark"
        ? "dark"
        : readerTheme === "paper"
          ? "paper"
          : !readerTheme && siteTheme === "dark"
            ? "dark"
            : "light";

    if (dialog.open) return;

    if (typeof dialog.showModal === "function") {
      try {
        dialog.showModal();
        dialog.focus({ preventScroll: true });
        return;
      } catch {
        // Fall through to the accessible open-attribute fallback.
      }
    }

    dialog.setAttribute("open", "");
    dialog.setAttribute("aria-modal", "true");
    dialog.focus({ preventScroll: true });
  }, 5000);
})();
