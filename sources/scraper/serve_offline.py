"""Serve the mirrored teenage engineering pages and apps at their original paths.

Usage: python3 -I sources/scraper/serve_offline.py [offline_dir] [port]   (default: sources/official/offline 8133)
Open:  http://localhost:8133/guides/ep-133   http://localhost:8133/apps
       http://localhost:8133/static/guides/ep-133/index.html   (script-free copy)
Use "localhost", not 127.0.0.1, in the URL: Chrome only allows Web MIDI there.

Anything not mirrored falls back to the live site (redirect), so it works offline
for the mirrored pages and degrades to online for the rest:
  /_cdn/<path>  -> https://assets.teenage.engineering/<path>
  /_api/*       -> 204 (analytics, error reports)
  other paths   -> https://teenage.engineering<path>
Each fallback is logged with "FALLBACK", which makes missing files easy to spot.
"""

import http.server
import sys
import urllib.parse
from pathlib import Path

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else "sources/official/offline").resolve()
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 8133


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".data": "text/x-script; charset=utf-8",  # React Router checks this for single fetch
        ".wasm": "application/wasm",
        ".mjs": "text/javascript",
        ".webmanifest": "application/manifest+json",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def resolve(self) -> Path | None:
        path = urllib.parse.unquote(urllib.parse.urlsplit(self.path).path)
        target = (ROOT / path.lstrip("/")).resolve()
        if not target.is_relative_to(ROOT):
            return None
        if target.is_file():
            return target
        if (target / "index.html").is_file():  # /guides/ep-133 and /apps/x without a redirect, like the live site
            return target / "index.html"
        return None

    def send_file(self, file: Path, head_only: bool):
        if file.parent.name == "mw2" and not file.suffix:  # /_api/mw2/country
            ctype = "application/json; charset=utf-8"
        else:
            ctype = self.guess_type(str(file))
        body = file.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if not head_only:
            self.wfile.write(body)

    def fallback(self):
        parts = urllib.parse.urlsplit(self.path)
        if parts.path.startswith("/_api/"):
            self.log_message("FALLBACK 204 %s", self.path)
            self.send_response(204)
            self.end_headers()
            return
        if parts.path.startswith("/_cdn/"):
            url = "https://assets.teenage.engineering/" + parts.path.removeprefix("/_cdn/")
        else:
            url = "https://teenage.engineering" + parts.path + (f"?{parts.query}" if parts.query else "")
        self.log_message("FALLBACK 302 %s", url)
        self.send_response(302)
        self.send_header("Location", url)
        self.end_headers()

    def do_GET(self):
        file = self.resolve()
        self.send_file(file, False) if file else self.fallback()

    def do_HEAD(self):
        file = self.resolve()
        self.send_file(file, True) if file else self.fallback()

    def do_POST(self):
        self.fallback()


if __name__ == "__main__":
    print(f"serving {ROOT} on http://localhost:{PORT}", flush=True)
    http.server.ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
