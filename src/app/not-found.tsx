import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page Not Found",
  openGraph: null,
  twitter: null,
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 bg-background">
      <div className="text-center max-w-md">
        <h1 className="text-6xl font-bold text-foreground mb-4">404</h1>
        <p className="text-lg text-muted-foreground mb-8">
          We couldn&apos;t find that page. Search the guides by food, topic or app.
        </p>
        <Link href="/blog" className="mb-6 block font-semibold text-primary-dark underline underline-offset-4">
          Browse nutrition guides
        </Link>
        <Link
          href="/"
          className="btn-primary inline-flex items-center gap-2 text-sm py-3 px-6"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Home
        </Link>
      </div>
    </main>
  );
}
