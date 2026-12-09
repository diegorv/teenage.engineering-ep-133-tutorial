import { describe, expect, it } from "vitest";
import { sourceUrl } from "../src/lib/sources";

describe("sourceUrl", () => {
  it("links a section of the offline mirror", () => {
    expect(sourceUrl({ page: "buttons-and-combos", anchor: "4.4-shift" })).toBe(
      "http://localhost:8133/static/guides/ep-133/buttons-and-combos/index.html#4.4-shift",
    );
  });

  it("links the index page and pages without an anchor", () => {
    expect(sourceUrl({ page: "index", anchor: null })).toBe("http://localhost:8133/static/guides/ep-133/index.html");
    expect(sourceUrl({ page: "system", anchor: null })).toBe(
      "http://localhost:8133/static/guides/ep-133/system/index.html",
    );
  });

  it("links the apps page, which lives outside the guide", () => {
    expect(sourceUrl({ page: "apps", anchor: null })).toBe("http://localhost:8133/apps");
  });

  it("encodes anchors with spaces", () => {
    expect(sourceUrl({ page: "how-to", anchor: "12.6-sync-koii-to-a-pocket-operator " })).toMatch(/operator%20$/);
  });
});
