import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import ProteinChart, { ProteinChartDownloads } from "../ProteinChart";
import { ranked, serving } from "@/lib/protein-chart/data";
import { trackEvent } from "@/lib/analytics";

vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));

describe("Protein chart", () => {
  it("renders every reference before hydration and rounds only after scaling", () => {
    expect(new Set(ranked.map((f) => f.fdcId)).size).toBe(50);
    expect(renderToStaticMarkup(<ProteinChart />).match(/aria-pressed=/g)).toHaveLength(50);
    expect(ranked[0].name).toBe("Parmesan");
    expect(serving(ranked[0], 100).protein).toBe("35.8");
    expect(serving(ranked.find((f) => f.fdcId === 170894)!, 175).protein).toBe("17.8");
  });

  it("transfers a filtered row to the calculator and retains the entered weight", () => {
    render(<ProteinChart />);
    const output = screen.getByRole("status");
    const input = screen.getByLabelText("Portion (g)");
    expect(output).toHaveTextContent("37.2 g");
    fireEvent.change(input, { target: { value: "150" } });
    fireEvent.change(screen.getByLabelText("Search foods"), { target: { value: "tofu firm" } });
    fireEvent.click(screen.getByRole("button", { name: /Firm tofu/ }));
    expect(input).toHaveFocus();
    expect(output).toHaveTextContent("25.9 g");
    expect(output).toHaveTextContent("216");
    expect(output).toHaveTextContent("13.1 g");
    expect(screen.getByText(/USDA record/)).toHaveAttribute(
      "href",
      "https://fdc.nal.usda.gov/food-details/172475/nutrients",
    );
    fireEvent.change(screen.getByLabelText(/^Food group/), { target: { value: "Seafood" } });
    expect(screen.getByText(/No matching/)).toBeVisible();
    fireEvent.click(screen.getByText("Clear filters"));
    fireEvent.click(screen.getByRole("button", { name: "Protein" }));
    expect(within(screen.getAllByRole("row")[1]).getByText("Broccoli")).toBeVisible();
  });

  it("handles decimals, resets and invalid weights without showing stale totals", () => {
    render(<ProteinChart />);
    const input = screen.getByLabelText("Portion (g)");
    const output = screen.getByRole("status");
    fireEvent.change(input, { target: { value: "62.5" } });
    expect(output).toHaveTextContent("19.4 g");
    for (const value of ["", "0", "-50", "10001"]) {
      fireEvent.change(input, { target: { value } });
      expect(output).toHaveTextContent("Enter a weight");
      expect(output).not.toHaveTextContent("19.4 g");
    }
    fireEvent.click(screen.getByText("Use 100 g"));
    expect(output).toHaveTextContent("31.0 g");
  });

  it("offers both paper sizes as direct downloads and records the chosen file", () => {
    render(<ProteinChartDownloads />);
    for (const size of ["A4", "US Letter"]) {
      const link = screen.getByText(`Download ${size} PDF`);
      const file = `caloriecue-protein-per-100g-${size === "A4" ? "a4" : "letter"}.pdf`;
      expect(link).toHaveAttribute("href", "/downloads/" + file);
      expect(link).toHaveAttribute("download", file);
      link.addEventListener("click", (event) => event.preventDefault());
      fireEvent.click(link);
      expect(trackEvent).toHaveBeenCalledWith("protein_chart_download", {
        content_slug: "protein-chart-per-100g",
        file_name: file,
      });
    }
  });
});
