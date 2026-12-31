import { render } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import GoogleAnalytics from "@/components/GoogleAnalytics";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
vi.mock("next/script", () => ({ default: () => <script /> }));

it("keeps local traffic out of the public GA4 property", () => {
  expect(window.location.hostname).toBe("localhost");
  const { container } = render(<GoogleAnalytics />);
  expect(container.querySelector("script")).toBeNull();
});
