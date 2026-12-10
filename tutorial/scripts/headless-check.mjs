// Opens the built single-file tutorial from file:// in headless Chromium, visits every view,
// lesson and lesson step, and fails on console errors, page errors or broken images.
// Usage: npm run build && node scripts/headless-check.mjs [screenshot-dir]
import { mkdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

const root = resolve(import.meta.dirname, "..");
const outDir = resolve(process.argv[2] ?? join(root, ".screenshots"));
mkdirSync(outDir, { recursive: true });
const url = pathToFileURL(join(root, "dist/index.html")).href;
const lessons = readFileSyncJsonDir(join(root, "content/lessons"));

function readFileSyncJsonDir(dir) {
  return import("node:fs").then(({ readdirSync }) =>
    readdirSync(dir)
      .filter((f) => f.endsWith(".json"))
      .map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")))
      .sort((a, b) => a.order - b.order),
  );
}

const problems = [];
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
page.on("console", (m) => {
  if (m.type() === "error" || m.type() === "warning") problems.push(`[${m.type()}] ${page.url()} ${m.text()}`);
});
page.on("pageerror", (e) => problems.push(`[pageerror] ${page.url()} ${e.message}`));
page.on("requestfailed", (r) => problems.push(`[requestfailed] ${r.url()}`));
// The tutorial must work offline: nothing may be fetched from the network.
page.on("request", (r) => {
  if (!/^(file|data|blob):/.test(r.url())) problems.push(`[network] ${r.url()}`);
});

async function visit(hash, shot) {
  await page.goto(`${url}${hash}`);
  await page.waitForTimeout(250);
  const broken = await page.evaluate(() =>
    [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src),
  );
  for (const src of broken) problems.push(`[broken image] ${hash} ${src}`);
  const fontOk = await page.evaluate(async () => (await document.fonts.load('16px "TenSegTeen"')).length > 0);
  if (!fontOk) problems.push(`[font] TenSegTeen not loaded on ${hash}`);
  if (shot) await page.screenshot({ path: join(outDir, `${shot}.png`), fullPage: true });
}

for (const tab of ["explorar", "licoes", "modos", "conceitos", "visor", "atalhos", "treino", "sistema"]) {
  await visit(`#/${tab}`, tab);
}
await visit("#/explorar/SHIFT", "explorar-shift");
await page.click('[data-control-id="SOUND"]');
await page.waitForTimeout(150);
await page.screenshot({ path: join(outDir, "explorar-shift-sound.png"), fullPage: true });

for (const lesson of await lessons) {
  await visit(`#/licoes/${lesson.id}`, `licao-${lesson.order}-${lesson.id}`);
  for (let i = 1; i < lesson.steps.length; i++) {
    await page.click("text=próximo →");
    await page.waitForTimeout(60);
    if (lesson.order === 1) await page.screenshot({ path: join(outDir, `licao-1-passo-${String(i + 1).padStart(2, "0")}.png`) });
  }
}

// Reveal the answer of the first combo question; questions are shuffled and concept ones have no such button.
await visit("#/treino", null);
for (let i = 0; i < 50 && !(await page.locator("text=mostrar resposta").count()); i++) await page.click("text=próxima →");
await page.click("text=mostrar resposta");
await page.waitForTimeout(800);
await page.screenshot({ path: join(outDir, "treino-resposta.png"), fullPage: true });

// Control tokens in concept facts render as chips, never as raw "[X]" text.
await visit("#/conceitos", null);
const rawTokens = await page.$$eval("[id^='c-'] li", (lis) => lis.map((li) => li.textContent).filter((t) => /\[[^\]]+\]/.test(t)));
for (const t of rawTokens) problems.push(`[raw token] conceitos: ${t}`);

// The "Veja também" popover closes on a click outside it.
const popover = page.locator("[id^='c-'] details").first();
await popover.locator("summary").click();
await page.mouse.click(5, 5);
await page.waitForTimeout(60);
if (await popover.evaluate((d) => d.open)) problems.push("[popover] conceitos: 'Veja também' stays open after an outside click");

await browser.close();
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`ok — screenshots in ${outDir}`);
