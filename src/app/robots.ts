import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/auth/", "/admin$", "/admin/", "/welcome", "/unsubscribe",
        // Keep PDF downloads, rendering assets and the IndexNow proof crawlable.
        "/api/auth/", "/api/generate-meal-plan", "/api/cheat-sheet-download",
        "/api/macro-cheat-sheet-download", "/onejuan-guides.json",
      ],
    },
    sitemap: "https://caloriecue.app/sitemap.xml",
  };
}
