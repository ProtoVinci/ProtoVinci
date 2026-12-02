/**
 * Build-time only (loaded by scripts/prerender.mjs, never imported by the app).
 *
 * The site is a client-rendered SPA, so its raw HTML is an empty <div id="root">. Google renders
 * JavaScript, but Bing only partly does and AI crawlers (GPTBot, ClaudeBot, PerplexityBot…) do not
 * at all. For every route this produces the page's own <head> metadata, JSON-LD, and a plain,
 * semantic copy of the page's text built from the same data the React pages render. React's
 * createRoot replaces that copy on load, so visitors only ever see the real page.
 */
import { ALL_PROJECTS, type ProjectItem } from "@/data/projects";
import { SERVICE_PILLARS, ALL_SERVICES } from "@/data/services";
import { FAQ_ITEMS } from "@/data/faq";
import { BUDGET_OPTIONS, CONTACT } from "@/lib/contact";
import { BUSINESS, SITE_NAME, SITE_URL, canonicalUrl } from "@/lib/site";
import { INDEXABLE_PATHS, getPageMeta, type PageMeta } from "@/seo/meta";

export interface PrerenderedPage extends PageMeta {
  path: string;
  canonical: string;
  jsonLd: object;
  bodyHtml: string;
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

const organization = {
  "@type": ["Organization", "ProfessionalService"],
  "@id": ORG_ID,
  name: BUSINESS.name,
  url: `${SITE_URL}/`,
  logo: { "@type": "ImageObject", url: BUSINESS.logo, width: 180, height: 180 },
  image: BUSINESS.image,
  description: BUSINESS.description,
  email: BUSINESS.email,
  telephone: BUSINESS.telephone,
  address: {
    "@type": "PostalAddress",
    addressLocality: BUSINESS.locality,
    addressRegion: BUSINESS.region,
    addressCountry: BUSINESS.country,
  },
  areaServed: [{ "@type": "City", name: "Mumbai" }, { "@type": "Country", name: "India" }, "Worldwide"],
  sameAs: BUSINESS.sameAs,
  knowsAbout: ALL_SERVICES.map((s) => s.title),
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "09:00",
      closes: "19:00",
    },
  ],
  priceRange: "$$",
};

const website = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: `${SITE_URL}/`,
  name: SITE_NAME,
  publisher: { "@id": ORG_ID },
  inLanguage: "en",
};

function breadcrumb(trail: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.name,
      item: canonicalUrl(t.path),
    })),
  };
}

const serviceNodes = ALL_SERVICES.map((s) => ({
  "@type": "Service",
  "@id": `${SITE_URL}/services#${s.id}`,
  name: s.title,
  description: s.summary,
  serviceType: s.pillar.title,
  provider: { "@id": ORG_ID },
  areaServed: "Worldwide",
}));

// ---------- crawler-visible page copy ----------

const nav = `<header><a href="/">${SITE_NAME}</a><nav aria-label="Main"><a href="/services">Services</a> · <a href="/projects">Projects</a> · <a href="/contact">Contact</a></nav></header>`;

const footer = `<footer><p>${esc(SITE_NAME)}: technology and digital solutions agency, ${esc(CONTACT.location)}. Email <a href="mailto:${esc(CONTACT.email)}">${esc(CONTACT.email)}</a>. ${BUSINESS.sameAs
  .map((u) => `<a href="${esc(u)}" rel="noopener">${u.includes("linkedin") ? "LinkedIn" : "Instagram"}</a>`)
  .join(" · ")}</p></footer>`;

const servicesHtml = (headingLevel: 2 | 3) =>
  SERVICE_PILLARS.map((pillar) => {
    const h = `h${headingLevel}`;
    const sh = `h${headingLevel + 1}`;
    return `<section><${h}>${esc(pillar.title)}</${h}><p>${esc(pillar.summary)}</p>${pillar.services
      .map(
        (s) =>
          `<${sh} id="${esc(s.id)}">${esc(s.title)}</${sh}><p>${esc(s.summary)}</p><ul>${s.includes
            .map((i) => `<li>${esc(i)}</li>`)
            .join("")}</ul>`,
      )
      .join("")}</section>`;
  }).join("");

const faqHtml = `<section><h2>Frequently asked questions</h2>${FAQ_ITEMS.map(
  (f) => `<h3>${esc(f.question)}</h3><p>${esc(f.answer)}</p>`,
).join("")}</section>`;

const projectListHtml = `<ul>${ALL_PROJECTS.map(
  (p) => `<li><a href="/projects/${esc(p.id)}">${esc(p.name)}</a> (${esc(p.tag)}): ${esc(p.shortDescription)}</li>`,
).join("")}</ul>`;

const page = (main: string) => `<div class="seo-static">${nav}<main>${main}</main>${footer}</div>`;

// ---------- per-route builders ----------

function home(meta: PageMeta) {
  const main = `<h1>Build, automate and grow with endless solutions.</h1><p>${esc(BUSINESS.description)}</p><h2>Our services</h2>${servicesHtml(3)}<h2>Selected projects</h2>${projectListHtml}${faqHtml}<p><a href="/contact">Start a project with ${SITE_NAME}</a></p>`;
  const graph = [
    organization,
    website,
    {
      "@type": ["WebPage", "FAQPage"],
      "@id": `${SITE_URL}/#webpage`,
      url: `${SITE_URL}/`,
      name: meta.title,
      description: meta.description,
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": ORG_ID },
      mainEntity: FAQ_ITEMS.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    },
  ];
  return { main, graph };
}

