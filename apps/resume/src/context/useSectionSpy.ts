import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
/** Scrolling by hand hands the selection back to the scroll position. */
const USER_SCROLL_EVENTS = ["wheel", "touchstart", "pointerdown", "keydown"];
/** How far below the rail a section may start and still count as the current one. */
const SLACK_PX = 48;

/**
 * Tracks which section of a panel is selected: the one picked from the section
 * rail until the user scrolls, then the last one that reached the rail.
 */
export function useSectionSpy(
  panelRef: RefObject<HTMLElement | null>,
  firstId: string,
  isCompact: boolean,
) {
  const [activeId, setActiveId] = useState(firstId);
  const isPinnedRef = useRef(false);

  useEffect(() => {
    const panel = panelRef.current;
    const scroller = panel?.closest<HTMLElement>(".workspace__content");
    // Compact screens show one section, so only the rail can change it.
    if (!panel || !scroller || isCompact) return;
    const release = () => {
      isPinnedRef.current = false;
    };
    const update = () => {
      if (isPinnedRef.current) return;
      const rail = panel.querySelector(".section-rail");
      const line = (rail?.getBoundingClientRect().bottom ?? 0) + SLACK_PX;
      const sections = [...panel.querySelectorAll(".collapsible[id]")];
      const isAtEnd = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1;
      const current = isAtEnd
        ? sections.at(-1)
        : (sections.filter((node) => node.getBoundingClientRect().top <= line).at(-1) ??
          sections[0]);
      if (current) setActiveId(current.id);
    };
    scroller.addEventListener("scroll", update, { passive: true });
    USER_SCROLL_EVENTS.forEach((name) =>
      scroller.addEventListener(name, release, { passive: true }),
    );
    return () => {
      scroller.removeEventListener("scroll", update);
      USER_SCROLL_EVENTS.forEach((name) => scroller.removeEventListener(name, release));
    };
  }, [isCompact, panelRef]);

  const selectSection = useCallback(
    (id: string) => {
      isPinnedRef.current = true;
      setActiveId(id);
      const section = panelRef.current?.querySelector<HTMLElement>(`#${id}`);
      if (!section) return;
      if (section instanceof HTMLDetailsElement) section.open = true;
      if (isCompact) {
        section.closest(".workspace__content")?.scrollTo({ top: 0 });
        return;
      }
      const behavior = window.matchMedia(REDUCED_MOTION).matches ? "auto" : "smooth";
      section.scrollIntoView({ behavior, block: "start" });
    },
    [isCompact, panelRef],
  );

  return { activeId, selectSection };
}
