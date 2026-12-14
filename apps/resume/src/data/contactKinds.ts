/** Contact types in the order offered by the editor. */
export const CONTACT_TYPE_VALUES = [
  "email",
  "phone",
  "location",
  "website",
  "linkedin",
  "github",
  "x",
  "instagram",
  "telegram",
  "whatsapp",
  "youtube",
  "behance",
  "dribbble",
  "stackoverflow",
  "medium",
  "mastodon",
  "custom",
] as const;

export function isContactType(value: string): value is (typeof CONTACT_TYPE_VALUES)[number] {
  return CONTACT_TYPE_VALUES.some((type) => type === value);
}
