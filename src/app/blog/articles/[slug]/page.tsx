import StudioMarkdown from "@/components/blog/StudioMarkdown";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Footer, Navigation } from "@/components";
import { studioImage, studioPost } from "@/lib/blog/studio";
import { articleBody } from "@/lib/blog/article-body";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await studioPost(slug);
  if (!post) return {};
  const url = "https://caloriecue.app/blog/articles/" + slug;
  const cover = post.images.find((i) => i.role === "cover");
  return {
    title: post.seo_title,
    description: post.description,
    alternates: { canonical: url },
    twitter: {
      card: cover ? "summary_large_image" : "summary",
      title: post.title,
      description: post.description,
      images: cover ? [{ url: studioImage(slug, cover.index), alt: cover.alt }] : undefined,
    },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url,
      publishedTime: post.published_at,
      modifiedTime: post.modified_at ?? post.published_at,
      images: cover
        ? [{ url: studioImage(slug, cover.index), alt: cover.alt }]
        : undefined,
    },
  };
}

export default async function Article({ params }: Props) {
  const { slug } = await params;
  const post = await studioPost(slug);
  if (!post) notFound();
  const cover = post.images.find(i => i.role === "cover");
  const article = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    mainEntityOfPage: "https://caloriecue.app/blog/articles/" + slug,
    headline: post.title,
    description: post.description,
    datePublished: post.published_at,
    dateModified: post.modified_at ?? post.published_at,
    author: { "@type": "Organization", name: "CalorieCue", "@id": "https://caloriecue.app/#organization" },
    publisher: { "@id": "https://caloriecue.app/#organization" },
    image: cover ? studioImage(slug, cover.index) : undefined,
  };
  // Treat all imported writing as text. Never compile uploaded content as MDX.
  const media = (role: string) =>
    post.images.filter((i) => i.role === role).map((image) => (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        key={image.index}
        src={studioImage(slug, image.index)}
        alt={image.alt}
        className="mx-auto my-10 max-h-[48rem] w-auto max-w-full rounded-[20px]"
      />
    ));
  return (
    <main className="min-h-screen bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(article).replace(/</g, "\\u003c") }}
      />
      <Navigation />
      <article className="mx-auto max-w-3xl px-6 pb-20 pt-32">
        <Link href="/blog" className="font-bold text-primary-dark">
          ← CalorieCue Blog
        </Link>
        <h1 className="mb-5 mt-8 text-4xl font-extrabold tracking-tight sm:text-5xl">
          {post.title}
        </h1>
        <time
          className="text-sm text-muted-foreground"
          dateTime={post.published_at}
        >
          CalorieCue ·{" "}
          {new Date(post.published_at).toLocaleDateString("en-US", {
            dateStyle: "long",
            timeZone: "UTC",
          })}
        </time>
        {media("cover")}
        {post.modified_at && <time className="block text-sm" dateTime={post.modified_at}>
          Updated {post.modified_at.slice(0,10)}
        </time>}
        <div className={post.modified_at ? "mt-8 prose-custom" : "mt-8 text-lg leading-8"}>
          {post.modified_at ? <StudioMarkdown text={articleBody(post.markdown, post.title)} /> : post.markdown.split(/\r?\n/).map((s) => s.trim()).filter(Boolean)
            .map((line, i) =>
              line.startsWith("## ")
                ? (
                  <h2
                    key={i}
                    className="mb-4 mt-12 text-3xl font-bold tracking-tight"
                  >
                    {line.slice(3)}
                  </h2>
                )
                : <p key={i} className="mb-5 break-words">{line}</p>
            )}
        </div>
        {media("screenshot")}
      </article>
      <Footer />
    </main>
  );
}
