import { publishedPosts } from "@/lib/blog/revisions";
import type { Metadata } from "next";
import { Navigation, Footer } from "@/components";
import { BlogListingClient } from "@/components/blog";
import GuideDirectory from "@/components/blog/GuideDirectory";


/**
 * Pinned to the featured card on the unfiltered first page. The macro
 * cheat sheet is the lead magnet, so it gets the spot; if it's ever
 * unpublished we fall back to the newest post.
 */
const FEATURED_SLUG = "macro-tracking-cheat-sheet";
const FEATURED_KICKER = "Free PDF";

const title = "Calorie Counting Guides, Protein Charts & Meal Plans";
const description =
  "Look up calories and protein by serving, compare tracking apps and plan meals with grocery lists, portion calculators and printable cheat sheets.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "calorie tracking blog",
    "nutrition tips",
    "healthy eating guides",
    "AI calorie counting",
    "weight loss tips",
    "meal tracking advice",
    "food logging",
    "diet and nutrition",
  ],
  alternates: {
    canonical: "https://caloriecue.app/blog",
  },
  openGraph: {
    title: `${title} | CalorieCue`,
    description,
    url: "https://caloriecue.app/blog",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | CalorieCue`,
    description,
  },
};

export const revalidate = 60;

export default async function BlogPage() {
  const allPosts = (await publishedPosts()).sort((a,b)=>b.date.localeCompare(a.date));
  const pinned = allPosts.find((post) => post.slug === FEATURED_SLUG);
  const featuredPost = pinned ?? allPosts[0] ?? null;

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: title,
    description,
    url: "https://caloriecue.app/blog",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: allPosts.map((post, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `https://caloriecue.app/blog/${post.slug}`,
        name: post.title,
        image: post.coverImage
          ? `https://caloriecue.app${post.coverImage}`
          : undefined,
      })),
    },
  };

  return (
    <main className="min-h-screen bg-background">
      <Navigation />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd).replace(/</g, "\\u003c") }}
      />
      <BlogListingClient
        posts={allPosts}
        featuredPost={featuredPost}
        featuredKicker={pinned ? FEATURED_KICKER : undefined}
      >
        <GuideDirectory posts={allPosts} />
        <p className="mt-6 text-sm text-muted-foreground">
          Check the{" "}
          <a className="font-semibold text-primary-dark underline underline-offset-4" href="/food-reference-sources">
            serving weights and calorie sources for 80 foods
          </a>{" "}
          in our printable guide.
        </p>
      </BlogListingClient>
      <Footer />
    </main>
  );
}
