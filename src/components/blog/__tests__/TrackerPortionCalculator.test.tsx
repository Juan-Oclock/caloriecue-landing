import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import TrackerPortionCalculator from "@/components/blog/TrackerPortionCalculator";

function enter(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

describe("TrackerPortionCalculator", () => {
  it("scales both nutrients, accepts zero and can restore the example", () => {
    render(<TrackerPortionCalculator />);
    const result = screen.getByRole("status");
    expect(result).toHaveTextContent("270 calories · 6 g protein");
    enter("Amount you ate", "40");
    expect(result).toHaveTextContent("180 calories · 4 g protein");
    enter("Protein per serving (g)", "0");
    expect(result).toHaveTextContent("180 calories · 0 g protein");
    fireEvent.click(screen.getByRole("button", { name: "Reset example" }));
    expect(result).toHaveTextContent("270 calories · 6 g protein");
  });

  it("checks missing, negative and zero serving values before showing totals", () => {
    render(<TrackerPortionCalculator />);
    for (const value of ["", "-1", "0"]) {
      enter("Label serving", value);
      expect(screen.getByRole("status")).toHaveTextContent("Use a serving above zero");
    }
    enter("Label serving", "1200");
    enter("Calories per serving", "1800");
    enter("Protein per serving (g)", "96");
    enter("Amount you ate", "300");
    expect(screen.getByRole("status")).toHaveTextContent("450 calories · 24 g protein");
    enter("Amount you ate", "");
    expect(screen.getByRole("status")).toHaveTextContent("Fill in all four numbers");
  });
});
