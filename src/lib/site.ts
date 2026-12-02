/** Canonical public origin. Keep in sync with index.html, public/robots.txt and public/sitemap.xml. */
export const SITE_URL = "https://www.protovinci.com";

/** Absolute canonical URL for a route path (no trailing slash except the root). */
export function canonicalUrl(pathname: string): string {
  const path = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  return `${SITE_URL}${path}`;
}
