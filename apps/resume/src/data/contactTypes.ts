import { AtSign, Code, Globe, Image, Link, Mail, MapPin, Pencil, Phone } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import { CONTACT_TYPE_VALUES } from "@/data/contactKinds";
import type { ContactType } from "@/types";
import { normalizeUrl } from "@/utils/urls";
import LinkedInIcon from "@/assets/icons/linkedin.svg?react";
import GitHubIcon from "@/assets/icons/github.svg?react";
import XIcon from "@/assets/icons/x.svg?react";
import InstagramIcon from "@/assets/icons/instagram.svg?react";
import TelegramIcon from "@/assets/icons/telegram.svg?react";
import WhatsappIcon from "@/assets/icons/whatsapp.svg?react";
import YoutubeIcon from "@/assets/icons/youtube.svg?react";
import DribbbleIcon from "@/assets/icons/dribbble.svg?react";

/** Strips a leading protocol (and "www.") from a URL for display purposes. */
const stripProtocol = (value: string) => value.replace(/^https?:\/\/(www\.)?/, "");

/** Configuration for rendering and linking a single contact type. */
export interface ContactTypeConfig {
  type: ContactType;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  labelKey: string;
  fallbackLabel: string;
  buildHref?: (value: string) => string | undefined;
  formatDisplay?: (value: string) => string;
}

const CONFIG: Record<ContactType, Omit<ContactTypeConfig, "type">> = {
  email: {
    icon: Mail,
    labelKey: "contactType.email",
    fallbackLabel: "Email",
    buildHref: (v) => `mailto:${v}`,
  },
  phone: {
    icon: Phone,
    labelKey: "contactType.phone",
    fallbackLabel: "Phone",
    buildHref: (v) => `tel:${v.replace(/\s+/g, "")}`,
  },
  location: {
    icon: MapPin,
    labelKey: "contactType.location",
    fallbackLabel: "Location",
  },
  website: {
    icon: Globe,
    labelKey: "contactType.website",
    fallbackLabel: "Website",
    buildHref: normalizeUrl,
    formatDisplay: stripProtocol,
  },
  linkedin: {
    icon: LinkedInIcon,
    labelKey: "contactType.linkedin",
    fallbackLabel: "LinkedIn",
    buildHref: normalizeUrl,
    formatDisplay: stripProtocol,
  },
  github: {
    icon: GitHubIcon,
    labelKey: "contactType.github",
    fallbackLabel: "GitHub",
    buildHref: normalizeUrl,
    formatDisplay: stripProtocol,
  },
  x: {
    icon: XIcon,
    labelKey: "contactType.x",
    fallbackLabel: "X",
    buildHref: normalizeUrl,
    formatDisplay: stripProtocol,
  },
  instagram: {
    icon: InstagramIcon,
    labelKey: "contactType.instagram",
    fallbackLabel: "Instagram",
    buildHref: normalizeUrl,
    formatDisplay: stripProtocol,
  },
  telegram: {
    icon: TelegramIcon,
    labelKey: "contactType.telegram",
    fallbackLabel: "Telegram",
    buildHref: normalizeUrl,
    formatDisplay: stripProtocol,
  },
  whatsapp: {
    icon: WhatsappIcon,
    labelKey: "contactType.whatsapp",
    fallbackLabel: "WhatsApp",
    buildHref: (v) => `https://wa.me/${v.replace(/\D/g, "")}`,
  },
  youtube: {
    icon: YoutubeIcon,
    labelKey: "contactType.youtube",
    fallbackLabel: "YouTube",
    buildHref: normalizeUrl,
    formatDisplay: stripProtocol,
  },
  behance: {
    icon: Image,
    labelKey: "contactType.behance",
    fallbackLabel: "Behance",
    buildHref: normalizeUrl,
    formatDisplay: stripProtocol,
  },
  dribbble: {
    icon: DribbbleIcon,
    labelKey: "contactType.dribbble",
    fallbackLabel: "Dribbble",
    buildHref: normalizeUrl,
    formatDisplay: stripProtocol,
  },
  stackoverflow: {
    icon: Code,
    labelKey: "contactType.stackoverflow",
    fallbackLabel: "Stack Overflow",
    buildHref: normalizeUrl,
    formatDisplay: stripProtocol,
  },
  medium: {
    icon: Pencil,
    labelKey: "contactType.medium",
    fallbackLabel: "Medium",
    buildHref: normalizeUrl,
    formatDisplay: stripProtocol,
  },
  mastodon: {
    icon: AtSign,
    labelKey: "contactType.mastodon",
    fallbackLabel: "Mastodon",
    buildHref: normalizeUrl,
    formatDisplay: stripProtocol,
  },
  custom: {
    icon: Link,
    labelKey: "contactType.custom",
    fallbackLabel: "Custom",
    buildHref: normalizeUrl,
    formatDisplay: stripProtocol,
  },
};

/** All supported contact types, in the order offered to users. */
export const CONTACT_TYPES: ContactTypeConfig[] = CONTACT_TYPE_VALUES.map((type) => ({
  type,
  ...CONFIG[type],
}));

/** Looks up display/link config for a contact type, falling back to "custom". */
export function getContactTypeConfig(type: ContactType): ContactTypeConfig {
  return {
    type,
    ...(CONFIG[type] ?? CONFIG.custom),
  };
}
