import { useEffect, useLayoutEffect, useRef, useState } from "react";

const SHOW_DELAY_MS = 350;
const TOOLTIP_ID = "app-tooltip";
const GAP_PX = 8;

interface Tip {
  target: HTMLElement;
  text: string;
}

/**
 * One tooltip for the whole app: any element with `data-tooltip` gets it on
 * hover (after a short delay) or keyboard focus. It lives in the top layer, so
 * it also shows above dialogs.
 */
function TooltipLayer() {
  const [tip, setTip] = useState<Tip | null>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let timer: number | undefined;
    const hide = () => {
      window.clearTimeout(timer);
      setTip(null);
    };
    const findTarget = (node: EventTarget | null) =>
      node instanceof Element ? node.closest<HTMLElement>("[data-tooltip]") : null;
    const show = (target: HTMLElement, delay: number) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const text = target.dataset.tooltip;
        if (text && target.isConnected) setTip({ target, text });
      }, delay);
    };

    const handleOver = (event: PointerEvent) => {
      // Touch has no hover; a tap should act, not explain.
      if (event.pointerType === "touch") return;
      const target = findTarget(event.target);
      if (target) show(target, SHOW_DELAY_MS);
    };
    const handleOut = (event: PointerEvent) => {
      const next = event.relatedTarget;
      // The tooltip itself can be hovered, so it stays while the pointer moves onto it.
      if (next instanceof Node && bubbleRef.current?.contains(next)) return;
      const target = findTarget(event.target) ?? bubbleRef.current;
      if (!target || (next instanceof Node && target.contains(next))) return;
      hide();
    };
    const handleFocus = (event: FocusEvent) => {
      const target = findTarget(event.target);
      if (target && event.target instanceof Element && event.target.matches(":focus-visible")) {
        show(target, SHOW_DELAY_MS);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") hide();
    };

    document.addEventListener("pointerover", handleOver);
    document.addEventListener("pointerout", handleOut);
    document.addEventListener("pointerdown", hide);
    document.addEventListener("focusin", handleFocus);
    document.addEventListener("focusout", hide);
    document.addEventListener("keydown", handleKey);
    document.addEventListener("scroll", hide, true);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("pointerover", handleOver);
      document.removeEventListener("pointerout", handleOut);
      document.removeEventListener("pointerdown", hide);
      document.removeEventListener("focusin", handleFocus);
      document.removeEventListener("focusout", hide);
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("scroll", hide, true);
    };
  }, []);

  useLayoutEffect(() => {
    const bubble = bubbleRef.current;
    if (!bubble || !tip) return;
    bubble.showPopover();
    const anchor = tip.target.getBoundingClientRect();
    const { offsetHeight, offsetWidth } = bubble;
    const below = anchor.bottom + GAP_PX;
    const top =
      below + offsetHeight > window.innerHeight ? anchor.top - offsetHeight - GAP_PX : below;
    const centered = anchor.left + anchor.width / 2 - offsetWidth / 2;
    const left = Math.max(GAP_PX, Math.min(centered, window.innerWidth - offsetWidth - GAP_PX));
    bubble.style.top = `${String(top)}px`;
    bubble.style.left = `${String(left)}px`;
    tip.target.setAttribute("aria-describedby", TOOLTIP_ID);
    return () => tip.target.removeAttribute("aria-describedby");
  }, [tip]);

  return tip ? (
    <div className="tooltip" id={TOOLTIP_ID} popover="manual" ref={bubbleRef} role="tooltip">
      {tip.text}
    </div>
  ) : null;
}

export default TooltipLayer;
