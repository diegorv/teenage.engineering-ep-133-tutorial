"""Mirror the teenage engineering web apps (teenage.engineering/apps/*) for local use.

Usage: python3 -I sources/scraper/scrape_te_apps.py [output_dir] [extra_urls_file]
  default output: sources/official/ (shared with sources/scraper/scrape_ep133.py)
  extra_urls_file: optional list of same-origin URLs (one per line) seen at
  runtime that static scanning can't find; they are fetched and scanned too.

Serve with sources/scraper/serve_offline.py, then open http://localhost:8133/apps/ep-sample-tool
(Web MIDI only works on localhost/https, and in Chrome.)

Output:
  offline/                       files at their original paths (/apps/..., /_software/...)
  offline/_software/releases.json  firmware catalog, EP-133 fw_url pointed at the local copy
  original/releases.json         catalog exactly as served
  apps-manifest.json             every file with its source URL and size
"""

import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ORIGIN = "https://teenage.engineering"
APPS = ["ep-sample-tool", "update", "drum-utility", "po-80-mastering-machine"]
# Only this device's firmware is mirrored; the rest of the catalog stays remote.
FIRMWARE_SKUS_PREFIX = "/_software/ep-133/"
UA = "Mozilla/5.0 (personal offline copy)"

OUT = Path(sys.argv[1] if len(sys.argv) > 1 else "sources/official").resolve()
EXTRA = Path(sys.argv[2]) if len(sys.argv) > 2 else None

ASSET_EXT = r"(?:js|mjs|css|json|wasm|pak|tar|png|jpe?g|webp|svg|gif|ico|woff2?|ttf|otf|mp3|wav|ogg|mp4|webm|webmanifest|txt|tfw|bin)"
HTML_REF_RE = re.compile(r'(?:src|href)="([^"#?]+)')
BASE_RE = re.compile(r'<base href="([^"]+)"')
CSS_REF_RE = re.compile(r"url\(\s*['\"]?([^'\")]+?)['\"]?\s*\)|@import\s+['\"]([^'\"]+)['\"]")
# Quoted path-like strings ending in a known asset extension.
JS_REF_RE = re.compile(r"[\"'`]((?:\.{1,2}/|/)?[\w@.\-/+]*\.%s)[\"'`]" % ASSET_EXT)


def fetch(url: str) -> bytes | None:
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=120) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None
            if attempt == 2:
                raise
        except Exception:
            if attempt == 2:
                raise
        time.sleep(2 * (attempt + 1))
    return None


def local_path(url: str) -> Path:
    path = urllib.parse.urlparse(url).path
    if path.endswith("/") or "." not in path.rsplit("/", 1)[-1]:
        path = path.rstrip("/") + "/index.html"
    return OUT / "offline" / urllib.parse.unquote(path).lstrip("/")


def refs(url: str, body: bytes, app_base: str) -> set[str]:
    """Same-origin URLs referenced by a file. Unresolvable guesses just 404 later."""
    try:
        text = body.decode("utf-8")
    except UnicodeDecodeError:
        return set()
    found: set[str] = set()
    path = urllib.parse.urlparse(url).path
    if path.endswith((".html", "/")) or "." not in path.rsplit("/", 1)[-1]:
        m = BASE_RE.search(text)
        base = urllib.parse.urljoin(url, m.group(1)) if m else url
        found |= {urllib.parse.urljoin(base, r) for r in HTML_REF_RE.findall(text)}
    elif path.endswith(".css"):
        found |= {urllib.parse.urljoin(url, a or b) for a, b in CSS_REF_RE.findall(text)}
    elif path.endswith((".js", ".mjs")):
        for r in JS_REF_RE.findall(text):
            if r.startswith("//"):
                continue
            if r.startswith("/"):
                found.add(ORIGIN + r)
            elif r.startswith("."):
                found.add(urllib.parse.urljoin(url, r))
            else:  # bare "assets/x.js" (Vite) or "x.js" (Angular): relative to the app root
                found.add(urllib.parse.urljoin(app_base, r))
                found.add(urllib.parse.urljoin(url, r))
    return {u.split("#")[0].split("?")[0] for u in found
            if u.startswith(ORIGIN + "/apps/") or u.startswith(ORIGIN + "/_software/")}


def main():
    (OUT / "offline").mkdir(parents=True, exist_ok=True)
    (OUT / "original").mkdir(parents=True, exist_ok=True)
    done: dict[str, int] = {}
    missing: set[str] = set()
    queue: list[tuple[str, str]] = [(f"{ORIGIN}/apps/{a}/", f"{ORIGIN}/apps/{a}/") for a in APPS]
    queue.append((f"{ORIGIN}/favicon.ico", ORIGIN + "/"))  # requested by the update app
    if EXTRA:
        for line in EXTRA.read_text().split():
            app = re.match(r"(%s/apps/[^/]+/)" % re.escape(ORIGIN), line)
            queue.append((line, app.group(1) if app else ORIGIN + "/"))

    catalog = fetch(f"{ORIGIN}/_software/releases.json")
    (OUT / "original" / "releases.json").write_bytes(catalog)
    releases = json.loads(catalog)
    for dev in releases["devices"]:
        fw_path = urllib.parse.urlparse(dev["fw_url"]).path
        if fw_path.startswith(FIRMWARE_SKUS_PREFIX):
            queue.append((ORIGIN + fw_path, ORIGIN + "/"))
            dev["fw_url"] = fw_path  # same-origin path: the remote file has no CORS headers
    dest = OUT / "offline" / "_software" / "releases.json"
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(json.dumps(releases, ensure_ascii=False, indent=1))
    done[f"{ORIGIN}/_software/releases.json"] = len(catalog)

    while queue:
        url, app_base = queue.pop()
        if url in done or url in missing:
            continue
        body = fetch(url)
        if body is None:
            missing.add(url)
            continue
        dest = local_path(url)
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(body)
        done[url] = len(body)
        for r in refs(url, body, app_base):
            if r not in done and r not in missing:
                queue.append((r, app_base))

    (OUT / "apps-manifest.json").write_text(json.dumps(
        {"files": {u: {"local": str(local_path(u).relative_to(OUT)), "bytes": n} for u, n in sorted(done.items())},
         "not_found_guesses": sorted(missing)}, indent=1))
    print(f"{len(done)} files, {sum(done.values()) / 1e6:.1f} MB -> {OUT}  ({len(missing)} guessed URLs 404)")


if __name__ == "__main__":
    main()
