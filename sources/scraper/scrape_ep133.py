"""Mirror the teenage engineering EP-133 online guide (and the /apps listing page).

Usage: python3 -I sources/scraper/scrape_ep133.py [output_dir]   (default: sources/official/)

Output:
  raw/<slug>.html     HTML exactly as served
  text/<slug>.txt     plain text of each page's <main>
  data/<slug>.json    CMS loader data, decoded from the React Router turbo-stream
  offline/            the site tree at its original paths, served by sources/scraper/serve_offline.py:
                        <page>/index.html and <page>.data (client-side navigation payload)
                        assets/  every JS/CSS/font/media module the pages load
                        _cdn/    files from assets.teenage.engineering
                        _api/    snapshots of the JSON the site header fetches
                      References to assets.teenage.engineering in HTML, .data and JS point
                      at /_cdn instead; CSS font urls are made relative (same target).
  manifest.json       pages and files with their source URLs

The script-free copy (offline/static/) is rendered from offline/ by sources/scraper/snapshot_static.mjs.
"""

import html
import json
import re
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from pathlib import Path

ORIGIN = "https://teenage.engineering"
ASSET_HOST = "https://assets.teenage.engineering"
GUIDE = "/guides/ep-133"
EXTRA_PAGES = ["/apps"]
# JSON the shared header/footer fetches on every page (cart, country picker).
API_SNAPSHOTS = ["/_api/mw2/products.json", "/_api/mw2/countries.json", "/_api/mw2/country"]
UA = "Mozilla/5.0 (personal offline copy)"

OUT = Path(sys.argv[1] if len(sys.argv) > 1 else "sources/official").resolve()
SITE = OUT / "offline"


def fetch(url: str) -> bytes:
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.read()
        except Exception:
            if attempt == 2:
                raise
            time.sleep(2 * (attempt + 1))
    raise AssertionError("unreachable")


def site_pages() -> list[str]:
    sitemap = fetch(f"{ORIGIN}/sitemap.txt").decode()
    paths = {line.strip().removeprefix(ORIGIN) for line in sitemap.splitlines()}
    return sorted(p for p in paths if p == GUIDE or p.startswith(GUIDE + "/")) + EXTRA_PAGES


def slug_of(path: str) -> str:
    if not path.startswith(GUIDE):
        return path.strip("/").replace("/", "-")
    return path.removeprefix(GUIDE).strip("/") or "index"


# --- turbo-stream (React Router loader data) -------------------------------
# Flat array; objects are {"_<keyIndex>": valueIndex}, arrays hold indices,
# negative indices are sentinels, lists starting with a string are typed values.
SENTINELS = {-1: None, -2: float("nan"), -3: float("-inf"), -4: -0.0,
             -5: None, -6: float("inf"), -7: None}


def decode_turbo(flat: list):
    memo: dict[int, object] = {}

    def ref(i: int):
        if i < 0:
            return SENTINELS.get(i)
        if i in memo:
            return memo[i]
        v = flat[i]
        if isinstance(v, dict):
            out: dict = {}
            memo[i] = out
            for k, vi in v.items():
                out[flat[int(k[1:])]] = ref(vi)
            return out
        if isinstance(v, list):
            if v and isinstance(v[0], str):
                memo[i] = {"$type": v[0], "value": v[1:]}
                return memo[i]
            out_l: list = []
            memo[i] = out_l
            out_l.extend(ref(x) for x in v)
            return out_l
        memo[i] = v
        return v

    return ref(0)


def loader_data(page_html: str):
    chunks = re.findall(r'streamController\.enqueue\(("(?:[^"\\]|\\.)*")\)', page_html)
    stream = "".join(json.loads(c) for c in chunks)
    first, *rest = stream.split("\n")
    return {"data": decode_turbo(json.loads(first)),
            "extra_stream_lines": [line for line in rest if line.strip()]}


def cms_images(data) -> set[str]:
    """Image files referenced by CMS data, including ones the HTML doesn't render.

    Files are named <current>_<suffix>; take opt.svg for vectors and the
    full-resolution original for rasters (the HTML only uses 1024px).
    Blocks with `mc: true` are recoloured client-side from mono.svg instead
    (te013's inline-SVG component), so fetch that variant too.
    """
    found: set[str] = set()

    def walk(o, mono=False):
        if isinstance(o, dict):
            variants = o.get("current_data")
            if o.get("current") and isinstance(variants, dict):
                suffixes = {v.get("suffix") for v in variants.values() if isinstance(v, dict)}
                for want in ("opt.svg", "original.png", "original.jpg", "original.webp"):
                    if want in suffixes:
                        found.add(f"{ASSET_HOST}/_img/{o['current']}_{want}")
                        break
                if mono and "mono.svg" in suffixes:
                    found.add(f"{ASSET_HOST}/_img/{o['current']}_mono.svg")
            for k, v in o.items():
                walk(v, mono=(k == "img" and o.get("mc") is True))
        elif isinstance(o, list):
            for v in o:
                walk(v)

    walk(data)
    return found


# --- text extraction --------------------------------------------------------
class TextExtractor(HTMLParser):
    BLOCK = {"div", "li", "br", "section", "ul", "ol", "p", "h1", "h2", "h3", "h4", "tr"}
    SKIP = {"style", "script", "svg", "noscript"}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts: list[str] = []
        self.skip = 0

    def handle_starttag(self, tag, attrs):
        if tag in self.SKIP:
            self.skip += 1
        elif not self.skip:
            if tag in self.BLOCK:
                self.parts.append("\n")
            if tag == "li":
                self.parts.append("- ")
            if tag == "img":
                a = dict(attrs)
                self.parts.append(f"\n[img {a.get('src', '')}{' ' + a['alt'] if a.get('alt') else ''}]\n")

    def handle_endtag(self, tag):
        if tag in self.SKIP:
            self.skip -= 1
        elif not self.skip and tag in self.BLOCK:
            self.parts.append("\n")

    def handle_data(self, data):
        if not self.skip:
            self.parts.append(data)

    def text(self) -> str:
        lines = (re.sub(r"[ \t]+", " ", ln).strip() for ln in "".join(self.parts).splitlines())
        return "\n".join(ln for ln in lines if ln) + "\n"


