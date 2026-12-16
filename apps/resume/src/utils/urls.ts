const URL_SCHEME = /^[a-z][a-z\d+.-]*:/i;
const BARE_DOMAIN_WITH_PORT = /^[a-z\d.-]+\.[a-z\d-]+:\d+(?:[/?#]|$)/i;

const LINK_SCHEMES = /^(https?|mailto|tel):/i;

/**
 * Makes a bare domain absolute and keeps web, mail and phone links. Any other
 * scheme gives nothing, so it is shown as text instead of becoming a link.
 */
export function normalizeUrl(value: string) {
  const url = value.trim();
  if (url.startsWith("//")) return `https:${url}`;
  if (!URL_SCHEME.test(url) || BARE_DOMAIN_WITH_PORT.test(url)) return `https://${url}`;
  if (LINK_SCHEMES.test(url)) return url;
}

export function readWebsite(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const url = value.trim();
  if (/^https?:\/\//i.test(url) && URL.canParse(url)) return url;
}
