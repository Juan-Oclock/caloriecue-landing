import { TDEE_FAQ } from "./faq";
import type { Metadata } from "next";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import Link from "next/link";
import BlogPostCardEditorial from "@/components/blog/BlogPostCardEditorial";
import AppStoreButton from "@/components/AppStoreButton";
import { getAllPosts } from "@/lib/blog";
import TDEECalculatorClient from "./TDEECalculatorClient";

export const metadata: Metadata = {
  title: "Free TDEE Calculator for Daily Calories & Macros",
  description:
    "Calculate your Total Daily Energy Expenditure (TDEE) with our free calculator. Get your BMR, macros, and personalized calorie targets for weight loss or muscle gain.",
  keywords: [
    "TDEE calculator",
    "total daily energy expenditure calculator",
    "calorie calculator",
    "BMR calculator",
    "daily calorie needs",
    "how many calories do I need",
    "maintenance calories calculator",
    "macros for weight loss",
  ],
  alternates: {
    canonical: "https://caloriecue.app/tdee-calculator",
  },
  openGraph: {
    title: "Free TDEE Calculator for Daily Calories & Macros",
    description:
      "Calculate your Total Daily Energy Expenditure (TDEE) with our free calculator. Get your BMR, macros, and personalized calorie targets.",
    url: "https://caloriecue.app/tdee-calculator",
    siteName: "CalorieCue",
    type: "website",
    images: [
      {
        url: "https://caloriecue.app/blog/tdee-calculator-og.webp",
        width: 1200,
        height: 630,
        alt: "Free TDEE Calculator for Daily Calories & Macros",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free TDEE Calculator | CalorieCue",
    description:
      "Calculate your TDEE, BMR, macros, and personalized calorie targets for weight loss or muscle gain.",
    images: [
      {
        url: "https://caloriecue.app/blog/tdee-calculator-og.webp",
        width: 1200,
        height: 630,
        alt: "Free TDEE Calculator for Daily Calories & Macros",
      },
    ],
  },
};

const webAppJsonLd = {
  "@type": "WebApplication",
  name: "CalorieCue TDEE Calculator",
  applicationCategory: "HealthApplication",
  operatingSystem: "Any",
  description:
    "Free online TDEE calculator that estimates your total daily energy expenditure, BMR, macronutrient breakdown, and personalized calorie goals.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  url: "https://caloriecue.app/tdee-calculator",
};

const faqJsonLd = {
  "@type": "FAQPage",
  mainEntity: TDEE_FAQ.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
};

const breadcrumbJsonLd = {
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: "https://caloriecue.app",
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "TDEE Calculator",
      item: "https://caloriecue.app/tdee-calculator",
    },
  ],
};

const howToJsonLd = {
  "@type": "HowTo",
  name: "How to Calculate Your TDEE",
  description:
    "Use our free TDEE calculator to find your total daily energy expenditure in three simple steps.",
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Enter your details",
      text: "Input your age, gender, weight, and height into the calculator.",
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "Select your activity level",
      text: "Choose the activity level that best matches your weekly exercise and daily movement habits.",
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "Get your results",
      text: "View your TDEE, BMR, BMI, macro breakdown, and personalized calorie goals.",
    },
  ],
};

const RELATED_SLUGS = [
  "how-to-calculate-calorie-deficit",
  "does-calorie-counting-work",
  "ai-calorie-tracking-guide",
];

export default function TDEECalculatorPage() {
  const allPosts = getAllPosts();
  const relatedPosts = RELATED_SLUGS
    .map((slug) => allPosts.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => p !== undefined);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [webAppJsonLd, breadcrumbJsonLd, howToJsonLd],
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            ...faqJsonLd,
          }),
        }}
      />
      <Navigation />
      <main className="bg-background">
        <TDEECalculatorClient />

        {/* Related guides */}
        {relatedPosts.length > 0 && (
          <section className="border-t border-border bg-surface">
            <div className="mx-auto flex max-w-6xl flex-col gap-9 px-5 py-20 md:px-8 md:py-28">
              <div className="flex flex-wrap items-end justify-between gap-6">
                <h2 className="text-display text-foreground">Understanding your calorie target</h2>
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-primary-dark transition-colors hover:text-primary-700"
                >
                  All guides
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
              <p className="max-w-2xl text-muted-foreground">
                Wondering why your estimate changes? Read about{" "}
                <Link href="/blog/how-to-speed-up-metabolism" className="font-semibold text-primary-dark underline underline-offset-4">
                  what affects your metabolic rate
                </Link>{" "}
                and see{" "}
                <Link href="/blog/tdee-calculator-guide" className="font-semibold text-primary-dark underline underline-offset-4">
                  how to interpret your TDEE
                </Link>.
              </p>
              <div className="grid gap-4 md:grid-cols-3">
                {relatedPosts.map((post, i) => (
                  <BlogPostCardEditorial key={post.slug} post={post} delay={i * 0.06} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* CTA */}
        <section className="px-5 py-16 md:px-8 md:py-20">
          <div className="relative mx-auto flex max-w-6xl flex-col items-start gap-6 overflow-hidden rounded-[28px] bg-primary-dark p-7 text-white sm:p-10 md:p-16">
            <div
              className="absolute -right-20 -top-20 h-[360px] w-[360px] rounded-full border-[60px] border-white/10"
              aria-hidden="true"
            />
            <h2 className="relative max-w-[640px] text-balance text-[clamp(2rem,4.2vw,3.5rem)] font-extrabold leading-[1.02] tracking-[-0.03em]">
              You&apos;ve got the number. Now hit it.
            </h2>
            <p className="relative max-w-[480px] text-[17px] text-white/90">
              Log meals manually for free on iPhone. Eligible users can also estimate calories from a photo.
            </p>
            <AppStoreButton variant="solid" location="calculator" className="relative whitespace-nowrap" />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
