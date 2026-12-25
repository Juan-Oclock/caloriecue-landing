import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import Privacy from "@/app/privacy/page";
vi.mock("@/components", () => ({ Navigation: () => null, Footer: () => null }));

it("explains eligibility, processing and account controls for 2.9.9", () => {
  const policy = renderToStaticMarkup(<Privacy />);
  for (const text of ["Google Gemini", "Apple servers", "Live scans require sign-in", "Cloudflare",
    "Apple App Attest", "age range", "App Store region", "18 and older", "unsubscribe",
    "general location", "55-day", "IP addresses", "Delete Account", "Export Data", "anyone with the link",
    "30 days", "privacy@caloriecue.app", "support@caloriecue.app"]) {
    expect(policy).toContain(text);
  }
});
