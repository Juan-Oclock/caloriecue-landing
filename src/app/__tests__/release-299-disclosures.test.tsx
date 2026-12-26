import {renderToStaticMarkup} from "react-dom/server";
import {expect, it, vi} from "vitest";
import Terms from "@/app/terms/page";
import Privacy from "@/app/privacy/page";
import Support from "@/app/support/page";
import Pricing from "@/components/PricingSection";
import { FAQ_ITEMS } from "@/lib/faq-data";

vi.mock("@/components", () => ({Navigation: () => null, Footer: () => null}));
vi.mock("@/components/FadeInCSS", () => ({default: "div"}));
vi.mock("@/components/TrackedAppStoreLink", () => ({default: "a"}));

it("preserves manual logging and explains why subscriptions may still renew", () => {
  for (const page of [<Privacy />, <Terms />, <Support />]) {
    const html = renderToStaticMarkup(page).replace(/\s+/g, " ");
    expect(html).toContain("manually");
    expect(html).toContain("does not cancel");
    expect(html).toContain("new trials and purchases");
    expect(html).toContain("Google Gemini");
  }
});

it("keeps in-app trials distinct from renewing Apple subscriptions", () => {
  for (const page of [<Terms />, <Support />]) {
    const html = renderToStaticMarkup(page).replace(/\s+/g, " ");
    expect(html).toContain("ends automatically");
    expect(html).toContain("App Store trial");
    expect(html).toContain("24 hours");
  }
});

it("does not promise an automatic trial or unrestricted AI access", () => {
  const pricing = renderToStaticMarkup(<Pricing />);
  expect(pricing).toContain("7 days of diary history");
  for (const copy of [pricing, FAQ_ITEMS.map(f => f.answer).join(" ")]) {
    expect(copy).toContain("26.2");
    expect(copy).toContain("Eligible users");
    expect(copy).not.toMatch(/every premium plan|start 7-day free trial|unlimited photo scans|Apple Health data stays on your device/i);
  }
});
