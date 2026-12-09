import type { SourceRef } from "../content/schema";

/** Pages of the script-free mirror copy, served by tools/serve_offline.py. */
const HOST = "http://localhost:8133";
const BASE = `${HOST}/static/guides/ep-133/`;

export function sourceUrl(ref: SourceRef): string {
  if (ref.page === "apps") return `${HOST}/apps` + (ref.anchor ? `#${encodeURIComponent(ref.anchor)}` : "");
  const page = ref.page === "index" ? "index.html" : `${ref.page}/index.html`;
  return BASE + page + (ref.anchor ? `#${encodeURIComponent(ref.anchor)}` : "");
}
