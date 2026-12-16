import { useEffect, useLayoutEffect, useRef, useState } from "react";

const SHOW_DELAY_MS = 350;
const TOOLTIP_ID = "app-tooltip";
const GAP_PX = 8;
const LONG_PRESS_MS = 500;
/** A finger that moves this far is scrolling, not pressing. */
const MOVE_TOLERANCE_PX = 10;
const CONTROLS = "button, a, input, textarea, select, summary, [role='tab'], [role='switch']";

interface Tip {
  target: HTMLElement;
  text: string;
}

/**
 * One tooltip for the whole app: any element with `data-tooltip` gets it on
 * hover (after a short delay) or keyboard focus. On touch, a tap explains labels
 * and `data-tooltip-tap` icons, and a long press explains controls without
 * triggering them. It lives in the top layer, so it also shows above dialogs.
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

    let press: { x: number; y: number; target: HTMLElement } | null = null;
    let pressTimer: number | undefined;
    // Set once a touch showed a tooltip, so the click that follows does nothing else.
    let isExplaining = false;
    const cancelPress = () => {
      window.clearTimeout(pressTimer);
      press = null;
    };
    const handleDown = (event: PointerEvent) => {
      hide();
      cancelPress();
      isExplaining = false;
      const target = findTarget(event.target);
      if (event.pointerType !== "touch" || !target) return;
      press = { x: event.clientX, y: event.clientY, target };
      pressTimer = window.setTimeout(() => {
        isExplaining = true;
        show(target, 0);
      }, LONG_PRESS_MS);
    };
    const handleMove = (event: PointerEvent) => {
      if (!press) return;
      if (Math.hypot(event.clientX - press.x, event.clientY - press.y) > MOVE_TOLERANCE_PX) {
        cancelPress();
      }
    };
    const handleUp = () => {
      if (!press) return;
      const { target } = press;
      cancelPress();
      if (isExplaining) return;
      if (target.hasAttribute("data-tooltip-tap") || !target.matches(CONTROLS)) {
        isExplaining = true;
        show(target, 0);
      }
    };
    const handleClick = (event: MouseEvent) => {
      const isInfoIcon = findTarget(event.target)?.hasAttribute("data-tooltip-tap");
      if (!isExplaining && !isInfoIcon) return;
      // Keeps the explanation from also pressing the control or folding its section.
      event.preventDefault();
      event.stopPropagation();
      isExplaining = false;
    };
    const handleMenu = (event: MouseEvent) => {
      if (isExplaining) event.preventDefault();
    };

    const handleOver = (event: PointerEvent) => {
      // Touch has no hover; presses are handled above.
      if (event.pointerType === "touch") return;
      const target = findTarget(event.target);
      if (target) show(target, SHOW_DELAY_MS);
    };
    const handleOut = (event: PointerEvent) => {
      // A lifted finger also "leaves"; the tooltip stays until the next touch or scroll.
      if (event.pointerType === "touch") return;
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
    document.addEventListener("pointerdown", handleDown);
    document.addEventListener("pointermove", handleMove);
    document.addEventListener("pointerup", handleUp);
    document.addEventListener("pointercancel", cancelPress);
    document.addEventListener("click", handleClick, true);
    document.addEventListener("contextmenu", handleMenu);
    document.addEventListener("focusin", handleFocus);
    document.addEventListener("focusout", hide);
    document.addEventListener("keydown", handleKey);
    document.addEventListener("scroll", hide, true);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(pressTimer);
      document.removeEventListener("pointerover", handleOver);
      document.removeEventListener("pointerout", handleOut);
      document.removeEventListener("pointerdown", handleDown);
      document.removeEventListener("pointermove", handleMove);
      document.removeEventListener("pointerup", handleUp);
      document.removeEventListener("pointercancel", cancelPress);
      document.removeEventListener("click", handleClick, true);
      document.removeEventListener("contextmenu", handleMenu);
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
