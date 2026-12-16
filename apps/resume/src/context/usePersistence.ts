import { useLayoutEffect, useState } from "react";
import { savePersistedState } from "@/context/resumeBuilderStorage";
import type { PersistedBuilderState } from "@/context/resumeBuilderStorage";

/** Delay before persisting to localStorage, so typing does not write on every keystroke. */
const PERSIST_DELAY_MS = 400;

/**
 * Saves the builder state shortly after each change, and right away when the
 * page is hidden. Nothing is saved while `isPaused` (the start dialog is open).
 */
export function usePersistence(state: PersistedBuilderState, isPaused: boolean) {
  const [hasStorageError, setHasStorageError] = useState(false);
  const {
    resumeDataMap,
    resumeLocale,
    templateId,
    paletteId,
    colors,
    customPalettes,
    isResumeDark,
    fontOverride,
    isGuideDismissed,
    sectionIcons,
  } = state;

  // Arm the save listeners as soon as the draft commits, before navigation can start.
  useLayoutEffect(() => {
    const snapshot: PersistedBuilderState = {
      resumeDataMap,
      resumeLocale,
      templateId,
      paletteId,
      colors,
      customPalettes,
      isResumeDark,
      fontOverride,
      isGuideDismissed,
      sectionIcons,
    };
    if (isPaused) return;

    let timer: number | undefined = window.setTimeout(savePendingDraft, PERSIST_DELAY_MS);

    function savePendingDraft() {
      if (timer === undefined) return;
      window.clearTimeout(timer);
      timer = undefined;
      setHasStorageError(!savePersistedState(snapshot));
    }

    // Saving on hide covers mobile browsers that may terminate a backgrounded tab.
    function saveWhenHidden() {
      if (document.visibilityState === "hidden") savePendingDraft();
    }

    window.addEventListener("pagehide", savePendingDraft);
    document.addEventListener("visibilitychange", saveWhenHidden);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pagehide", savePendingDraft);
      document.removeEventListener("visibilitychange", saveWhenHidden);
    };
  }, [
    colors,
    customPalettes,
    fontOverride,
    isPaused,
    isGuideDismissed,
    isResumeDark,
    paletteId,
    resumeDataMap,
    resumeLocale,
    sectionIcons,
    templateId,
  ]);

  return { hasStorageError, setHasStorageError };
}
