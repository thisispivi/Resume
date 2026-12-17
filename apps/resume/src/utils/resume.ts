import type { PersonalDetails, ResumeData, ResumeDataMap } from "@/types";

/** Reads a configured editor field without assuming it exists on every entry type. */
export function readEntryField(entry: object, key: string): unknown {
  return Object.getOwnPropertyDescriptor(entry, key)?.value;
}

/** Returns true if any personal-details field has a non-empty value. */
export function hasPersonalDetails(details?: PersonalDetails) {
  return Boolean(
    details && Object.values(details).some((value) => typeof value === "string" && value.trim()),
  );
}

/** An empty but valid resume, used for the "start blank" onboarding flow. */
export function buildBlankResumeData(): ResumeData {
  return {
    name: "",
    jobTitle: "",
    contact: [],
  };
}

/** Serializes data to JSON and triggers a browser file download. */
export function downloadJsonFile(data: unknown, fileName: string) {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

/** Extracts up to two uppercase initials from a full name. */
export function getInitials(name: string) {
  if (!name) return "";
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

/** Returns the first locale key in the map, or the fallback if the map is empty. */
export function getFirstLocale(resumeDataMap: ResumeDataMap, fallback: string) {
  const locales = Object.keys(resumeDataMap);
  return locales.length > 0 ? locales[0] : fallback;
}

/** Builds a safe PDF file name from the resume owner's name. */
export function buildPdfFileName(name: string) {
  return name.trim() ? `${name.trim().replace(/\s+/g, "_")}_Resume.pdf` : "Resume.pdf";
}
