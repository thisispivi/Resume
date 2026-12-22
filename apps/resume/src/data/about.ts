/** Where the code lives; also the base of release links. */
export const REPOSITORY_URL = "https://github.com/thisispivi/Resume";

/** The author page. */
const AUTHOR_URL = "https://linktree.pivi.dev/";

/** Who made the app and where to find them; `label` names a `settings` string. */
export const AUTHOR = {
  name: "Andrea Piras (Pivi)",
  links: [
    { href: REPOSITORY_URL, label: "source" },
    { href: "https://github.com/thisispivi", label: "githubProfile" },
    { href: AUTHOR_URL, label: "author" },
  ],
} as const;

/** Full licence texts of every bundled package, kept in the repository. */
export const NOTICES_URL = `${REPOSITORY_URL}/blob/main/THIRD_PARTY_NOTICES.md`;

/** Third-party work the app ships or loads whose licence asks for credit. */
export const CREDITS = [
  { use: "icons", name: "Lucide", license: "ISC", href: "https://lucide.dev" },
  {
    use: "flags",
    name: "circle-flags",
    license: "MIT",
    href: "https://github.com/HatScripts/circle-flags",
  },
  {
    use: "fonts",
    name: "Fontsource fonts",
    license: "SIL OFL 1.1, Apache 2.0",
    href: "https://fontsource.org",
  },
  {
    use: "photoCrop",
    name: "react-avatar-editor",
    license: "MIT",
    href: "https://github.com/mosch/react-avatar-editor",
  },
  { use: "controls", name: "Ark UI", license: "MIT", href: "https://ark-ui.com" },
  { use: "toasts", name: "Sonner", license: "MIT", href: "https://sonner.emilkowal.ski" },
  {
    use: "colors",
    name: "react-colorful",
    license: "MIT",
    href: "https://github.com/omgovich/react-colorful",
  },
  { use: "ui", name: "React", license: "MIT", href: "https://react.dev" },
  { use: "translations", name: "i18next", license: "MIT", href: "https://www.i18next.com" },
] as const;
