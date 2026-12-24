import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/app/color-system.css", import.meta.url), "utf8");
const bookCss = readFileSync(new URL("../public/Mian-e-Ma/styles.css", import.meta.url), "utf8");
const heroScene = readFileSync(new URL("../src/client/signal-scene.ts", import.meta.url), "utf8");
const themeSync = readFileSync(new URL("../public/theme-sync.js", import.meta.url), "utf8");

function token(mode, name) {
  const declaration = css.split(String.fromCharCode(10)).find((line) => line.trimStart().startsWith(`--${mode}-${name}:`));
  const match = declaration?.match(/#[0-9a-fA-F]{6}/);
  if (!match) throw new Error(`Missing ${mode} token: ${name}`);
  return match[0];
}
function luminance(hex) {
  const rgb = [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255);
  const linear = rgb.map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}
function contrast(a, b) {
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + 0.05) / (values[1] + 0.05);
}
const failures = [];

for (const requirement of [
  "document.startViewTransition",
  "button.getBoundingClientRect()",
  "--theme-reveal-x",
  "--theme-reveal-y",
  "--theme-reveal-radius",
  "prefers-reduced-motion: reduce",
]) {
  if (!themeSync.includes(requirement)) failures.push(`theme transition is missing required behavior: ${requirement}`);
}
for (const requirement of [
  "::view-transition-new(root)",
  "theme-origin-reveal",
  "clip-path: circle(0 at var(--theme-reveal-x",
  "prefers-reduced-motion: no-preference",
]) {
  if (!css.includes(requirement)) failures.push(`origin reveal CSS is missing required behavior: ${requirement}`);
}

for (const token of [
  "--light-hero-orbit-primary: #2937D6",
  "--light-hero-orbit-secondary: #718F00",
  "--light-hero-orbit-tertiary: #E45436",
  "--dark-hero-orbit-primary: #AAB2FF",
  "--dark-hero-orbit-secondary: #D8F36A",
  "--dark-hero-orbit-tertiary: #FF9B80",
]) {
  if (!css.includes(token)) failures.push(`missing theme-specific hero palette token: ${token}`);
}
for (const token of ["--hero-orbit-primary", "--hero-orbit-secondary", "--hero-orbit-tertiary", "--hero-core"]) {
  if (!heroScene.includes(token)) failures.push(`WebGL hero scene does not read active CSS token: ${token}`);
  if (!css.includes(token)) failures.push(`CSS fallback does not share active hero token: ${token}`);
}
if (!heroScene.includes('attributeFilter: ["data-site-theme"]')) failures.push("WebGL hero scene must observe site theme changes");
if (!heroScene.includes("themeObserver?.disconnect()")) failures.push("WebGL hero scene must disconnect its theme observer on cleanup");
function checkPair(label, foreground, background, minimum = 4.5) {
  const ratio = contrast(foreground, background);
  if (ratio < minimum) failures.push(`${label}: ${ratio.toFixed(2)}:1 (needs ${minimum}:1)`);
}

const requiredRules = [
  ".button--primary:hover",
  ".site-footer__links a:hover",
  ".blog-theme .blog-footer-links a:hover",
  "body:has(.blog-theme) .analytics-consent__accept:hover",
  ".blog-theme .blog-toc-mobile a:hover",
  ".blog-theme .blog-contact-status.error",
  ".blog-theme .blog-contact-status.success",
  ".site-header .header-cta:hover { color: var(--link-hover); }",
  "scrollbar-color: var(--line-strong) var(--page)",
  "caret-color: var(--link)",
  "accent-color: var(--action)",
];
for (const selector of requiredRules) {
  if (!css.includes(selector)) failures.push(`missing or inconsistent color-system rule: ${selector}`);
}
const bookTokenPairs = [
  ["page", "light-page"], ["surface", "light-surface"], ["surface-2", "light-surface-2"],
  ["surface-3", "light-surface-3"], ["text", "light-text"], ["text-2", "light-text-2"],
  ["text-3", "light-text-3"], ["line", "light-line"], ["line-strong", "light-line-strong"],
  ["link", "light-link"], ["link-hover", "light-link-hover"], ["link-pressed", "light-link-pressed"],
  ["action", "light-action"], ["action-hover", "light-action-hover"], ["action-pressed", "light-action-pressed"],
  ["on-action", "light-on-action"], ["control", "light-control"], ["control-hover", "light-control-hover"],
  ["control-pressed", "light-control-pressed"], ["focus-color", "light-focus"],
  ["footer", "light-footer"], ["footer-text", "light-footer-text"], ["footer-muted", "light-footer-muted"],
  ["footer-link", "light-footer-link"], ["footer-link-hover", "light-footer-link-hover"],
  ["signal", "light-signal"], ["signal-soft", "light-signal-soft"],
];
for (const [bookName, systemName] of bookTokenPairs) {
  const match = bookCss.match(new RegExp(`--book-${bookName}:\\s*(#[0-9a-fA-F]{6})`));
  if (!match || match[1].toUpperCase() !== token("light", systemName.replace(/^light-/, "")).toUpperCase()) {
    failures.push(`book token --book-${bookName} must match the shared light ${systemName} token`);
  }
}
for (const selector of [
  ".download-panel .button-primary:hover", ".footer-links a:hover",
  "background: var(--book-page)", "color: var(--book-text)",
  "background: var(--book-action-hover)", "color: var(--book-footer-link-hover)",
]) {
  if (!bookCss.includes(selector)) failures.push(`missing shared-token book style: ${selector}`);
}
if (!bookCss.includes("color-scheme: light")) failures.push("book microsite must remain explicitly light-only");

