import { CONTACT } from "@/lib/contact";

/** Canonical public origin. Keep in sync with index.html, public/robots.txt and public/sitemap.xml. */
export const SITE_URL = "https://www.protovinci.com";
export const SITE_NAME = "ProtoVinci";

/** Absolute canonical URL for a route path (no trailing slash except the root). */
export function canonicalUrl(pathname: string): string {
  const path = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  return `${SITE_URL}${path}`;
}

/**
 * Business identity used in structured data and crawler-facing content. Search engines and AI
 * assistants cross-check these against Google Business Profile, LinkedIn and directories, so the
 * same name, email, phone and city must appear everywhere.
 */
export const BUSINESS = {
  name: SITE_NAME,
  description:
    "ProtoVinci is a Mumbai-based, full-service technology and digital solutions agency: websites and web apps, custom software, mobile apps, AI and automation, integrations, UI/UX, video and ongoing maintenance.",
  email: CONTACT.email,
  telephone: "+918097223030",
  locality: "Mumbai",
  region: "Maharashtra",
  country: "IN",
  logo: `${SITE_URL}/apple-touch-icon.png`,
  image: `${SITE_URL}/og-image.jpg`,
  sameAs: ["https://www.linkedin.com/company/protovinci/", "https://www.instagram.com/protovinci"],
} as const;
