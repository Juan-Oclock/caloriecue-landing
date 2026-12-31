import type { ComponentType } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import CheatSheetForm from "@/components/blog/CheatSheetForm";
import { getMDXComponents } from "@/components/blog/MDXComponents";
import { trackAppStoreClick, trackEvent, trackGenerateLead } from "@/lib/analytics";

const fetchMock = vi.fn();
const navigation = vi.hoisted(() => ({ search: "" }));
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(navigation.search) }));

vi.mock("@/lib/analytics", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/analytics")>();
  return { ...actual, trackEvent: vi.fn(), trackGenerateLead: vi.fn(), trackAppStoreClick: vi.fn() };
});

async function submit(email: string) {
  const user = userEvent.setup();
  await user.click(screen.getByRole("radio", { name: /send to my email/i }));
  await user.type(screen.getByPlaceholderText("Enter your email"), email);
  const form = screen
    .getByRole("button", { name: "Send Me the PDF" })
    .closest("form");
  if (!form) throw new Error("Cheat-sheet form not found");
  fireEvent.submit(form);
}

describe("CheatSheetForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    navigation.search = "";
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => vi.unstubAllGlobals());

  it("links to the 80 food references without requiring an email or download", () => {
    render(<CheatSheetForm contentSlug="calorie-counting-cheat-sheet" />);
    const link = screen.getByRole("link", { name: /serving weights and sources for 80 foods/i });
    expect(link).toHaveAttribute("href", "/food-reference-sources");
    expect(link).not.toHaveAttribute("download");
  });

  it("offers the PDF without an email and records the download separately from leads", () => {
    render(<CheatSheetForm contentSlug="calorie-counting-cheat-sheet" />);
    const link = screen.getByRole("link", { name: /download pdf instantly/i });
    expect(link).toHaveAttribute("href", "/downloads/caloriecue-cheat-sheet.pdf");
    fireEvent.click(link);
    expect(trackEvent).toHaveBeenCalledWith("cheat_sheet_download", {
      content_slug: "calorie-counting-cheat-sheet",
      location: "cheat_sheet_form",
    });
    expect(trackGenerateLead).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Send Me the PDF" })).not.toBeInTheDocument();
  });

  it("switches between instant download and email delivery", async () => {
    render(<CheatSheetForm contentSlug="calorie-counting-cheat-sheet" />);
    const user = userEvent.setup();
    const direct = screen.getByRole("radio", { name: /download instantly/i });
    const email = screen.getByRole("radio", { name: /send to my email/i });
    expect(direct).toBeChecked();
    expect(screen.getByRole("link", { name: /download pdf instantly/i })).toBeInTheDocument();
    expect(screen.queryByLabelText("Email address")).not.toBeInTheDocument();
    await user.click(email);
    expect(email).toBeChecked();
    expect(screen.getByLabelText("Email address")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /download pdf instantly/i })).not.toBeInTheDocument();
    await user.click(direct);
    expect(direct).toBeChecked();
    expect(screen.queryByLabelText("Email address")).not.toBeInTheDocument();
  });

  it("tracks one lead when delivery succeeds and a new contact was created", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, leadCreated: true }),
    });
    const components = getMDXComponents("calorie-counting-cheat-sheet");
    const FactoryCheatSheetForm = components.CheatSheetForm as ComponentType;
    render(<FactoryCheatSheetForm />);
    expect(screen.queryByRole("link", { name: "Try CalorieCue free on iPhone" })).not.toBeInTheDocument();

    await submit("Reader@Example.com");

    await waitFor(() =>
      expect(screen.getByText(/check your inbox/i)).toBeInTheDocument(),
    );
    expect(trackGenerateLead).toHaveBeenCalledTimes(1);
    expect(trackGenerateLead).toHaveBeenCalledWith({
      leadType: "cheat_sheet",
      location: "cheat_sheet_form",
      contentSlug: "calorie-counting-cheat-sheet",
    });
    const link = screen.getByRole("link", { name: "Try CalorieCue free on iPhone" });
    expect(new URL(link.getAttribute("href")!).searchParams.get("ct")).toBe("blog-cheat-sheet-v1");
    fireEvent.click(link);
    expect(trackAppStoreClick).toHaveBeenCalledWith({ location: "blog_cheat_sheet_success", contentSlug: "calorie-counting-cheat-sheet" });
  });

  it("keeps delivery confirmation but hides the offer inside the app", async () => {
    navigation.search = "src=app";
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ success: true }) });
    render(<CheatSheetForm contentSlug="calorie-counting-cheat-sheet" />);
    await submit("reader@example.com");
    expect(await screen.findByRole("status")).toHaveTextContent(/check your inbox/i);
    expect(screen.queryByRole("link", { name: "Try CalorieCue free on iPhone" })).not.toBeInTheDocument();
  });

  it("shows delivery success but does not track a repeat contact", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, leadCreated: false }),
    });
    render(<CheatSheetForm contentSlug="calorie-counting-cheat-sheet" />);

    await submit("reader@example.com");

    await waitFor(() =>
      expect(screen.getByText(/check your inbox/i)).toBeInTheDocument(),
    );
    expect(trackGenerateLead).not.toHaveBeenCalled();
  });

  it("does not call the API or analytics for invalid input", async () => {
    render(<CheatSheetForm contentSlug="article" />);

    await submit("not-an-email");

    expect(screen.getByText("Please enter a valid email address")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(trackGenerateLead).not.toHaveBeenCalled();
  });

  it("does not track a failed backend request", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      json: async () => ({ error: "Failed to send email. Please try again." }),
    });
    render(<CheatSheetForm contentSlug="article" />);

    await submit("reader@example.com");

    await waitFor(() =>
      expect(
        screen.getByText("Failed to send email. Please try again."),
      ).toBeInTheDocument(),
    );
    expect(trackGenerateLead).not.toHaveBeenCalled();
  });

  it.each([
    ["malformed", {}],
    ["non-success", { success: false, leadCreated: true }],
  ])(
    "does not track or show success for an HTTP-200 %s payload",
    async (_label, payload) => {
      fetchMock.mockResolvedValue({
        ok: true,
        json: async () => payload,
      });
      render(<CheatSheetForm contentSlug="calorie-counting-cheat-sheet" />);

      await submit("reader@example.com");

      await waitFor(() =>
        expect(
          screen.getByText("Something went wrong. Please try again."),
        ).toBeInTheDocument(),
      );
      expect(screen.queryByText(/check your inbox/i)).not.toBeInTheDocument();
      expect(trackGenerateLead).not.toHaveBeenCalled();
    },
  );
});