for (const mode of ["light", "dark"]) {
  const surfaces = ["page", "surface", "surface-2", "surface-3"].map((name) => token(mode, name));
  const [page, surface, surface2, surface3] = surfaces;
  for (const name of ["text", "text-2", "text-3"]) {
    for (const [index, ground] of surfaces.entries()) {
      checkPair(`${mode} ${name} on surface ${index + 1}`, token(mode, name), ground);
    }
  }
  for (const name of ["link", "link-hover", "link-pressed"]) {
    for (const [index, ground] of surfaces.entries()) {
      checkPair(`${mode} ${name} on surface ${index + 1}`, token(mode, name), ground);
    }
  }
  checkPair(`${mode} default control text`, token(mode, "text"), token(mode, "control"));
  checkPair(`${mode} hover control text`, token(mode, "link-hover"), token(mode, "control-hover"));
  checkPair(`${mode} pressed control text`, token(mode, "text"), token(mode, "control-pressed"));
  checkPair(`${mode} selected-row text`, token(mode, "text"), token(mode, "selected"));
  for (const state of ["action", "action-hover", "action-pressed"]) {
    checkPair(`${mode} on-action on ${state}`, token(mode, "on-action"), token(mode, state));
  }
  for (const name of ["footer-text", "footer-muted", "footer-link", "footer-link-hover"]) {
    checkPair(`${mode} ${name} on footer`, token(mode, name), token(mode, "footer"));
  }
  for (const name of ["danger", "success", "warning", "info"]) {
    for (const [index, ground] of surfaces.entries()) {
      checkPair(`${mode} ${name} text on surface ${index + 1}`, token(mode, name), ground);
    }
    checkPair(`${mode} on-${name} on ${name}`, token(mode, `on-${name}`), token(mode, name));
  }
  for (const name of ["border-control", "focus"]) {
    for (const [index, ground] of [page, surface, surface2].entries()) {
      checkPair(`${mode} ${name} on adjacent surface ${index + 1}`, token(mode, name), ground, 3);
    }
  }
  for (const name of ["sun-icon", "moon-icon"]) {
    checkPair(`${mode} ${name} on page`, token(mode, name), page, 3);
    checkPair(`${mode} ${name} on surface`, token(mode, name), surface, 3);
  }
}

for (const [foreground, background, minimum] of [
  ["text", "page", 4.5],
  ["text", "surface", 4.5],
  ["text", "surface-2", 4.5],
  ["text-2", "page", 4.5],
  ["text-2", "surface", 4.5],
  ["text-2", "surface-2", 4.5],
  ["text-3", "page", 4.5],
  ["text-3", "surface", 4.5],
  ["text-3", "surface-2", 4.5],
  ["link", "page", 4.5],
  ["link", "surface", 4.5],
  ["link", "surface-2", 4.5],
  ["link-hover", "surface", 4.5],
  ["link-hover", "surface-2", 4.5],
  ["link-pressed", "surface", 4.5],
  ["link-pressed", "surface-2", 4.5],
  ["border-control", "page", 3],
  ["border-control", "surface", 3],
]) {
  checkPair(`paper ${foreground} on ${background}`, token("paper", foreground), token("paper", background), minimum);
}
checkPair("paper control border on recessed surface", token("paper", "border-control"), token("paper", "surface-2"), 3);

if (failures.length) {
  console.error("Color-system contrast check failed:\\n" + failures.map((item) => `- ${item}`).join("\\n"));
  process.exitCode = 1;
} else {
  console.log("Color-system contrast check passed: Light, Dark and Paper text, links, controls, actions, status colors, footer, focus, icons and recessed surfaces meet their WCAG contrast targets.");
}
