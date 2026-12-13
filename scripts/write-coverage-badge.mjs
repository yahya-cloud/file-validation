// Writes a shields.io "endpoint" JSON file from the Vitest coverage summary.
// Usage: node scripts/write-coverage-badge.mjs <output-file>
import { readFileSync, writeFileSync } from "node:fs";

const output = process.argv[2];
if (!output) {
    console.error("Usage: node scripts/write-coverage-badge.mjs <output-file>");
    process.exit(1);
}

const summary = JSON.parse(readFileSync("coverage/coverage-summary.json", "utf8"));
const pct = summary.total.statements.pct;

function colorFor(value) {
    if (value >= 90) return "brightgreen";
    if (value >= 80) return "green";
    if (value >= 70) return "yellowgreen";
    if (value >= 60) return "yellow";
    if (value >= 50) return "orange";
    return "red";
}

writeFileSync(
    output,
    JSON.stringify({
        schemaVersion: 1,
        label: "coverage",
        message: `${Math.round(pct)}%`,
        color: colorFor(pct),
    }),
);

console.log(`Coverage badge: ${Math.round(pct)}%`);
