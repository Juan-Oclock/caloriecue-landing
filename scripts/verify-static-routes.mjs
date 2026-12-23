import { readFile } from "node:fs/promises";
import {
  requiredStaticRoutes,
  verifyStaticRoutes,
} from "./lib/verify-static-routes.mjs";

const manifestPath = new URL("../.next/prerender-manifest.json", import.meta.url);
const manifest = JSON.parse(await readFile(manifestPath, "utf8"));

verifyStaticRoutes(manifest);

console.log(
  `Verified static routes: ${requiredStaticRoutes.join(", ")}; /blog/[slug] fallback disabled.`
);

// A fresh MDX slug must never look vacant to the live publishing adapter.
const readCatalog = async (path) => JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));
const catalog = await readCatalog("../.next/server/app/onejuan-guides.json.body");
const bundled = await readCatalog("../supabase/functions/onejuan-blog/guides.json");
if (JSON.stringify(catalog) !== JSON.stringify(bundled)) {
  throw Error("Guide metadata changed. Run node --import tsx scripts/onejuan-catalog.ts and sync the One Juan adapter before release.");
}
if (process.env.VERCEL_ENV === "production") {
  const {createHash} = await import("node:crypto");
  const expected = createHash("sha256").update(JSON.stringify(catalog)).digest("hex");
  const response = await fetch("https://bxhgpvkkeyguovvyqsft.supabase.co/functions/v1/onejuan-blog?public=catalog", {
    redirect: "error", signal: AbortSignal.timeout(15000),
  });
  if (!response.ok || (await response.json()).version !== expected) {
    throw Error("The production One Juan guide catalog is unavailable or out of date. Verify the adapter before deploying this site.");
  }
}
console.log("Verified One Juan guide catalog",catalog.guides.length);
