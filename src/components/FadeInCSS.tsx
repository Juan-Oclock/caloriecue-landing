"use client";

import {
  useRef,
  useEffect,
  useState,
  ReactNode,
  ElementType,
  Ref,
  type TransitionEvent as ReactTransitionEvent,
} from "react";

interface FadeInCSSProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  viewportMargin?: string;
  /** Element to render. Defaults to "div"; pass e.g. "li" to keep valid
   *  list semantics when fading list items. */
  as?: ElementType;
}

export default function FadeInCSS({
  children,
  delay = 0,
  y = 20,
  className = "",
  viewportMargin = "0px",
  as: Tag = "div",
}: FadeInCSSProps) {
  const ref = useRef<HTMLElement>(null);
  // Server HTML stays readable without JS. Only animate elements observed
  // below the fold, so hydration doesn't hide already visible content.
  const [phase, setPhase] = useState<"static" | "waiting" | "entering">("static");

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.IntersectionObserver ||
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setPhase(current => current === "waiting" ? "entering" : "static");
          observer.disconnect();
        } else if (entry.boundingClientRect.top >= window.innerHeight) {
          setPhase("waiting");
        }
      },
      { rootMargin: viewportMargin }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [viewportMargin]);

  return (
    <Tag
      ref={ref as Ref<HTMLElement>}
      className={className}
      style={
        phase === "static"
          ? undefined
          : {
              opacity: phase === "entering" ? 1 : 0,
              transform: phase === "entering" ? "translateY(0)" : `translateY(${y}px)`,
              transition: phase === "entering" ? `opacity 0.5s ease-out ${delay}s, transform 0.5s ease-out ${delay}s` : "none",
            }
      }
      onTransitionEnd={(e: ReactTransitionEvent) => {
        if (e.target === e.currentTarget) setPhase("static");
      }}
    >
      {children}
    </Tag>
  );
}
