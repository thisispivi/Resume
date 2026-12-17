/** Where the code lives; also the base of release links. */
export const REPOSITORY_URL = "https://github.com/thisispivi/Resume";

/** The author page the navbar links to. */
const AUTHOR_URL = "https://linktree.pivi.dev/";

/** Who made the app and where to find them. */
export const AUTHOR = {
  name: "Andrea Piras (Pivi)",
  links: [
    { href: "https://github.com/thisispivi", label: "github.com/thisispivi" },
    { href: AUTHOR_URL, label: "linktree.pivi.dev" },
  ],
} as const;

/** Full licence texts of every bundled package, kept in the repository. */
export const NOTICES_URL = `${REPOSITORY_URL}/blob/main/THIRD_PARTY_NOTICES.md`;

/** Third-party work the app ships or loads whose licence asks for credit. */
export const CREDITS = [
  { name: "Lucide", license: "ISC", href: "https://lucide.dev" },
  { name: "circle-flags", license: "MIT", href: "https://github.com/HatScripts/circle-flags" },
  { name: "Fontsource fonts", license: "SIL OFL 1.1, Apache 2.0", href: "https://fontsource.org" },
  {
    name: "react-avatar-editor",
    license: "MIT",
    href: "https://github.com/mosch/react-avatar-editor",
  },
  { name: "Ark UI", license: "MIT", href: "https://ark-ui.com" },
  { name: "Sonner", license: "MIT", href: "https://sonner.emilkowal.ski" },
  { name: "react-colorful", license: "MIT", href: "https://github.com/omgovich/react-colorful" },
  { name: "React", license: "MIT", href: "https://react.dev" },
  { name: "i18next", license: "MIT", href: "https://www.i18next.com" },
] as const;
