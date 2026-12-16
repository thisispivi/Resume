/** `month` values are stored as `YYYY-MM`, `day` values as `YYYY-MM-DD`. */
export type DateGranularity = "month" | "day";

const STORED = {
  month: /^\d{4}-(0[1-9]|1[0-2])$/,
  day: /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,
};

export function isStoredDate(value: string, granularity: DateGranularity) {
  return STORED[granularity].test(value);
}

/** True when the locale writes the month before the day. Of the app's languages only US English does. */
const isMonthFirst = (locale: string) => locale === "en-US";

/** A stored value as typed in the field: `MM/YYYY`, or day and month in the locale's order. */
export function formatDateInput(value: string, granularity: DateGranularity, locale: string) {
  if (!isStoredDate(value, granularity)) return value;
  const [year, month, day] = value.split("-");
  if (granularity === "month") return `${month}/${year}`;
  return isMonthFirst(locale) ? `${month}/${day}/${year}` : `${day}/${month}/${year}`;
}

/** Reads typed text back into a stored value, or null when it is not a real date. */
export function parseDateInput(text: string, granularity: DateGranularity, locale: string) {
  const numbers = text.trim().split(/\D+/).map(Number);
  if (numbers.length !== (granularity === "month" ? 2 : 3)) return null;

  const year = numbers[numbers.length - 1];
  const [first, second] = numbers;
  const month = granularity === "month" || isMonthFirst(locale) ? first : second;
  const day = granularity === "month" ? 1 : isMonthFirst(locale) ? second : first;
  const date = new Date(year, month - 1, day);
  if (year < 1900 || date.getMonth() !== month - 1 || date.getDate() !== day) return null;

  const pad = (part: number) => String(part).padStart(2, "0");
  const monthValue = `${String(year)}-${pad(month)}`;
  return granularity === "month" ? monthValue : `${monthValue}-${pad(day)}`;
}
