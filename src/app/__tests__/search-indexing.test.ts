import { describe, expect, it, vi } from "vitest";
import config from "../../../next.config";
import { getAllPosts, getPostBySlug } from "@/lib/blog";
import { articleBody, visibleFaqs } from "@/lib/blog/article-body";
import { guideSearchDescription, guideSearchTitle } from "@/lib/blog/search-metadata";
import sitemap from "@/app/sitemap";

vi.mock("@/lib/blog/revisions", () => ({
  publishedPosts: async () => getAllPosts(),
}));

describe("Search Console regressions", () => {
  it("keeps each search title distinct and below Bing's limit including the brand", () => {
    const titles = new Set<string>();
    for (const guide of getAllPosts()) {
      const title = guideSearchTitle(guide) + " | CalorieCue";
      expect(Array.from(title).length, guide.slug).toBeLessThan(70);
      expect(titles.has(title), guide.slug).toBe(false);
      titles.add(title);
    }
  });

  it("uses complete search descriptions in Bing's 25–160 character range", () => {
    const descriptions = new Set<string>();
    for (const guide of getAllPosts()) {
      const text = guideSearchDescription(guide);
      expect(Array.from(text).length, guide.slug).toBeGreaterThanOrEqual(25);
      expect(Array.from(text).length, guide.slug).toBeLessThanOrEqual(160);
      expect(descriptions.has(text), guide.slug).toBe(false);
      descriptions.add(text);
      expect(guideSearchDescription({ ...guide, revised: true })).toBe(guide.description);
    }
  });

  it("preserves editorial updates and gives the drinks guide one page heading", () => {
    const guide = getPostBySlug("what-to-drink-to-lose-weight")!;
    const current = guideSearchTitle(guide);
    expect(current).toContain("What to Drink to Lose Weight");
    expect(articleBody(guide.content, guide.title)).not.toMatch(/^#\s/m);
    expect(guideSearchTitle({ ...guide, metaTitle: "Choosing Drinks" })).toBe("Choosing Drinks");
    expect(guideSearchTitle({ ...guide, revised: true, metaTitle: guide.title })).toBe(guide.title);
  });

  it("redirects only the four truncated paths directly to published guides", async () => {
    const redirects = await config.redirects!();
    const urls = (await sitemap()).map(entry => entry.url);
    expect(urls).toContain("https://caloriecue.app/food-reference-sources");
    expect(new Set(urls).size).toBe(urls.length);
    for (const [fragment, slug] of [
      ["why", "why-your-weight-fluctuates-daily"],
      ["what-to-eat-to-", "what-to-eat-to-lose-weight"],
      ["calories-per-", "calories-per-gram"],
      ["protein-per-", "protein-per-calorie"],
    ]) {
      const source = "/blog/" + fragment;
      const destination = "/blog/" + slug;
      expect(redirects.filter(rule => rule.source === source)).toEqual([
        { source, destination, statusCode: 301 },
      ]);
      expect(redirects.some(rule => rule.source === destination)).toBe(false);
      expect(urls).not.toContain("https://caloriecue.app" + source);
      expect(urls).toContain("https://caloriecue.app" + destination);
    }
  });

  it("leaves the guide page template as the only source of article titles", () => {
    for (const { slug, title } of getAllPosts()) {
      const body = articleBody(getPostBySlug(slug)!.content, title);
      expect(body, slug).not.toMatch(/^#\s/m);
    }
    expect(articleBody("# Other heading\nBody", "Title")).toBe("## Other heading\nBody");
    expect(articleBody("# Title\nBody", "Title (updated)")).toBe("Body");
  });

  it("omits FAQ markup for answers missing from the article", () => {
    const item = { question: "How?", answer: "See the guide." };
    expect(visibleFaqs("### How?\n\nSee [the guide](/blog).", [item])).toEqual([item]);
    expect(visibleFaqs("### How?\n\nA different answer.", [item])).toEqual([]);
  });
});
