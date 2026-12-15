import { FileText, Palette, Share2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";

/** The three editing surfaces of the workspace panel. */
export type WorkspaceTab = "content" | "design" | "export";

/** Workspace tabs in the order they appear, shared by the desktop and mobile bars. */
export const WORKSPACE_TABS: {
  id: WorkspaceTab;
  labelKey: string;
  tipKey: string;
  icon: LucideIcon;
}[] = [
  { id: "content", labelKey: "workspace.content", tipKey: "tips.tabContent", icon: FileText },
  { id: "design", labelKey: "workspace.design", tipKey: "tips.tabDesign", icon: Palette },
  { id: "export", labelKey: "workspace.export", tipKey: "tips.tabExport", icon: Share2 },
];
