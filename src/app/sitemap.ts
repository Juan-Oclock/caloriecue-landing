import { publishedPosts } from "@/lib/blog/revisions";
import { MetadataRoute } from "next";

const SITE_URL = "https://caloriecue.app";
const STATIC_LAST_MODIFIED = {
  home: new Date("2026-12-31"),
  tdeeCalculator: new Date("2026-12-31"),
  blog: new Date("2026-12-31"),
  sources: new Date("2026-11-03"),
  support: new Date("2026-12-26"),
  privacy: new Date("2026-12-26"),
  terms: new Date("2026-12-26"),
};

export const revalidate = 60;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await publishedPosts();
  let blogUpdated = STATIC_LAST_MODIFIED.blog;
  const blogEntries: MetadataRoute.Sitemap = posts.map((post) => {
    // Never let a bad date from the publishing service break XML serialization.
    const lastModified = [post.dateModified, post.date]
      .map(value => new Date(value ?? ""))
      .find(date => Number.isFinite(date.getTime()));
    if (lastModified && lastModified > blogUpdated) blogUpdated = lastModified;
    return { url: `${SITE_URL}/blog/${post.slug}`, lastModified };
  });

  return [
    { url: SITE_URL, lastModified: STATIC_LAST_MODIFIED.home },
    { url: `${SITE_URL}/tdee-calculator`, lastModified: STATIC_LAST_MODIFIED.tdeeCalculator },
    { url: `${SITE_URL}/blog`, lastModified: blogUpdated },
    ...blogEntries,
    { url: `${SITE_URL}/food-reference-sources`, lastModified: STATIC_LAST_MODIFIED.sources },
    { url: `${SITE_URL}/support`, lastModified: STATIC_LAST_MODIFIED.support },
    { url: `${SITE_URL}/privacy`, lastModified: STATIC_LAST_MODIFIED.privacy },
    { url: `${SITE_URL}/terms`, lastModified: STATIC_LAST_MODIFIED.terms },
  ];
}
