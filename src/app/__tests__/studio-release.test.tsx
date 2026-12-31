import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import BlogPage from "@/app/blog/page";
import sitemap from "@/app/sitemap";
import Article from "@/app/blog/articles/[slug]/page";
import { studioPost } from "@/lib/blog/studio";

afterEach(() => vi.unstubAllGlobals());
describe("Content Studio", () => {
  it("lists an external article without evaluating its contents as code", async () => {
    const post = {
      slug: "fictional-guide",
      title: "Guide </script><script>danger()</script>",
      description: "Example",
      published_at: "2026-12-01T00:00:00Z",
      markdown: "## Start\n\n<script>danger()</script>",
      seo_title: "Guide",
      images: [{ index: 0, role: "cover", alt: "A cover" }],
    };
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) =>
        Response.json(url.includes("public=list") ? [post] : post)
      ),
    );
    const index = renderToStaticMarkup(await BlogPage());
    expect(index).toContain('href="/blog/articles/fictional-guide"');
    expect(index).not.toContain("<script>danger()");
    expect(
      (await sitemap()).some((entry) =>
        entry.url.endsWith("/blog/articles/fictional-guide")
      ),
    ).toBe(true);
    const page = renderToStaticMarkup(
      await Article({ params: Promise.resolve({ slug: post.slug }) }),
    );
    expect(page).toContain("A cover");
    expect(page).toContain("&lt;script&gt;danger()");
    expect(page).not.toContain("<script>danger()");
    const doc = new DOMParser().parseFromString(page, "text/html");
    const schema = JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent!);
    expect(schema).toMatchObject({
      "@type": "BlogPosting",
      headline: post.title,
      mainEntityOfPage: "https://caloriecue.app/blog/articles/fictional-guide",
    });
  });
  it("rejects an invalid article path without a request", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    expect(await studioPost("../no")).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
