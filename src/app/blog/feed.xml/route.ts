

import { publishedPosts } from "@/lib/blog/revisions";
import { snapshot } from "@/lib/seo-publications";
export const revalidate = 60;
export const dynamic = "force-static";

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  // The scheduler reads only deployed public paths and content fingerprints.
  // If the catalog is incomplete, continue serving RSS without a change set.
  const [posts, versions] = await Promise.all([
    publishedPosts(),
    snapshot().catch(() => null),
  ]);
  posts.sort((a,b) => b.date.localeCompare(a.date));
  const newestPostDate = posts.map(p => p.dateModified ?? p.date).sort().at(-1);
  const lastBuildDate = newestPostDate
    ? new Date(newestPostDate).toUTCString()
    : new Date(0).toUTCString();

  const items = posts
    .map(
      (post) => `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>https://caloriecue.app/blog/${post.slug}</link>
      <guid isPermaLink="true">https://caloriecue.app/blog/${post.slug}</guid>
      <description>${escapeXml(post.description)}</description>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>${post.coverImage ? `\n      <enclosure url="https://caloriecue.app${post.coverImage}" type="${post.coverImage.endsWith(".webp") ? "image/webp" : post.coverImage.endsWith(".png") ? "image/png" : "image/jpeg"}" length="0" />` : ""}
      ${post.tags.map((tag) => `<category>${escapeXml(tag)}</category>`).join("\n      ")}
    </item>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:cc="https://caloriecue.app/ns/publications">
  <channel>
    <title>CalorieCue Blog</title>
    <link>https://caloriecue.app/blog</link>
    <description>Tips, guides, and insights on nutrition tracking, healthy eating, and AI-powered calorie counting.</description>
    <language>en-us</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="https://caloriecue.app/blog/feed.xml" rel="self" type="application/rss+xml" />
    ${versions ? `<cc:versions>${escapeXml(JSON.stringify(versions))}</cc:versions>` : ""}
    ${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=60, s-maxage=60",
    },
  });
}
