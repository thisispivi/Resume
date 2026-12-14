import { useCallback, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { ThemeContext } from "./ThemeContextValue";

/** Provides dark/light theme state and toggle to the component tree. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [isDark, setIsDark] = useState(() => {
    try {
      return window.localStorage.getItem("theme") === "dark";
    } catch {
      return false;
    }
  });

  // Layout effect so the new theme is on the page before a view transition captures it.
  useLayoutEffect(() => {
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    try {
      window.localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch {
      // The selected theme remains active for this session.
    }
  }, [isDark]);

  const toggleDark = useCallback(() => {
    const toggle = () => setIsDark((prev) => !prev);
    // The default root crossfade is opacity only, so it stays under reduced motion.
    if (!("startViewTransition" in document)) return toggle();
    // The view transition snapshots the DOM when its callback returns, so the update must be synchronous.
    // eslint-disable-next-line @eslint-react/dom-no-flush-sync
    document.startViewTransition(() => flushSync(toggle));
  }, []);

  // Memoized so consumers only re-render when the theme actually changes.
  const value = useMemo(() => ({ isDark, toggleDark }), [isDark, toggleDark]);

  return <ThemeContext value={value}>{children}</ThemeContext>;
}
