import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import BlogPage from "@/app/blog/page";
import GuideDirectory from "@/components/blog/GuideDirectory";
import { getAllPosts } from "@/lib/blog";

vi.mock("@/lib/blog/studio", () => ({studioPosts:async()=>[]}));

describe("Crawlable blog directory", () => {
  it("links every published guide once in the initial directory without pressing Show more", async () => {
    const doc = new DOMParser().parseFromString(renderToStaticMarkup(await BlogPage()), "text/html");
    const urls = [...doc.querySelectorAll('nav[aria-labelledby="guide-directory"] a')]
      .map((a) => a.getAttribute("href"));
    expect(urls.sort()).toEqual(getAllPosts().map((post) => `/blog/${post.slug}`).sort());
  });

  it("keeps a guide reachable when it has a new topic", () => {
    const page = renderToStaticMarkup(
      <GuideDirectory posts={[{ title: "Example", slug: "example", tags: ["new-topic"] }]} />
    );
    expect(page).toContain('href="/blog/example"');
  });
});
