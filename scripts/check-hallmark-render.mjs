import { readFileSync } from "node:fs";

const input = process.argv[2];
if (!input) {
  throw new Error("Usage: node scripts/check-hallmark-render.mjs <render-log>");
}

const raw = readFileSync(input, "utf8");
const output = raw.replace(/\u001b\[[0-9;]*m/g, "");
if (/render tier:\s*failed\b/i.test(output)) {
  throw new Error("Hallmark could not render one or more requested routes. Check the render log.");
}

const marker = output.lastIndexOf("render tier:");
if (marker < 0) {
  throw new Error("Hallmark render summary is missing.");
}

const start = output.indexOf("[", marker);
const end = output.lastIndexOf("]");
if (start < 0 || end < start) {
  throw new Error("Hallmark JSON findings are missing or incomplete.");
}

let findings;
try {
  findings = JSON.parse(output.slice(start, end + 1));
} catch (error) {
  throw new Error("Could not parse Hallmark render findings: " + error.message);
}

if (!Array.isArray(findings)) {
  throw new Error("Hallmark render findings must be a JSON array.");
}

// Editorial heuristics remain advisory. These gates are objective accessibility
// and layout blockers and must not silently pass in CI.
const blockingGates = new Set(["40", "41", "26a", "73"]);
const blockingEvidence = /contrast|focus ring|input edge|button text|painted under|characters per line|\\b\\d+(?:\\.\\d+)?px\\b/i;
const failures = findings.filter((finding) =>
  finding.grade === "FAIL" &&
  (blockingGates.has(String(finding.gate)) || blockingEvidence.test(finding.evidence || ""))
);

if (failures.length) {
  for (const finding of failures) {
    process.stderr.write(
      [
        "Hallmark critical failure",
        "gate=" + finding.gate,
        "file=" + (finding.file || "unknown"),
        "evidence=" + (finding.evidence || "no evidence supplied"),
        "fix=" + (finding.fix || "review the rendered page"),
      ].join(" | ") + "\n"
    );
  }
  process.exitCode = 1;
} else {
  const advisory = findings.filter((finding) => finding.grade === "FAIL");
  process.stdout.write(
    "Hallmark critical render checks passed. " +
    advisory.length +
    " non-blocking editorial/layout heuristics remain advisory.\n"
  );
}
