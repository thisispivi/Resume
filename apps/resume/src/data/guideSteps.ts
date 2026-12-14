import { Briefcase, Contact, Download, GraduationCap, Palette, User, Wrench } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ResumeData } from "@/types";

export type GuideStepId =
  "basics" | "contact" | "experience" | "education" | "skills" | "style" | "download";

/** What the guide knows beyond the resume itself. */
export interface GuideProgress {
  hasVisitedDesign: boolean;
  hasDownloaded: boolean;
}

/** The order the guide suggests; every step can still be opened at any time. */
export const GUIDE_STEPS: {
  id: GuideStepId;
  icon: LucideIcon;
  isDone: (data: ResumeData, progress: GuideProgress) => boolean;
}[] = [
  { id: "basics", icon: User, isDone: (data) => Boolean(data.name.trim() && data.jobTitle.trim()) },
  {
    id: "contact",
    icon: Contact,
    isDone: (data) => data.contact.some((item) => item.value.trim()),
  },
  { id: "experience", icon: Briefcase, isDone: (data) => (data.experience?.length ?? 0) > 0 },
  { id: "education", icon: GraduationCap, isDone: (data) => (data.education?.length ?? 0) > 0 },
  { id: "skills", icon: Wrench, isDone: (data) => (data.skills?.length ?? 0) > 0 },
  { id: "style", icon: Palette, isDone: (_data, progress) => progress.hasVisitedDesign },
  { id: "download", icon: Download, isDone: (_data, progress) => progress.hasDownloaded },
];
