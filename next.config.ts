import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Normalize trailing slashes - prevents duplicate URL issues for SEO
  trailingSlash: false,

  // Email functions read the same PDFs produced once before next build.
  outputFileTracingIncludes: {
    '/diary-share.html': ['./src/app/diary-share.html/viewer.html'],
    '/api/cheat-sheet-download': ['./public/downloads/caloriecue-cheat-sheet.pdf'],
    '/api/macro-cheat-sheet-download': ['./public/downloads/caloriecue-macro-tracking-cheat-sheet.pdf'],
  },

  // Serve optimized image formats
  images: {
    formats: ['image/avif', 'image/webp'],
  },

  async redirects() {
    return [
      // Search Console traced these exact truncated URLs to Facebook shares.
      // Avoid prefix rules that would also catch current or future guides.
      {
        source: '/blog/why',
        destination: '/blog/why-your-weight-fluctuates-daily',
        statusCode: 301,
      },
      {
        source: '/blog/protein-per-',
        destination: '/blog/protein-per-calorie',
        statusCode: 301,
      },
      {
        source: '/blog/calories-per-',
        destination: '/blog/calories-per-gram',
        statusCode: 301,
      },
      {
        source: '/blog/what-to-eat-to-',
        destination: '/blog/what-to-eat-to-lose-weight',
        statusCode: 301,
      },
      {
        // Existing ebook links should open readable sources, not a raw CSV.
        source: '/downloads/caloriecue-food-reference-sources.csv',
        missing: [{ type: 'query', key: 'download', value: '1' }],
        destination: '/food-reference-sources',
        permanent: false,
      },
      {
        source: '/blog/why-am-i-not-losing-weight',
        destination: '/blog/why-calorie-deficit-isnt-working',
        statusCode: 301,
      },
    ];
  },

  async headers() {
    // CSP is set dynamically in middleware.ts (nonce-based).
    // Only static security headers go here.
    const securityHeaders = [
      {
        key: 'X-Content-Type-Options',
        value: 'nosniff',
      },
      {
        key: 'Referrer-Policy',
        value: 'strict-origin-when-cross-origin',
      },
      {
        key: 'X-Frame-Options',
        value: 'DENY',
      },
      {
        key: 'X-XSS-Protection',
        value: '1; mode=block',
      },
      {
        key: 'Strict-Transport-Security',
        value: 'max-age=63072000; includeSubDomains; preload',
      },
      {
        key: 'Cross-Origin-Opener-Policy',
        value: 'same-origin',
      },
    ];

    return [
      {
        // Bing reported this embedded SVG as a standalone HTML document.
        // Keep the illustration fetchable in the article. Bing Live URL
        // ignored a user-agent-prefixed noindex for this image.
        source: '/blog/calories-per-100-calories.svg',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
      },
      {
        // Search engines must be able to fetch the IndexNow proof.
        source: '/2054a941e3ac9229ddf5e13ddd22b5e1.txt',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
      },
      {
        source: '/downloads/caloriecue-food-reference-sources.csv',
        has: [{ type: 'query', key: 'download', value: '1' }],
        headers: [
          // The searchable version of these rows lives at /food-reference-sources.
          { key: 'X-Robots-Tag', value: 'noindex' },
          { key: 'Content-Type', value: 'text/csv; charset=utf-8' },
          {
            key: 'Content-Disposition',
            value: 'attachment; filename="caloriecue-food-reference-sources.csv"',
          },
        ],
      },
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
