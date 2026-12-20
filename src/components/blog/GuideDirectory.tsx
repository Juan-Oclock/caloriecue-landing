import type { BlogPostMeta } from "@/lib/blog/types";

// Give each guide one home in the directory, even if several filters match it.
const topics = [
  { label: "Apps and photo logging", tags: ["app-comparison", "ai", "food-logging"] },
  { label: "Meal plans and grocery lists", tags: ["grocery-list", "meal-plan", "meal-prep"] },
  { label: "Protein and macros", tags: ["protein", "macro-tracking", "macro-counting"] },
  { label: "Calorie counting and portions", tags: ["calorie-tracking", "calorie-counting", "portions"] },
  { label: "Weight and eating habits", tags: ["weight-loss", "healthy-eating", "weight-maintenance"] },
  { label: "More nutrition guides", tags: [] },
];

type Guide = Pick<BlogPostMeta, "slug" | "title" | "tags">;

export default function GuideDirectory({ posts }: { posts: Guide[] }) {
  const groups = topics.map(({ label }) => ({ label, posts: [] as Guide[] }));
  const byTag = new Map(groups.flatMap((group, i) =>
    topics[i].tags.map((tag) => [tag, group] as const)
  ));
  for (const post of posts) {
    // A specific format such as a grocery list takes priority over broad subject tags.
    const topic = post.tags.find((tag) => ["app-comparison", "grocery-list", "meal-plan"].includes(tag))
      ?? post.tags.find((tag) => byTag.has(tag));
    const group = byTag.get(topic ?? "") ?? groups[groups.length - 1];
    group.posts.push(post);
  }

  return (
    <nav aria-labelledby="guide-directory" className="mt-6 border-t border-border pt-8">
      <h2 id="guide-directory" className="mb-4 scroll-mt-40 text-2xl font-extrabold tracking-tight">
        Browse all {posts.length} guides by topic
      </h2>
      {groups.map(({ label, posts: guides }) => guides.length > 0 && (
        <details key={label} className="border-b border-border">
          <summary className="cursor-pointer py-4 font-semibold marker:text-primary-dark hover:text-primary-dark">
            {label}
            <span className="ml-2 text-sm font-normal text-muted-foreground">({guides.length})</span>
          </summary>
          <ul className="gap-x-10 pb-4 md:columns-2">
            {guides.sort((a, b) => a.title.localeCompare(b.title, "en")).map((guide) => (
              <li className="break-inside-avoid" key={guide.slug}>
                <a
                  className="block py-2.5 text-[15px] leading-snug text-foreground underline decoration-border-strong underline-offset-4 hover:text-primary-dark hover:decoration-current"
                  href={`/blog/${guide.slug}`}
                >
                  {guide.title}
                </a>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </nav>
  );
}
