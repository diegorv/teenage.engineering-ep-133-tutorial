// Opens the built single-file tutorial from file:// in headless Chromium once per language, with the browser
// set to that language, visits every view, lesson and lesson step, and fails on console errors, page errors,
// broken images, a language that was not detected, or a {placeholder} left in the page.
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
// The browser language each tutorial language is detected from.
const LOCALES = { "pt-BR": "pt-BR", en: "en-US", es: "es-ES", ja: "ja-JP" };

for (const [locale, browserLocale] of Object.entries(LOCALES)) {
  const dir = join(outDir, locale);
  mkdirSync(dir, { recursive: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, locale: browserLocale });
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
    const lang = await page.evaluate(() => document.documentElement.lang);
    if (lang !== locale) problems.push(`[locale] ${hash}: expected ${locale}, got ${lang}`);
    const left = await page.evaluate(() => document.body.innerText.match(/\{\w+\}/g));
    if (left) problems.push(`[placeholder] ${locale} ${hash}: ${left.join(" ")}`);
    const broken = await page.evaluate(() =>
      [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src),
    );
    for (const src of broken) problems.push(`[broken image] ${hash} ${src}`);
    const fontOk = await page.evaluate(async () => (await document.fonts.load('16px "TenSegTeen"')).length > 0);
    if (!fontOk) problems.push(`[font] TenSegTeen not loaded on ${hash}`);
    if (shot) await page.screenshot({ path: join(dir, `${shot}.png`), fullPage: true });
  }

  for (const tab of ["explorar", "licoes", "modos", "conceitos", "visor", "atalhos", "treino", "sistema"]) {
    await visit(`#/${tab}`, tab);
  }
  await visit("#/explorar/SHIFT", "explorar-shift");
  await page.click('[data-control-id="SOUND"]');
  await page.waitForTimeout(150);
  await page.screenshot({ path: join(dir, "explorar-shift-sound.png"), fullPage: true });

  for (const lesson of await lessons) {
    await visit(`#/licoes/${lesson.id}`, `licao-${lesson.order}-${lesson.id}`);
    for (let i = 1; i < lesson.steps.length; i++) {
      await page.click("[data-testid=next-step]");
      await page.waitForTimeout(60);
      if (lesson.order === 1) await page.screenshot({ path: join(dir, `licao-1-passo-${String(i + 1).padStart(2, "0")}.png`) });
    }
  }

  // Reveal the answer of the first combo question; questions are shuffled and concept ones have no such button.
  await visit("#/treino", null);
  for (let i = 0; i < 50 && !(await page.locator("[data-testid=reveal]").count()); i++) await page.click("[data-testid=next-question]");
  await page.click("[data-testid=reveal]");
  await page.waitForTimeout(800);
  await page.screenshot({ path: join(dir, "treino-resposta.png"), fullPage: true });

  // Control tokens in concept facts render as chips, never as raw "[X]" text.
  await visit("#/conceitos", null);
  const rawTokens = await page.$$eval("[id^='c-'] li", (lis) => lis.map((li) => li.textContent).filter((t) => /\[[^\]]+\]/.test(t)));
  for (const t of rawTokens) problems.push(`[raw token] ${locale} conceitos: ${t}`);

  // The "Veja também" popover closes on a click outside it.
  const popover = page.locator("[id^='c-'] details").first();
  await popover.locator("summary").click();
  await page.mouse.click(5, 5);
  await page.waitForTimeout(60);
  if (await popover.evaluate((d) => d.open)) problems.push(`[popover] ${locale} conceitos: the related-concepts popover stays open after an outside click`);

  await page.close();
}

// A language picked in the switcher wins over the browser's and survives a reload.
{
  const page = await browser.newPage({ locale: "en-US" });
  await page.goto(`${url}#/explorar`);
  await page.selectOption("header select", "ja");
  await page.reload();
  const lang = await page.evaluate(() => document.documentElement.lang);
  if (lang !== "ja") problems.push(`[locale] the switcher choice did not survive a reload: got ${lang}`);
  await page.close();
}

await browser.close();
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`ok — screenshots in ${outDir}`);
