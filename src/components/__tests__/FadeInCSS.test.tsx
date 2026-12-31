import { act, render } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import FadeInCSS from "@/components/FadeInCSS";

afterEach(() => vi.unstubAllGlobals());

it("renders readable HTML before hydration and without JavaScript", () => {
  const html = renderToStaticMarkup(<FadeInCSS as="li">Guide</FadeInCSS>);
  expect(html).toContain("Guide</li>");
  expect(html).not.toContain("opacity");
});

it("animates only after observing an element below the viewport", () => {
  let notify!: (entries: Partial<IntersectionObserverEntry>[]) => void;
  const disconnect = vi.fn();
  vi.stubGlobal("IntersectionObserver", class {
    constructor(callback: typeof notify) { notify = callback; }
    observe() {}
    disconnect = disconnect;
  });
  const { container } = render(<FadeInCSS>Guide</FadeInCSS>);
  const element = container.firstElementChild as HTMLElement;
  expect(element.style.opacity).toBe("");
  act(() => notify([{ isIntersecting: false, boundingClientRect: new DOMRect(0, 2000) }]));
  expect(element.style.opacity).toBe("0");
  act(() => notify([{ isIntersecting: true }]));
  expect(element.style.opacity).toBe("1");
  expect(disconnect).toHaveBeenCalled();
});
