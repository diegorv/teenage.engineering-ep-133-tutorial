// Opens the built tutorial from file:// in headless Chromium once per language, with the browser set to that
// language: the site root must send it to that language's page. Then it visits every view, lesson and lesson
// step, and fails on console errors, page errors, broken images, a wrong language, or a {placeholder} left in the page.
// Usage: npm run build && node scripts/headless-check.mjs [screenshot-dir]
import { mkdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { LOCALES } from "../src/i18n/locales.ts";

const root = resolve(import.meta.dirname, "..");
const outDir = resolve(process.argv[2] ?? join(root, ".screenshots"));
mkdirSync(outDir, { recursive: true });
const site = pathToFileURL(join(root, "dist/index.html")).href;
const pageUrl = (locale) => pathToFileURL(join(root, "dist", locale, "index.html")).href;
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
// The browser runs in each tutorial language in turn, so the root must pick that language.
for (const { code: locale } of LOCALES) {
  const browserLocale = locale;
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

  const url = pageUrl(locale);

  // The root keeps the route while it picks the language.
  await page.goto(`${site}#/atalhos`);
  await page.waitForURL(`${url}#/atalhos`).catch(() => problems.push(`[redirect] ${browserLocale}: root went to ${page.url()}, not ${locale}`));

  async function visit(hash, shot) {
    await page.goto(`${url}${hash}`);
    await page.waitForTimeout(250);
    const lang = await page.evaluate(() => document.documentElement.lang);
    if (lang !== locale) problems.push(`[locale] ${hash}: expected ${locale}, got ${lang}`);
    const left = await page.evaluate(() => document.body.innerText.match(/\{\w+\}/g));
    if (left) problems.push(`[placeholder] ${locale} ${hash}: ${left.join(" ")}`);
    const alternates = await page.$$eval("link[rel=alternate][hreflang]", (ls) => ls.map((l) => l.hreflang));
    if (alternates.length !== LOCALES.length + 1) problems.push(`[hreflang] ${locale}: ${alternates.join(" ")}`);
    const github = await page.$$eval('header a[href="https://github.com/diegorv/teenage.engineering-ep-133-tutorial"]', (as) => as.map((x) => x.getAttribute("aria-label")));
    if (github.length !== 1 || !github[0]) problems.push(`[github] ${locale} ${hash}: no labelled link to the repository in the header`);
    const notice = await page.$$eval('[data-testid=ai-notice] a[href="https://github.com/diegorv/teenage.engineering-ep-133-tutorial/issues/new"]', (as) => as.length);
    if (notice !== 1) problems.push(`[ai-notice] ${locale} ${hash}: no AI notice with a link to open an issue`);
    // The notice tops the home page (Explore with nothing selected) and sits in the footer everywhere else.
    const inFooter = await page.$$eval("footer [data-testid=ai-notice]", (ps) => ps.length);
    if (inFooter !== (hash === "#/explorar" ? 0 : 1)) problems.push(`[ai-notice] ${locale} ${hash}: notice in the wrong place`);
    const koko = await page.$$eval('footer a[href="https://github.com/diegorv/koko.133studio"] img[alt]', (is) => is.length);
    if (koko !== 1) problems.push(`[koko] ${locale} ${hash}: no koko.133studio logo link in the footer`);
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

// On a phone: no view scrolls sideways, and the panel stays in view while you read a lesson step or answer
// a practice question, so the controls it lights are visible.
for (const { code: locale } of LOCALES) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale });
  const url = pageUrl(locale);
  for (const hash of ["#/explorar", "#/explorar/SHIFT", "#/licoes", "#/licoes/primeiro-beat", "#/modos", "#/conceitos", "#/visor", "#/atalhos", "#/treino", "#/sistema"]) {
    await page.goto(`${url}${hash}`);
    await page.waitForTimeout(150);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (wide > 0) problems.push(`[mobile] ${locale} ${hash}: the page scrolls sideways by ${wide}px`);
  }
  for (const [hash, target] of [["#/licoes/primeiro-beat", "[data-testid=next-step]"], ["#/treino", "[data-testid=next-question]"]]) {
    await page.goto(`${url}${hash}`);
    await page.waitForTimeout(150);
    await page.locator(target).scrollIntoViewIfNeeded();
    const panel = await page.locator("[data-control-id=PLAY]").boundingBox();
    if (!panel || panel.y < 0 || panel.y + panel.height > 844) problems.push(`[mobile] ${locale} ${hash}: the panel is out of view next to ${target}`);
  }
  await page.close();
}

// The switcher opens the same route in the other language, and the root then prefers that choice to the browser's.
{
  const page = await browser.newPage({ locale: "en-US" });
  await page.goto(`${pageUrl("en")}#/licoes/chop`);
  await page.selectOption("header select", "ja");
  await page.waitForURL(`${pageUrl("ja")}#/licoes/chop`).catch(() => problems.push(`[switcher] went to ${page.url()}`));
  await page.goto(site);
  await page.waitForURL(`${pageUrl("ja")}*`).catch(() => problems.push(`[switcher] the root ignored the saved choice: ${page.url()}`));
  await page.close();
}

await browser.close();
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`ok — screenshots in ${outDir}`);
