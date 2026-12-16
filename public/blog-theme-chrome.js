(() => {
  "use strict";

  const root = document.querySelector(".blog-theme");
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (!root || !themeColor) return;

  const colors = {
    "theme-dark": "#04090C",
    "theme-white": "#EDF3F6",
    "theme-warm": "#F6F1E9",
    "theme-paper": "#F6F1E9",
  };
  const theme = Object.keys(colors).find((className) => root.classList.contains(className));
  if (theme) themeColor.setAttribute("content", colors[theme]);
})();
