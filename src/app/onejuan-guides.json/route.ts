import { createHash } from "node:crypto";
import { getAllPosts, getPostBySlug } from "@/lib/blog";

// Built from exactly the guides shipped with this site. The adapter must see a
// valid catalogue before authorizing either a new address or a replacement.
export const dynamic = "force-static";
export function GET() {
  const guides = getAllPosts().map(({ slug, title, date }) => ({
    slug,
    title,
    published: date,
    version: createHash("sha256").update(JSON.stringify(getPostBySlug(slug)))
      .digest("hex"),
  }));
  return Response.json({ site: "caloriecue", guides });
}
