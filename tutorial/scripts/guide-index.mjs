// Writes tests/guide-index.json from the private mirror: the element ids of every page of the official guide and the
// combo ids of research/inventory/combos.json. The content tests read that file, so they run without the mirror.
// Run it again (`npm run guide-index`) whenever the mirror or the inventory changes.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..", "..");
const GUIDE = join(ROOT, "sources/official/offline/static/guides/ep-133");
const COMBOS = join(ROOT, "research/inventory/combos.json");
const OUT = join(import.meta.dirname, "..", "tests", "guide-index.json");

for (const path of [GUIDE, COMBOS]) {
  if (!existsSync(path)) {
    console.error(`missing ${path}: link the mirror's sources/ and research/ as described in tutorial/README.md`);
    process.exit(1);
  }
}

// Each guide page is a folder with an index.html; the guide's home is GUIDE/index.html, and the apps page is
// mirrored outside the guide folder.
const pages = {
  index: join(GUIDE, "index.html"),
  apps: join(ROOT, "sources/official/offline/apps/index.html"),
  ...Object.fromEntries(
    readdirSync(GUIDE, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => [d.name, join(GUIDE, d.name, "index.html")]),
  ),
};

const idsIn = (file) => [...new Set([...readFileSync(file, "utf8").matchAll(/\sid="([^"]*)"/g)].map((m) => m[1]))].sort();
const anchors = Object.fromEntries(Object.keys(pages).sort().map((page) => [page, idsIn(pages[page])]));
const combos = JSON.parse(readFileSync(COMBOS, "utf8")).combos.map((c) => c.id).sort();

writeFileSync(OUT, JSON.stringify({ anchors, combos }, null, 2) + "\n");
console.log(`wrote ${OUT}: ${Object.keys(anchors).length} pages, ${combos.length} combos`);
