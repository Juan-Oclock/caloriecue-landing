import { describe, expect, it, vi } from "vitest";
import sitemap from "@/app/sitemap";
import { generateMetadata } from "@/app/blog/[slug]/page";

const slug = "high-calorie-low-protein-foods";
const canonical = `https://caloriecue.app/blog/${slug}`;

vi.mock("@/lib/blog/studio", () => ({studioPosts:async()=>[]}));

describe("high-calorie low-protein article SEO", () => {
  it("uses the single clean self-canonical URL", async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug }),
    });

    expect(metadata.alternates?.canonical).toBe(canonical);
    expect(metadata.title).toBe("High-Calorie, Low-Protein Foods: 30 Ranked + Swap Tool");
    expect(metadata.openGraph?.url).toBe(canonical);
    expect(metadata.robots).toBeUndefined();
  });

  it("includes the article in the sitemap exactly once", async () => {
    const matches = (await sitemap()).filter((entry) => entry.url === canonical);

    expect(matches).toHaveLength(1);
    expect(new Date(matches[0].lastModified!).toISOString()).toBe("2026-07-22T00:00:00.000Z");
  });
});
