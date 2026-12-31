import "server-only";
import { cache } from "react";
import { type BlogPostMeta, getAllPosts, getPostBySlug } from "./index";
import { studioPosts } from "./studio";

const api =
  "https://bxhgpvkkeyguovvyqsft.supabase.co/functions/v1/onejuan-blog?public=";
type Change = {
  slug: string;
  bundled: boolean;
  title: string;
  description: string;
  modified_at: string;
};
type Revision = Change & { markdown: string; seo_title: string };

async function read<T>(query: string): Promise<T | null> {
  try {
    const res = await fetch(api + query, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(5000),
    });
    if (res.status === 404) return null;
    if (res.ok) return await res.json();
  } catch { /* Keep bundled articles readable during outages. */ }
  console.warn("Revision service unavailable. Using the original guide.");
  return null;
}
const changes = cache(async () => {
  const rows = await read<Change[]>("changes");
  return new Map(
    (Array.isArray(rows) ? rows : []).filter(
      r => r && typeof r.modified_at === "string" && Number.isFinite(Date.parse(r.modified_at)),
    ).map(
      (r) => [r.bundled ? r.slug : "articles/" + r.slug, r],
    ),
  );
});
function summary(original: BlogPostMeta, row: Change) {
  return {
    ...original,
    title: row.title,
    description: row.description,
    dateModified: row.modified_at.slice(0, 10),
  };
}
export async function revisedPosts(posts: BlogPostMeta[]) {
  const bySlug = await changes();
  return applyRevisions(posts, bySlug);
}

function applyRevisions(posts: BlogPostMeta[], bySlug: Map<string, Change>) {
  return posts.map((p) => {
    const change = bySlug.get(p.slug);
    return change ? summary(p, change) : p;
  });
}
export async function publishedPosts() {
  const guides = getAllPosts();
  const reserved = new Set(guides.map((p) => "articles/" + p.slug));
  const [posts, bySlug] = await Promise.all([studioPosts(), changes()]);
  return applyRevisions([
    ...posts.filter((p) => !reserved.has(p.slug)),
    ...guides,
  ], bySlug);
}

// Only locally authored MDX can enter the compiler. Rebuild FAQ schema from
// simple visible question/answer pairs so removed answers never survive.
export const guidePost = cache(async (slug: string) => {
  const original = getPostBySlug(slug);
  if (!original) return null;
  const row = await read<Revision>("guide&slug=" + encodeURIComponent(slug));
  if (
    !row || row.slug !== slug || !row.markdown || !row.modified_at ||
    !row.seo_title
  ) {
    return { ...original, revised: false };
  }
  const content = row.markdown.replace(/\r\n/g, "\n");
  const section =
    content.split(/^## (?:frequently asked questions|faqs?)\s*$/im)[1]?.split(
      /^## /m,
    )[0] ?? "";
  const faq = section.split(/^### /m).slice(1).flatMap((pair) => {
    const [question, ...rest] = pair.trim().split("\n");
    const answer = rest.join("\n").trim();
    return question.endsWith("?") && answer && !/[<>{}\[\]*]/.test(pair)
      ? [{ question, answer }]
      : [];
  });
  return {
    ...summary(original, row),
    content,
    metaTitle: row.seo_title,
    faq,
    tldr: row.description,
    readingTime: Math.max(
      1,
      Math.ceil(content.trim().split(/\s+/).length / 200),
    ),
    revised: true,
  };
});
