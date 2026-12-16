import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
/** Scrolling by hand hands the selection back to the scroll position. */
const USER_SCROLL_EVENTS = ["wheel", "touchstart", "pointerdown", "keydown"];

/**
 * Tracks which section of a panel is selected: the one picked from the section
 * rail until the user scrolls, then the first one below the rail.
 */
export function useSectionSpy(panelRef: RefObject<HTMLElement | null>, firstId: string) {
  const [activeId, setActiveId] = useState(firstId);
  const isPinnedRef = useRef(false);

  useEffect(() => {
    const panel = panelRef.current;
    const scroller = panel?.closest<HTMLElement>(".workspace__content");
    if (!panel || !scroller) return;
    const release = () => {
      isPinnedRef.current = false;
    };
    const visible = new Set<string>();
    // The sticky rail covers the top of the scroller; a section hidden behind it is not current.
    const railHeight = panel.querySelector<HTMLElement>(".section-rail")?.offsetHeight ?? 0;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        if (isPinnedRef.current) return;
        const first = [...panel.querySelectorAll(".collapsible[id]")].find((node) =>
          visible.has(node.id),
        );
        if (first) setActiveId(first.id);
      },
      { root: scroller, rootMargin: `-${String(railHeight)}px 0px -60% 0px` },
    );
    panel.querySelectorAll(".collapsible[id]").forEach((node) => observer.observe(node));
    USER_SCROLL_EVENTS.forEach((name) =>
      scroller.addEventListener(name, release, { passive: true }),
    );
    return () => {
      observer.disconnect();
      USER_SCROLL_EVENTS.forEach((name) => scroller.removeEventListener(name, release));
    };
  }, [panelRef]);

  const selectSection = useCallback(
    (id: string) => {
      isPinnedRef.current = true;
      setActiveId(id);
      const section = panelRef.current?.querySelector<HTMLElement>(`#${id}`);
      if (!section) return;
      if (section instanceof HTMLDetailsElement) section.open = true;
      const behavior = window.matchMedia(REDUCED_MOTION).matches ? "auto" : "smooth";
      section.scrollIntoView({ behavior, block: "start" });
    },
    [panelRef],
  );

  return { activeId, selectSection };
}
