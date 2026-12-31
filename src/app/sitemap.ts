import { publishedPosts } from "@/lib/blog/revisions";
import { MetadataRoute } from "next";
import { site, staticPages } from "@/lib/seo-pages";

export const revalidate = 60;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await publishedPosts();
  let blogUpdated = new Date(staticPages["/blog"]);
  const blogEntries: MetadataRoute.Sitemap = posts.map((post) => {
    // Never let a bad date from the publishing service break XML serialization.
    const lastModified = [post.dateModified, post.date]
      .map(value => new Date(value ?? ""))
      .find(date => Number.isFinite(date.getTime()));
    if (lastModified && lastModified > blogUpdated) blogUpdated = lastModified;
    return { url: `${site}/blog/${post.slug}`, lastModified };
  });

  return [
    ...Object.entries(staticPages).map(([path, date]) => ({
      url: path === "/" ? site : site + path,
      lastModified: path === "/blog" ? blogUpdated : new Date(date),
    })),
    ...blogEntries,
  ];
}
