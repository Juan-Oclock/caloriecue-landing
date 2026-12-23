import "server-only";
import { cache } from "react";
import { getPostBySlug } from "./index";
import type { BlogPostMeta } from "./types";

const api =
  "https://bxhgpvkkeyguovvyqsft.supabase.co/functions/v1/onejuan-blog";
type Summary = {
  slug: string;
  title: string;
  description: string;
  published_at: string;
};
type Post = Summary & {
  modified_at?: string;
  markdown: string;
  seo_title: string;
  images: { index: number; role: string; alt: string }[];
};
const validSlug = (s: string) =>
  s.length <= 160 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s);

export async function studioPosts(): Promise<BlogPostMeta[]> {
  try {
    const response = await fetch(api + "?public=list", {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw Error();
    const rows: Summary[] = await response.json();
    return rows.filter((row) => validSlug(row.slug)).map((row) => ({
      slug: "articles/" + row.slug,
      title: row.title,
      description: row.description,
      date: row.published_at.slice(0, 10),
      published: true,
      tags: [],
      author: "CalorieCue",
      readingTime: 0,
    }));
  } catch {
    console.warn("Studio index unavailable. Showing the bundled guides.");
    return [];
  }
}

export const studioPost = cache(async (slug: string): Promise<Post | null> => {
  if (!validSlug(slug) || getPostBySlug(slug)) return null;
  const response = await fetch(api + "?public=article&slug=" + slug, {
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw Error("Article service unavailable");
  return response.json();
});
export function studioImage(slug: string, index: number) {
  return api + "?public=image&slug=" + slug + "&index=" + index;
}
