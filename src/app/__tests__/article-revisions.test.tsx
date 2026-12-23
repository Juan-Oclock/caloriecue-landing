import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import manifest from "../../../supabase/functions/onejuan-blog/guides.json";
import { GET } from "@/app/onejuan-guides.json/route";
import { generateMetadata } from "@/app/blog/[slug]/page";
import { getAllPosts, getPostBySlug } from "@/lib/blog";
import { guidePost } from "@/lib/blog/revisions";
import StudioMarkdown from "@/components/blog/StudioMarkdown";
import sitemap from "@/app/sitemap";
import { studioPost } from "@/lib/blog/studio";

const slug = "best-free-calorie-counter-apps";
const change = {
  slug,
  bundled: true,
  title: "New title",
  description: "New summary",
  seo_title: "New SEO",
  modified_at: "2026-12-22T09:30:00Z",
  markdown: "## Frequently asked questions\n\n### New question?\n\nNew answer.",
};
afterEach(() => vi.unstubAllGlobals());
it("binds the site catalogue to the original published source", async () => {
  const { guides } = await GET().json();
  expect(guides).toEqual(manifest.guides);
  expect(guides.length).toBe(getAllPosts().length);
  expect(guides.find((g: { slug: string }) => g.slug === slug)).toMatchObject({
    published: "2026-04-25",
    version: expect.stringMatching(/^[0-9a-f]{64}$/),
  });
});
it("retains publication date, canonical, cover and sitemap identity while replacing the old FAQ", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) =>
      Response.json(
        url.includes("public=list")
          ? [{ ...change, published_at: change.modified_at }]
          : url.includes("public=changes")
          ? [change]
          : change,
      )
    ),
  );
  const original = getPostBySlug(slug)!;
  const post = await guidePost(slug);
  expect(post).toMatchObject({
    title: change.title,
    date: original.date,
    dateModified: "2026-12-22",
    coverImage: original.coverImage,
    author: original.author,
    tags: original.tags,
    content: change.markdown,
    tldr: change.description,
    faq: [{ question: "New question?", answer: "New answer." }],
  });
  const url = "https://caloriecue.app/blog/" + slug;
  const meta = await generateMetadata({ params: Promise.resolve({ slug }) });
  expect(meta).toMatchObject({
    title: change.seo_title,
    description: change.description,
    alternates: { canonical: url },
    openGraph: {
      url,
      publishedTime: original.date,
      modifiedTime: "2026-12-22",
    },
  });
  const entries = (await sitemap()).filter((p) => p.url.endsWith("/" + slug));
  expect(entries).toHaveLength(1);
  expect(entries[0]).toMatchObject({
    url,
    lastModified: new Date("2026-12-22"),
  });
  expect(await studioPost(slug)).toBeNull();
});
it("falls back to the bundled page on an outage", async () => {
  vi.stubGlobal("fetch", async () => new Response(null, { status: 503 }));
  expect(await guidePost(slug)).toMatchObject({
    ...getPostBySlug(slug),
    revised: false,
  });
});
it("renders Markdown tables and internal links without running embedded code", () => {
  const text =
    "## Compare\n\n| App | Price |\n| --- | --- |\n| [One](/blog/one) | Free |\n\n<script>oops()</script>\n\n[bad](javascript:alert)\n\n![external](https://example.test/x)";
  const html = renderToStaticMarkup(<StudioMarkdown text={text} />);
  expect(html).toContain('id="compare"');
  expect(html).toContain("<table>");
  expect(html).toContain('href="/blog/one"');
  expect(html).not.toMatch(/<script|javascript:|<img/);
});
