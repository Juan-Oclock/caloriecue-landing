import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validSlug } from "../../src/lib/blog/public-api";
import { site, staticPages } from "../../src/lib/seo-pages";

// This proof is public by design. No webmaster credentials are needed.
export const key = "2054a941e3ac9229ddf5e13ddd22b5e1";

function publicPath(path: string) {
  if (Object.hasOwn(staticPages, path)) return true;
  const match = /^\/blog\/(?:articles\/)?([^/]+)$/.exec(path);
  return !!match && validSlug(match[1]);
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
