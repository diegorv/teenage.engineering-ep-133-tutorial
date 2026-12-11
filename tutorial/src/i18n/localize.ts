type Json = unknown;
type Obj = Record<string, Json>;

const isObj = (v: Json): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);

/** Items are matched to their text by `id`, or by `code` for system settings. */
const keyOf = (item: Json): string | undefined => (isObj(item) ? ((item.id ?? item.code) as string | undefined) : undefined);

/**
 * Fills a locale's text into the language-neutral structure of content/.
 * The text tree mirrors the structure, except that a list of items with an id (or code)
 * becomes an object keyed by that id; other lists stay lists and match by position.
 * Fields only in the text (titles, descriptions…) are added as they are.
 */
export function localize<T>(structure: T, text: Json): T {
  return merge(structure, text) as T;
}

function merge(base: Json, text: Json): Json {
  if (text === undefined) return base;
  if (Array.isArray(base)) {
    if (base.length && keyOf(base[0]) !== undefined && isObj(text)) return base.map((item) => merge(item, text[keyOf(item)!]));
    if (Array.isArray(text)) return base.map((item, i) => merge(item, text[i]));
    return base;
  }
  if (isObj(base) && isObj(text)) {
    const out: Obj = { ...base };
    for (const [k, v] of Object.entries(text)) out[k] = k in base ? merge(base[k], v) : v;
    return out;
  }
  return text;
}
