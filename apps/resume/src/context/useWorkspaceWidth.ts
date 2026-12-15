import { useEffect, useState } from "react";

export const WORKSPACE_MIN_REM = 25;
export const WORKSPACE_MAX_REM = 35;
const STORAGE_KEY = "resume-workspace-width";

const clamp = (rem: number) => Math.min(WORKSPACE_MAX_REM, Math.max(WORKSPACE_MIN_REM, rem));

function readStoredWidth() {
  try {
    const stored = Number(localStorage.getItem(STORAGE_KEY));
    return stored ? clamp(stored) : WORKSPACE_MIN_REM;
  } catch {
    return WORKSPACE_MIN_REM;
  }
}

/** Width of the editor column in rem, remembered between visits. */
export function useWorkspaceWidth() {
  const [width, setWidth] = useState(readStoredWidth);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, String(width));
    } catch {
      // A blocked storage only loses the remembered width.
    }
  }, [width]);

  return { width, setWidth: (rem: number) => setWidth(clamp(rem)) };
}
