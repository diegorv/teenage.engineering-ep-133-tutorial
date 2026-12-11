// Builds dist/<code>/index.html for each language and dist/index.html, the root that picks one.
// Each page is a single self-contained file (vite-plugin-singlefile), so it also opens offline.
import { execFileSync } from "node:child_process";
import { renameSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { LOCALES } from "../src/i18n/locales.ts";

const root = resolve(import.meta.dirname, "..");
const dist = join(root, "dist");
const vite = join(root, "node_modules", ".bin", "vite");
const run = (env, outDir) => execFileSync(vite, ["build", "--outDir", outDir, "--emptyOutDir", "false"], { cwd: root, stdio: "inherit", env: { ...process.env, ...env } });

rmSync(dist, { recursive: true, force: true });
for (const { code } of LOCALES) run({ LOCALE: code }, join(dist, code));
run({ PAGE: "root" }, dist);
renameSync(join(dist, "root.html"), join(dist, "index.html"));
