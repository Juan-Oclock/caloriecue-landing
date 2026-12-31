import { afterEach, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { snapshot } from "../../src/lib/seo-publications";
import { GET } from "../../src/app/blog/feed.xml/route";
import { key, submit } from "../lib/indexnow";
import robots from "../../src/app/robots";
import sitemap from "../../src/app/sitemap";

afterEach(() => vi.unstubAllGlobals());

function feeds(list: unknown, changes: unknown = []) {
  vi.stubGlobal("fetch", vi.fn(async (url: string) =>
    Response.json(url.endsWith("=changes") ? changes : list)));
}

const article = {
  slug: "new-food", title: "New food", description: "Summary",
  published_at: "2026-12-30T01:00:00Z",
};

it("publishes only current sitemap paths in the RSS extension", async () => {
  feeds([article, { ...article, slug: "protein-per-calorie" }]);
  const current = await snapshot();
  const paths = (await sitemap()).map(entry => new URL(entry.url).pathname);
  expect(Object.keys(current).sort()).toEqual(paths.sort());
  const xml = new DOMParser().parseFromString(await (await GET()).text(), "application/xml");
  expect(xml.querySelector("parsererror")).toBeNull();
  expect(JSON.parse(xml.getElementsByTagName("cc:versions")[0].textContent!)).toEqual(current);
  expect(xml.querySelectorAll("item").length).toBeGreaterThan(0);
  expect(current["/blog/articles/protein-per-calorie"]).toBeUndefined();
});

it("identifies new and removed articles, listing changes and same-day edits", async () => {
  feeds([]);
  const before = await snapshot();
  feeds([article]);
  const added = await snapshot();
  function changedPaths(a: Record<string,string>, b: Record<string,string>) {
    return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(path => a[path] !== b[path]).sort();
  }
  const paths = ["/blog", "/blog/articles/new-food"];
  expect(changedPaths(before, added)).toEqual(paths);
  expect(changedPaths(added, before)).toEqual(paths);
  feeds([article], [
    { slug: article.slug, bundled: false, modified_at: "2026-12-30T02:00:00Z" },
    { slug: "protein-per-calorie", bundled: true, modified_at: "2026-12-30T04:00:00Z" },
    { slug: "unpublished", bundled: true, modified_at: "2026-12-30T03:00:00Z" },
  ]);
  expect(changedPaths(added, await snapshot())).toEqual([...paths, "/blog/protein-per-calorie"]);
});

it("omits version data on publication outages without losing bundled RSS items", async () => {
  feeds(null);
  await expect(snapshot()).rejects.toThrow();
  feeds([{ ...article, slug: "../auth" }]);
  await expect(snapshot()).rejects.toThrow();
  vi.stubGlobal("fetch", async () => new Response(null, { status: 503 }));
  await expect(snapshot()).rejects.toThrow(/503/);
  const rss = await (await GET()).text();
  expect(rss).toContain("<item>");
  expect(rss).not.toContain("<cc:versions>");
});

it("keeps the verification file readable while excluding non-content routes", () => {
  expect(readFileSync("public/" + key + ".txt", "utf8")).toBe(key);
  const rules = robots().rules;
  expect(rules).toMatchObject({ userAgent: "*", allow: "/" });
  if (Array.isArray(rules)) throw Error("Expected shared rules");
  expect(rules.disallow).toEqual(expect.arrayContaining(["/api/auth/", "/admin/", "/onejuan-guides.json"]));
  expect(rules.crawlDelay).toBeUndefined();
  for (const prefix of rules.disallow as string[]) {
    for (const path of ["/" + key + ".txt", "/sitemap.xml", "/blog", "/api/cheat-sheet/pdf", "/_next/static"]) {
      expect(path.startsWith(prefix)).toBe(false);
    }
  }
});

it.each([200, 202])("sends one canonical batch and reports HTTP %i accurately", async status => {
  const post = vi.fn(async () => new Response(null, { status }));
  vi.stubGlobal("fetch", post);
  await expect(submit(["/", "/blog", "/"])).resolves.toBe(status);
  expect(post).toHaveBeenCalledTimes(1);
  expect(post).toHaveBeenCalledWith("https://api.indexnow.org/indexnow", expect.objectContaining({
    method: "POST",
    body: JSON.stringify({
      host: "caloriecue.app", key, keyLocation: "https://caloriecue.app/" + key + ".txt",
      urlList: ["https://caloriecue.app/", "https://caloriecue.app/blog"],
    }),
  }));
});

it("never sends arbitrary, tag, private, query or empty paths and surfaces rejected requests", async () => {
  const post = vi.fn(async () => new Response(null, { status: 429 }));
  vi.stubGlobal("fetch", post);
  await submit([]);
  for (const path of ["https://other.example/", "//other.example", "/blog/tag/lose-weight",
    "/auth/callback", "/admin", "/blog/foo#bar", "/blog/foo?secret=x", "/blog/../admin"]) {
    await expect(submit([path])).rejects.toThrow();
  }
  expect(post).not.toHaveBeenCalled();
  await expect(submit(["/"])).rejects.toThrow(/429/);
});
