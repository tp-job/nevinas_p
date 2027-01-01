/**
 * check-docs-truth.mjs
 *
 * Asserts that what the Docs page CLAIMS matches what the repository IS.
 *
 * WHY: this page shipped describing an application that does not exist — MongoDB
 * + Mongoose, JWT + bcryptjs, MUI and nodemon, none of which are dependencies,
 * and a folder tree with a `models/` directory that was never created. Prose
 * drifts silently because nothing fails when it goes stale. This is the check
 * that fails.
 *
 * The API Reference and Getting Started sections were removed from the page, so
 * their checks went with them. If either returns, check it here again.
 *
 *     node scripts/check-docs-truth.mjs
 *
 * Exits non-zero on any mismatch, so it can gate CI.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const client = join(dirname(fileURLToPath(import.meta.url)), "..");
const repo = join(client, "..");
const server = join(repo, "server");

const failures = [];
const notes = [];
const fail = (m) => failures.push(m);

const docData = readFileSync(join(client, "src/data/docData.ts"), "utf8");

/* ── 1. Architecture: no claim may name a package that is not installed ──── */

const deps = (p) => {
  const j = JSON.parse(readFileSync(join(p, "package.json"), "utf8"));
  return { ...(j.dependencies ?? {}), ...(j.devDependencies ?? {}) };
};
const installed = new Set(
  [...Object.keys(deps(client)), ...Object.keys(deps(server))].map((d) =>
    d.toLowerCase(),
  ),
);

// Names that must NOT appear in the architecture block unless actually installed.
const watched = {
  mongodb: ["mongodb", "mongoose"],
  mongoose: ["mongoose"],
  mui: ["@mui/material", "@mui/x-charts"],
  "x-charts": ["@mui/x-charts"],
  jwt: ["jsonwebtoken"],
  bcryptjs: ["bcryptjs"],
  nodemon: ["nodemon"],
  prisma: ["prisma", "@prisma/client"],
  postgres: ["pg", "postgres"],
};

const archBlock = docData.slice(
  docData.indexOf("export const architecture"),
  docData.indexOf("export const projectDetailByRepo"),
);
for (const [claim, pkgs] of Object.entries(watched)) {
  if (!new RegExp(claim, "i").test(archBlock)) continue;
  const present = pkgs.some((p) => installed.has(p.toLowerCase()));
  if (!present)
    fail(
      `architecture claims "${claim}" but none of [${pkgs.join(", ")}] is installed`,
    );
}
notes.push(`architecture: scanned ${Object.keys(watched).length} watched claims`);

/* ── 2. Folder structure: every path it draws must exist ─────────────────── */

const fsBlock = docData.slice(
  docData.indexOf("export const folderStructure"),
  docData.indexOf("export const designSystem"),
);
// Pull trailing directory names off the tree drawing, e.g. "│   ├── routes/".
const drawn = [...fsBlock.matchAll(/[├└]──\s+([A-Za-z0-9._-]+)\/(?=\s|$)/gm)].map(
  (m) => m[1],
);
const realDirs = new Set([
  ...readdirSync(join(client, "src"), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name),
  ...readdirSync(join(client, "src/components"), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name),
  ...readdirSync(join(server, "src"), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name),
  "client",
  "server",
  "scripts",
  "src",
  "nevinas_ka_i",
]);
for (const d of new Set(drawn)) {
  if (!realDirs.has(d)) fail(`folderStructure draws "${d}/" which does not exist`);
}
notes.push(`folderStructure: checked ${new Set(drawn).size} directories`);

/* ── Report ─────────────────────────────────────────────────────────────── */

for (const n of notes) console.log(`  ${n}`);
if (failures.length) {
  console.error(`\n${failures.length} docs-truth failure(s):`);
  for (const f of failures) console.error(`  ✗ ${f}`);
  process.exit(1);
}
console.log("\ndocs-truth: all checks passed");
