import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import { LOCALES, pageOf } from "./src/i18n/locales";

// scripts/build.mjs runs this config once per language (LOCALE=<code>) and once for the site root (PAGE=root).
// Each run makes one self-contained index.html that opens from file:// without a server.
const SITE = "https://ep-133-tutorial.koko.legal";
const locale = process.env.LOCALE ?? "pt-BR";
const root = process.env.PAGE === "root";
const localeFile = resolve(__dirname, "locales", `${locale}.json`);

/** <html lang>, <title> and the hreflang links between the language versions. */
function page(): Plugin {
  const title = JSON.parse(readFileSync(localeFile, "utf8")).ui.app.documentTitle as string;
  const alternates = [
    ...LOCALES.map((l) => `<link rel="alternate" hreflang="${l.code}" href="${SITE}/${l.code}/" />`),
    `<link rel="alternate" hreflang="x-default" href="${SITE}/" />`,
  ].join("\n    ");
  const links = LOCALES.map((l) => `<li><a href="${pageOf(l.code, "", ".")}" lang="${l.code}">${l.name}</a></li>`).join("");
  return {
    name: "tutorial-page",
    transformIndexHtml: (html) =>
      html
        .replace("%LANG%", locale)
        .replace("%TITLE%", title)
        .replace("%ALTERNATES%", alternates)
        .replace("%LINKS%", links),
  };
}

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss(), viteSingleFile(), page()],
  resolve: { alias: { "@locale": localeFile } },
  define: { "import.meta.env.VITE_LOCALE": JSON.stringify(locale) },
  build: root ? { rollupOptions: { input: resolve(__dirname, "root.html") } } : {},
});
