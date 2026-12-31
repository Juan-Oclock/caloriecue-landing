import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { getAllPosts } from "../../src/lib/blog";
import { blogApi, validSlug } from "../../src/lib/blog/public-api";
import { site, staticPages } from "../../src/lib/seo-pages";

// This proof is public by design. No webmaster credentials are needed.
export const key = "2054a941e3ac9229ddf5e13ddd22b5e1";
export type Snapshot = Record<string, string>;
const digest = (input: unknown) => createHash("sha256").update(JSON.stringify(input)).digest("hex");

function publicPath(path: string) {
  if (Object.hasOwn(staticPages, path)) return true;
  const match = /^\/blog\/(?:articles\/)?([^/]+)$/.exec(path);
  return !!match && validSlug(match[1]);
}

// A missing feed must never turn a provider outage into deletion notices.
async function feed(name: "list" | "changes") {
  const res = await fetch(blogApi + "?public=" + name, {
    redirect: "error", signal: AbortSignal.timeout(15000),
  });
  assert(res.ok, "Publication feed " + name + " returned " + res.status);
  const rows: unknown = await res.json();
  assert(Array.isArray(rows), "Invalid publication feed");
  for (const row of rows) {
    assert(row && validSlug(row.slug), "Invalid public slug");
    const date = name === "list" ? row.published_at : row.modified_at;
    assert(typeof date === "string" && Number.isFinite(Date.parse(date)), "Invalid timestamp");
    if (name === "changes") assert(typeof row.bundled === "boolean");
  }
  return rows;
}

export async function snapshot(): Promise<Snapshot> {
  const guides = getAllPosts();
  assert(guides.length, "Bundled guides missing");
  const [posts, changes] = await Promise.all([feed("list"), feed("changes")]);
  const pages: Snapshot = {};
  for (const [path, date] of Object.entries(staticPages)) {
    const dir = path === "/" ? "" : path;
    pages[path] = digest([date, readFileSync("src/app" + dir + "/page.tsx", "utf8")]);
  }
  for (const { slug } of guides) {
    assert(validSlug(slug));
    pages["/blog/" + slug] = digest(readFileSync("content/blog/" + slug + ".mdx", "utf8"));
  }
  for (const post of posts) {
    if (pages["/blog/" + post.slug]) continue; // Reserved by a bundled guide.
    pages["/blog/articles/" + post.slug] = digest([post.title, post.description, post.published_at]);
  }
  for (const row of changes) {
    const path = (row.bundled ? "/blog/" : "/blog/articles/") + row.slug;
    if (pages[path]) pages[path] = digest([pages[path], row.modified_at]);
  }
  // Publishing or removing an article also changes the listing.
  const articles = Object.keys(pages).filter(p => p.startsWith("/blog/")).sort();
  pages["/blog"] = digest([pages["/blog"], articles.map(p => [p, pages[p]])]);
  return pages;
}

export function changedPaths(before: Snapshot | null, after: Snapshot) {
  if (before === null) return []; // New or evicted cache. Never replay the whole site.
  assert(before["/"] && before["/blog"], "Invalid previous snapshot");
  const paths = [...new Set([...Object.keys(before), ...Object.keys(after)])];
  assert(paths.every(publicPath), "Unexpected path in snapshot");
  return paths.filter(path => before[path] !== after[path]).sort();
}

export async function submit(paths: string[]) {
  const unique = [...new Set(paths)];
  if (!unique.length) return;
  assert(unique.length <= 10000 && unique.every(publicPath), "Invalid IndexNow batch");
  assert.equal(readFileSync("public/" + key + ".txt", "utf8"), key);
  const urlList = unique.map(path => site + path);
  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: new URL(site).hostname, key, keyLocation: site + "/" + key + ".txt", urlList }),
    redirect: "error",
    signal: AbortSignal.timeout(20000),
  });
  if (response.status !== 200 && response.status !== 202) {
    throw Error("IndexNow rejected submission (HTTP " + response.status + "): " + (await response.text()).slice(0,250));
  }
  const result = response.status === 202 ? "received, key verification pending" : "accepted";
  console.log("IndexNow HTTP " + response.status + " (" + result + ")", urlList);
  return response.status;
}
