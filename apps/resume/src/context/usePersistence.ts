import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { savePersistedState, STORAGE_KEY } from "@/context/resumeBuilderStorage";
import type { PersistedBuilderState } from "@/context/resumeBuilderStorage";

/** Delay before persisting to localStorage, so typing does not write on every keystroke. */
const PERSIST_DELAY_MS = 400;

/**
 * Saves the builder state shortly after each change, and right away when the
 * page is hidden. Nothing is saved while `isPaused` (the start dialog is open),
 * or after another tab saved, until `keepThisVersion` is called.
 */
export function usePersistence(state: PersistedBuilderState, isPaused: boolean) {
  const [hasStorageError, setHasStorageError] = useState(false);
  const [hasConflict, setHasConflict] = useState(false);
  // A tab that only read the stored resume must not write it back over another tab.
  const [loadedValues] = useState<unknown[]>(() => Object.values(state));
  const isUnchangedRef = useRef(!isPaused);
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

  useEffect(() => {
    function handleStorage({ key }: StorageEvent) {
      if (key !== STORAGE_KEY && key !== null) return;
      isUnchangedRef.current = false;
      setHasConflict(true);
    }

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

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
    if (isPaused || hasConflict) return;
    isUnchangedRef.current &&= Object.values(snapshot).every(
      (value, index) => value === loadedValues[index],
    );
    if (isUnchangedRef.current) return;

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
    hasConflict,
    isPaused,
    isGuideDismissed,
    isResumeDark,
    loadedValues,
    paletteId,
    resumeDataMap,
    resumeLocale,
    sectionIcons,
    templateId,
  ]);

  return {
    hasConflict,
    hasStorageError,
    keepThisVersion: () => setHasConflict(false),
    setHasStorageError,
  };
}
