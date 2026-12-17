import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";

/** Recursively collect exported HTML files using the same filesystem semantics as the build scripts. */
export function walkHtmlFiles(directory) {
  const files = [];
  for (const name of readdirSync(directory)) {
    const path = join(directory, name);
    if (statSync(path).isDirectory()) files.push(...walkHtmlFiles(path));
    else if (name.endsWith(".html")) files.push(path);
  }
  return files;
}

/** Decode the HTML entities emitted in attribute values by the static exporter. */
export function decodeHtmlEntities(value) {
  let decoded = value;
  for (let pass = 0; pass < 3; pass += 1) {
    decoded = decoded
      .replace(/&amp;/gi, "&")
      .replace(/&#x27;|&#39;/gi, "'")
      .replace(/&quot;/gi, '"')
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">");
  }
  return decoded;
}
