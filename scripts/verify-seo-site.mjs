// Run against next start or the restored public domain. No JS, GA hits or
// form submissions. Canonicals always point to the production origin.
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { JSDOM } from "jsdom";

const site = "https://caloriecue.app";
const base = new URL(process.argv[2] ?? "http://localhost:3000");
const pages = new Map();
const titles = new Set();
const internal = new Set();
const redirects = new Map([
  ["/blog/why", "/blog/why-your-weight-fluctuates-daily"],
  ["/blog/protein-per-", "/blog/protein-per-calorie"],
  ["/blog/calories-per-", "/blog/calories-per-gram"],
  ["/blog/what-to-eat-to-", "/blog/what-to-eat-to-lose-weight"],
]);

async function get(path, status = 200) {
  const url = new URL(path, base);
  assert.equal(url.origin, base.origin);
  const response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(20000) });
  assert.equal(response.status, status, `${path} returned ${response.status}, expected ${status}`);
  return response;
}

const robots = await (await get("/robots.txt")).text();
assert(robots.includes("Sitemap: " + site + "/sitemap.xml"), "Missing sitemap in robots.txt");
assert.doesNotMatch(robots, /crawl-delay:/i);
const proofs = readdirSync("public").filter(file => /^[a-f0-9]{32}\.txt$/.test(file));
assert.equal(proofs.length, 1);
const proof = await get("/" + proofs[0]);
assert.match(proof.headers.get("content-type") ?? "", /^text\/plain/i);
assert.match(proof.headers.get("x-robots-tag") ?? "", /noindex/i);
assert.equal(await proof.text(), proofs[0].slice(0, -4));
const sitemap = await get("/sitemap.xml");
assert.match(sitemap.headers.get("content-type") ?? "", /xml/);
const xml = new JSDOM(await sitemap.text(), { contentType: "application/xml" });
for (const loc of xml.window.document.querySelectorAll("urlset > url > loc")) {
  const url = new URL(loc.textContent);
  assert.equal(url.origin, site);
  assert(!url.search && !url.hash && !pages.has(url.pathname), "Invalid or duplicate URL " + url);
  assert(!url.pathname.startsWith("/blog/tag/") && !redirects.has(url.pathname), "Excluded URL " + url);
  pages.set(url.pathname, null);
}
xml.window.close();
for (const path of ["/", "/blog", "/tdee-calculator", ...redirects.values()]) {
  assert(pages.has(path), "Missing from sitemap: " + path);
}

for (const path of pages.keys()) {
  const response = await get(path);
  const dom = new JSDOM(await response.text(), { url: site + path });
  const doc = dom.window.document;
  assert(!/noindex/i.test(response.headers.get("x-robots-tag") ?? ""), path);
  for (const meta of doc.querySelectorAll('meta[name="robots"],meta[name="googlebot"]')) {
    assert(!/noindex/i.test(meta.content), path + " disallows indexing");
  }
  assert(doc.title && !titles.has(doc.title), "Missing or duplicate title on " + path);
  titles.add(doc.title);
  assert(doc.querySelector('meta[name="description"]')?.content?.trim(), "Missing description on " + path);
  assert.equal(doc.querySelectorAll("h1").length, 1, "Expected one H1 on " + path);
  assert.deepEqual([...doc.querySelectorAll('link[rel="canonical"]')].map(a => a.href), [site + path], path);
  const schema = [...doc.querySelectorAll('script[type="application/ld+json"]')].map(s => JSON.parse(s.textContent));
  if (path === "/") assert(schema.some(s => s["@type"] === "SoftwareApplication" && s.name === "CalorieCue"));
  if (path.startsWith("/blog/")) assert(schema.some(s => s["@type"] === "BlogPosting"), path);
  for (const a of doc.links) {
    if (a.origin === site) internal.add(a.pathname + a.search + a.hash);
  }
  pages.set(path, new Set([...doc.querySelectorAll("[id]")].map(el => el.id)));
  dom.window.close();
}

const checked = new Set();
for (const ref of internal) {
  const { pathname, search, hash } = new URL(ref, site);
  const target = pathname + search;
  assert(!redirects.has(pathname), "Internal link to a truncated URL: " + ref);
  if ((!pages.has(pathname) || search) && !checked.has(target)) {
    const response = await get(target);
    await response.body?.cancel();
    checked.add(target);
  }
  if (hash && pages.has(pathname)) assert(pages.get(pathname).has(decodeURIComponent(hash.slice(1))), ref);
}
for (const [source, destination] of redirects) {
  const response = await get(source + "?utm_source=facebook", 301);
  const location = new URL(response.headers.get("location"), base);
  assert.equal(location.href, new URL(destination + "?utm_source=facebook", base).href);
}
await get("/blog/unknown-guide-seo-check", 404);
console.log(`Passed: ${pages.size} sitemap pages, ${internal.size} internal targets, ${redirects.size} direct 301s and an unknown 404.`);
