// Runs after `vite build`. Writes one HTML file per indexable route (dist/services.html,
// dist/projects/<id>.html, …) with that page's title, description, canonical, JSON-LD and
// crawler-readable copy, plus dist/sitemap.xml and dist/404.html. Vercel's cleanUrls serves
// /services from services.html, so every real URL returns 200 and anything else a real 404.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createServer } from "vite";

const DIST = path.resolve("dist");

// Load the TypeScript data/SEO modules through Vite so aliases and asset imports resolve.
const vite = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
  logLevel: "error",
});

try {
  const { prerenderPages } = await vite.ssrLoadModule("/src/seo/prerender.ts");
  const template = await readFile(path.join(DIST, "index.html"), "utf8");
  const pages = prerenderPages();

  for (const page of pages) {
    const html = render(template, page);
    const file = page.path === "/" ? "index.html" : `${page.path.slice(1)}.html`;
    const out = path.join(DIST, file);
    await mkdir(path.dirname(out), { recursive: true });
    await writeFile(out, html);
  }

  // Unknown URLs: the app shell (it redirects home) with a real 404 status, kept out of the index.
  await writeFile(
    path.join(DIST, "404.html"),
    replaceOnce(template, /(<meta name="robots" content=")[^"]*(")/, "$1noindex$2", "robots meta tag"),
  );

  const siteUrl = new URL(pages[0].canonical).origin;
  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...pages.map((p) => `  <url><loc>${p.canonical}</loc></url>`),
    "</urlset>",
    "",
  ].join("\n");
  await writeFile(path.join(DIST, "sitemap.xml"), sitemap);

  console.log(`prerender: ${pages.length} pages, 404.html and sitemap.xml written for ${siteUrl}`);
} finally {
  await vite.close();
}

function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function replaceOnce(html, pattern, replacement, label) {
  if (!pattern.test(html)) throw new Error(`prerender: could not find ${label} in dist/index.html`);
  return html.replace(pattern, replacement);
}

function render(template, page) {
  const title = esc(page.title);
  const description = esc(page.description);
  const setContent = (html, attr, name, value) =>
    replaceOnce(
      html,
      new RegExp(`(<meta ${attr}="${name}" content=")[^"]*(")`),
      (_, a, b) => `${a}${value}${b}`,
      `${name} meta tag`,
    );

  let html = replaceOnce(template, /<title>[^<]*<\/title>/, () => `<title>${title}</title>`, "<title>");
  html = setContent(html, "name", "description", description);
  html = setContent(html, "property", "og:url", esc(page.canonical));
  html = setContent(html, "property", "og:title", title);
  html = setContent(html, "property", "og:description", description);
  html = setContent(html, "name", "twitter:title", title);
  html = setContent(html, "name", "twitter:description", description);

  const jsonLd = JSON.stringify(page.jsonLd).replace(/</g, "\\u003c");
  html = replaceOnce(
    html,
    /<\/head>/,
    () =>
      `    <link rel="canonical" href="${esc(page.canonical)}" />\n` +
      `    <script type="application/ld+json">${jsonLd}</script>\n  </head>`,
    "</head>",
  );
  return replaceOnce(html, /<div id="root"><\/div>/, () => `<div id="root">${page.bodyHtml}</div>`, "#root");
}
