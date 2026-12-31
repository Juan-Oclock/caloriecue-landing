import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { getAllPosts, getPostBySlug } from "./blog";
import { blogApi, validSlug } from "./blog/public-api";
import { staticPages } from "./seo-pages";

type Snapshot = Record<string, string>;
const digest = (input: unknown) => createHash("sha256").update(JSON.stringify(input)).digest("hex");

// A missing feed must never turn a provider outage into deletion notices.
async function feed(name: "list" | "changes") {
  const res = await fetch(blogApi + "?public=" + name, {
    redirect: "error", signal: AbortSignal.timeout(5000), next: { revalidate: 60 },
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
    pages[path] = digest(date);
  }
  for (const { slug } of guides) {
    assert(validSlug(slug));
    pages["/blog/" + slug] = digest(getPostBySlug(slug));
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