function services(meta: PageMeta) {
  const url = canonicalUrl("/services");
  const main = `<h1>Everything you need to build, automate and grow</h1><p>Websites, custom software, mobile apps, AI, automation, design and video. Ten services that take your project from concept to execution, under one roof.</p>${servicesHtml(2)}${faqHtml}<p><a href="/contact">Talk to us about your project</a></p>`;
  const graph = [
    organization,
    website,
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: meta.title,
      description: meta.description,
      isPartOf: { "@id": WEBSITE_ID },
      breadcrumb: breadcrumb([
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
      ]),
      mainEntity: {
        "@type": "OfferCatalog",
        name: `${SITE_NAME} services`,
        itemListElement: serviceNodes.map((s) => ({ "@type": "Offer", itemOffered: s })),
      },
    },
  ];
  return { main, graph };
}

function projects(meta: PageMeta) {
  const url = canonicalUrl("/projects");
  const main = `<h1>Websites and platforms built for real growth.</h1><p>A selection of digital products we've designed and shipped - from industrial catalogues and craft showrooms to virtual labs and automation tools.</p>${projectListHtml}`;
  const graph = [
    organization,
    website,
    {
      "@type": "CollectionPage",
      "@id": `${url}#webpage`,
      url,
      name: meta.title,
      description: meta.description,
      isPartOf: { "@id": WEBSITE_ID },
      breadcrumb: breadcrumb([
        { name: "Home", path: "/" },
        { name: "Projects", path: "/projects" },
      ]),
      mainEntity: {
        "@type": "ItemList",
        itemListElement: ALL_PROJECTS.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: canonicalUrl(`/projects/${p.id}`),
          name: p.name,
        })),
      },
    },
  ];
  return { main, graph };
}

function project(meta: PageMeta, p: ProjectItem) {
  const url = canonicalUrl(`/projects/${p.id}`);
  const main = `<p><a href="/projects">All projects</a></p><h1>${esc(p.name)}</h1><p>${[...new Set([p.tag, p.service])].map(esc).join(" · ")} · Delivered in ${esc(p.timeline)} · Kick-off ${esc(p.kickoff)}</p><p>${esc(p.shortDescription)}</p><h2>Overview</h2><p>${esc(p.overview)}</p><h2>Process</h2><ol>${p.process
    .map((s) => `<li>${esc(s)}</li>`)
    .join("")}</ol><h2>Result</h2><p>${esc(p.result)}</p><p>Client: ${esc(p.clientName)}, ${esc(p.clientRole)}. Live site: <a href="${esc(p.liveUrl)}" rel="noopener">${esc(p.siteLabel)}</a></p><p><a href="/contact">Start a similar project</a></p>`;
  const graph = [
    organization,
    website,
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: meta.title,
      description: meta.description,
      isPartOf: { "@id": WEBSITE_ID },
      breadcrumb: breadcrumb([
        { name: "Home", path: "/" },
        { name: "Projects", path: "/projects" },
        { name: p.name, path: `/projects/${p.id}` },
      ]),
      mainEntity: {
        "@type": "CreativeWork",
        name: `${p.name}: ${p.tag}`,
        description: p.overview,
        url,
        genre: p.service,
        creator: { "@id": ORG_ID },
        sameAs: p.liveUrl,
      },
    },
  ];
  return { main, graph };
}

function contact(meta: PageMeta) {
  const url = canonicalUrl("/contact");
  const main = `<h1>The first step toward better solutions today.</h1><p>Share your idea, system or process. Our developers, designers and automation specialists will take it from concept to execution.</p><p>Email: <a href="mailto:${esc(CONTACT.email)}">${esc(CONTACT.email)}</a><br>Location: ${esc(CONTACT.location)}</p><h2>Project budgets</h2><ul>${BUDGET_OPTIONS.map(
    (b) => `<li>${esc(b.label)}</li>`,
  ).join("")}</ul>`;
  const graph = [
    organization,
    website,
    {
      "@type": "ContactPage",
      "@id": `${url}#webpage`,
      url,
      name: meta.title,
      description: meta.description,
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": ORG_ID },
      breadcrumb: breadcrumb([
        { name: "Home", path: "/" },
        { name: "Contact", path: "/contact" },
      ]),
    },
  ];
  return { main, graph };
}

export function prerenderPages(): PrerenderedPage[] {
  return INDEXABLE_PATHS.map((path) => {
    const meta = getPageMeta(path);
    if (!meta) throw new Error(`No metadata for indexable path ${path}`);

    let built: { main: string; graph: object[] };
    if (path === "/") built = home(meta);
    else if (path === "/services") built = services(meta);
    else if (path === "/projects") built = projects(meta);
    else if (path === "/contact") built = contact(meta);
    else {
      const p = ALL_PROJECTS.find((x) => `/projects/${x.id}` === path);
      if (!p) throw new Error(`Unknown project path ${path}`);
      built = project(meta, p);
    }

    return {
      path,
      ...meta,
      canonical: canonicalUrl(path),
      jsonLd: { "@context": "https://schema.org", "@graph": built.graph },
      bodyHtml: page(built.main),
    };
  });
}
