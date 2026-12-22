import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/app/color-system.css", import.meta.url), "utf8");
const bookCss = readFileSync(new URL("../public/Mian-e-Ma/styles.css", import.meta.url), "utf8");

function token(mode, name) {
  const match = css.match(new RegExp(`--${mode}-${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!match) throw new Error(`Missing ${mode} token: ${name}`);
  return match[1];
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
for (const selector of [
  ".button--primary:hover",
  ".site-footer__links a:hover",
  ".blog-theme .blog-footer-links a:hover",
  "body:has(.blog-theme) .analytics-consent__accept:hover",
  ".blog-theme .blog-toc-mobile a:hover",
  ".blog-theme .blog-contact-status.error",
  ".blog-theme .blog-contact-status.success",
]) {
  if (!css.includes(selector)) failures.push(`missing interaction-state rule: ${selector}`);
}
for (const selector of [".download-panel .button-primary:hover", ".footer-links a:hover"]) {
  if (!bookCss.includes(selector)) failures.push(`missing light-only book state rule: ${selector}`);
}
for (const mode of ["light", "dark"]) {
  const page = token(mode, "page");
  const surface = token(mode, "surface");
  for (const name of ["text", "text-2", "text-3", "link", "link-hover", "link-pressed"]) {
    for (const ground of [page, surface]) {
      const ratio = contrast(token(mode, name), ground);
      if (ratio < 4.5) failures.push(`${mode} ${name} on ${ground}: ${ratio.toFixed(2)}:1 (needs 4.5:1)`);
    }
  }
  for (const name of ["footer-text", "footer-muted", "footer-link", "footer-link-hover"]) {
    const footer = token(mode, "footer");
    const ratio = contrast(token(mode, name), footer);
    if (ratio < 4.5) failures.push(`${mode} ${name} on footer: ${ratio.toFixed(2)}:1 (needs 4.5:1)`);
  }
  for (const name of ["sun-icon", "moon-icon"]) {
    const ratio = contrast(token(mode, name), page);
    if (ratio < 3) failures.push(`${mode} ${name} on page: ${ratio.toFixed(2)}:1 (needs 3:1)`);
  }
  for (const name of ["danger", "success", "warning", "info"]) {
    for (const ground of [page, surface]) {
      const ratio = contrast(token(mode, name), ground);
      if (ratio < 4.5) failures.push(`${mode} ${name} text on ${ground}: ${ratio.toFixed(2)}:1 (needs 4.5:1)`);
    }
  }
  for (const name of ["border-control", "focus"]) {
    for (const ground of [page, surface]) {
      const ratio = contrast(token(mode, name), ground);
      if (ratio < 3) failures.push(`${mode} ${name} on ${ground}: ${ratio.toFixed(2)}:1 (needs 3:1)`);
    }
  }
  for (const state of ["action", "action-hover", "action-pressed", "danger", "success", "warning", "info"]) {
    const ratio = contrast(token(mode, `on-${state === "action" || state.startsWith("action-") ? "action" : state}`), token(mode, state));
    if (ratio < 4.5) failures.push(`${mode} on-${state} on ${state}: ${ratio.toFixed(2)}:1 (needs 4.5:1)`);
  }
}
const paperPairs = [
  ["paper-text", "paper-page", 4.5],
  ["paper-text", "paper-surface", 4.5],
  ["paper-text-2", "paper-page", 4.5],
  ["paper-text-2", "paper-surface", 4.5],
  ["paper-text-3", "paper-page", 4.5],
  ["paper-text-3", "paper-surface", 4.5],
  ["paper-link", "paper-page", 4.5],
  ["paper-link", "paper-surface", 4.5],
  ["paper-link-hover", "paper-surface", 4.5],
  ["paper-border-control", "paper-page", 3],
  ["paper-border-control", "paper-surface", 3],
];
for (const [foreground, background, minimum] of paperPairs) {
  const ratio = contrast(token("paper", foreground.replace(/^paper-/, "")), token("paper", background.replace(/^paper-/, "")));
  if (ratio < minimum) failures.push(`paper ${foreground} on ${background}: ${ratio.toFixed(2)}:1 (needs ${minimum}:1)`);
}
if (failures.length) {
  console.error("Color-system contrast check failed:\n" + failures.map((item) => `- ${item}`).join("\n"));
  process.exitCode = 1;
} else {
  console.log("Color-system contrast check passed: Light, Dark and Paper text/link, control/focus, action and status pairs meet their WCAG AA thresholds.");
}
