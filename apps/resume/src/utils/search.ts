/** Case- and accent-insensitive substring matching for design choices. */
export function matchesSearch(value: string, query: string) {
  const normalize = (text: string) =>
    text
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLocaleLowerCase();
  return normalize(value).includes(normalize(query.trim()));
}
