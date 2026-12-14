const URL_SCHEME = /^[a-z][a-z\d+.-]*:/i;
const BARE_DOMAIN_WITH_PORT = /^[a-z\d.-]+\.[a-z\d-]+:\d+(?:[/?#]|$)/i;

/** Makes a bare domain absolute while preserving URLs with an explicit scheme. */
export function normalizeUrl(value: string) {
  const url = value.trim();
  if (url.startsWith("//")) return `https:${url}`;
  if (URL_SCHEME.test(url) && !BARE_DOMAIN_WITH_PORT.test(url)) return url;
  return `https://${url}`;
}

export function readWebsite(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const url = value.trim();
  if (/^https?:\/\//i.test(url) && URL.canParse(url)) return url;
}