def main_html(page_html: str) -> str:
    m = re.search(r"<main\b.*?</main>", page_html, flags=re.S)
    return m.group(0) if m else page_html


# --- references and rewriting -----------------------------------------------
IMG_RE = re.compile(re.escape(ASSET_HOST) + r"/[^\s\"'()\\<>,]+")
LOCAL_ASSET_RE = re.compile(r"(?<=[\"'(])/assets/[^\s\"'()\\<>]+")
CSS_URL_RE = re.compile(r"url\((['\"]?)/assets/([^)'\"]+)\1\)")
# Module imports ("./x.js"), the route manifest ("/assets/x.js"), Vite preload
# deps ("assets/x.css"), srcset lists ("/assets/x.webp 512w, ...") and bundled
# media. The lookbehind skips /assets/ paths on other hosts.
JS_REF_RE = re.compile(r"(?<![\w.\-/])(?:\./|/assets/|assets/)([\w.\-]+\.(?:js|css|woff2?|png|jpe?g|webp|svg|gif|mp4|webm|mp3|wav|json|wasm))(?=[\"'`\s,)])")
CDN_RE = re.compile(r"(?:https?:)?//assets\.teenage\.engineering")


def local_cdn(text: str) -> str:
    return CDN_RE.sub("/_cdn", text)


def asset_local_path(url: str) -> Path:
    if url.startswith(ASSET_HOST):
        return SITE / "_cdn" / url.removeprefix(ASSET_HOST + "/")
    return SITE / url.lstrip("/")


def main():
    pages = site_pages()
    print(f"{len(pages)} pages")
    for d in ("raw", "text", "data", "offline"):
        (OUT / d).mkdir(parents=True, exist_ok=True)

    raw: dict[str, str] = {}
    with ThreadPoolExecutor(4) as pool:
        for path, body in zip(pages, pool.map(lambda p: fetch(ORIGIN + p), pages)):
            raw[path] = body.decode("utf-8")
        # Client-side navigation fetches <path>.data (React Router single fetch).
        for path, body in zip(pages, pool.map(lambda p: fetch(f"{ORIGIN}{p}.data"), pages)):
            dest = SITE / f"{path.lstrip('/')}.data"
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(local_cdn(body.decode("utf-8")))
        for api, body in zip(API_SNAPSHOTS, pool.map(lambda a: fetch(ORIGIN + a), API_SNAPSHOTS)):
            dest = SITE / api.lstrip("/")
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(body)

    assets: set[str] = {"/favicon.png", "/site.webmanifest"}
    manifest_pages = []
    for path, page in raw.items():
        slug = slug_of(path)
        (OUT / "raw" / f"{slug}.html").write_text(page)

        tx = TextExtractor()
        tx.feed(main_html(page))
        (OUT / "text" / f"{slug}.txt").write_text(tx.text())

        data = loader_data(page)
        (OUT / "data" / f"{slug}.json").write_text(json.dumps(data, ensure_ascii=False, indent=2))

        page_assets = set(IMG_RE.findall(page)) | cms_images(data)
        page_assets |= set(LOCAL_ASSET_RE.findall(page))
        assets |= page_assets

        dest = SITE / path.lstrip("/") / "index.html"
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(local_cdn(page))
        manifest_pages.append({"slug": slug, "path": path, "url": ORIGIN + path,
                               "title": html.unescape(re.search(r"<title>(.*?)</title>", page).group(1)),
                               "assets": sorted(page_assets)})

    def get_asset(a: str):
        url = a if a.startswith("http") else ORIGIN + a
        dest = asset_local_path(a)
        dest.parent.mkdir(parents=True, exist_ok=True)
        data = fetch(url)
        if dest.suffix == ".css":
            # /assets/x -> x: same file once served from /assets/, and also resolves under file://
            dest.write_text(CSS_URL_RE.sub(lambda m: f"url({m.group(1)}{m.group(2)}{m.group(1)})", data.decode()))
        elif dest.suffix == ".js":
            dest.write_text(local_cdn(data.decode()))
        else:
            dest.write_bytes(data)
        return a, data

    queue, done = sorted(assets), {}
    while queue:
        with ThreadPoolExecutor(6) as pool:
            results = list(pool.map(get_asset, queue))
        queue = []
        for a, data in results:
            done[a] = len(data)
            if a.endswith(".css"):
                names = [name for _, name in CSS_URL_RE.findall(data.decode())]
            elif a.endswith(".js"):
                names = JS_REF_RE.findall(data.decode())
            else:
                names = []
            queue += [f"/assets/{n}" for n in names if f"/assets/{n}" not in done]
        queue = sorted(set(queue))

    (OUT / "manifest.json").write_text(json.dumps(
        {"source": ORIGIN + GUIDE, "pages": manifest_pages,
         "api_snapshots": API_SNAPSHOTS,
         "assets": {a: {"url": a if a.startswith("http") else ORIGIN + a,
                        "local": str(asset_local_path(a).relative_to(OUT)), "bytes": n}
                    for a, n in sorted(done.items())}},
        ensure_ascii=False, indent=2))
    print(f"{len(done)} assets, {sum(done.values()) / 1e6:.1f} MB -> {OUT}")


if __name__ == "__main__":
    main()
