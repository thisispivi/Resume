import { useSyncExternalStore } from "react";

/** Same breakpoint as `below($bp-lg)`: one pane at a time with the bottom navigation. */
const COMPACT = "(max-width: 64rem)";

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(COMPACT);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

let lastOnScreen = false;

// A printed page is narrow too; keeping the screen's answer stops the editor from
// remounting, and losing what is open, on every PDF download.
function readIsCompact() {
  if (!window.matchMedia("print").matches) lastOnScreen = window.matchMedia(COMPACT).matches;
  return lastOnScreen;
}

/** True on phones and tablets, where a panel shows one section at a time. */
export function useIsCompact() {
  return useSyncExternalStore(subscribe, readIsCompact);
}
