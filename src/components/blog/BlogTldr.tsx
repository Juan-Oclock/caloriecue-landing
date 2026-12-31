"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { AppleLogo } from "@/components/AppStoreButton";
import TrackedAppStoreLink from "@/components/TrackedAppStoreLink";
import { blogCampaignUrl } from "@/lib/blog/app-store-campaigns";

type BlogTldrProps = {
  body?: string;
  utmContent: string;
  /** Full-article reading time, available on the summary reading-time label. */
  readingTime?: number;
};

const CTA_CLASS =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-[9px] bg-[#F4DFCF] px-4 py-3 text-[13px] font-semibold text-[#38281F] transition-colors hover:bg-[#FBEBDD] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F4DFCF] motion-reduce:transition-none";

function CtaBody({ utmContent }: { utmContent: string }) {
  return (
    <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-[#55483F] pt-5 sm:flex-row sm:items-center">
      <p className="text-[13px] leading-normal text-[#C6B9B0]">
        Keep a food diary and track your macros on iPhone.
      </p>
      <TrackedAppStoreLink
        href={blogCampaignUrl(utmContent, "tldr_cta")}
        target="_blank"
        rel="noopener noreferrer"
        location="blog_tldr"
        contentSlug={utmContent}
        className={CTA_CLASS}
      >
        <AppleLogo className="h-4 w-4 shrink-0" />
        Download CalorieCue — Free
      </TrackedAppStoreLink>
    </div>
  );
}

function TldrCta({ utmContent }: { utmContent: string }) {
  const searchParams = useSearchParams();
  const isInApp = searchParams.get("src") === "app";

  if (isInApp) return null;

  return <CtaBody utmContent={utmContent} />;
}

export default function BlogTldr({ body, utmContent, readingTime }: BlogTldrProps) {
  if (!body) return null;

  return (
    <aside
      aria-label="TL;DR summary"
      className="mb-8 overflow-hidden rounded-[20px] bg-[#29231F] p-[22px] text-[#FFF9F3] shadow-[0_12px_28px_#29231f10] sm:p-[30px]"
    >
      <div>
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
          <h2 className="text-[21px] font-bold tracking-[-0.03em] sm:text-[22px]">The short version</h2>
          <span className="text-xs text-[#C6B9B0]" title={readingTime ? `${readingTime}-minute full guide` : undefined}>30-second read</span>
        </div>
        <p className="max-w-prose break-words text-[17px] font-normal leading-[1.65] text-[#F3EAE2] sm:text-lg">
          {body}
        </p>
      </div>
      <Suspense fallback={<CtaBody utmContent={utmContent} />}>
        <TldrCta utmContent={utmContent} />
      </Suspense>
    </aside>
  );
}
