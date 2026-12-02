import { ALL_PROJECTS } from "@/data/projects";
import { SITE_NAME } from "@/lib/site";

export interface PageMeta {
  title: string;
  description: string;
}

const STATIC_PAGES: Record<string, PageMeta> = {
  "/": {
    title: `${SITE_NAME} | Web, App, AI & Automation Agency in Mumbai`,
    description:
      "ProtoVinci builds websites, web apps, custom software, mobile apps, AI and automation for businesses. A Mumbai-based technology and digital solutions agency.",
  },
  "/services": {
    title: `Services: Websites, Apps, Software, AI & Automation | ${SITE_NAME}`,
    description:
      "Website and web app development, custom software, mobile apps, cloud, maintenance, AI solutions, workflow automation, API integrations, UI/UX and video, under one roof.",
  },
  "/projects": {
    title: `Projects & Case Studies | ${SITE_NAME}`,
    description:
      "Websites and platforms ProtoVinci has designed and shipped, from industrial product catalogues and craft showrooms to virtual labs, event portfolios and automation tools.",
  },
  "/contact": {
    title: `Contact ${SITE_NAME} | Start Your Website, App or Automation Project`,
    description:
      "Tell ProtoVinci about your idea, system or process. Our developers, designers and automation specialists will take it from concept to execution.",
  },
};

function clip(text: string, max = 158): string {
  if (text.length <= max) return text;
  return `${text.slice(0, text.lastIndexOf(" ", max - 1)).replace(/[,;:.\s-]+$/, "")}…`;
}

/** Every indexable route. The build prerenders one HTML file per entry; anything else is a 404. */
export const INDEXABLE_PATHS: string[] = [
  ...Object.keys(STATIC_PAGES),
  ...ALL_PROJECTS.map((p) => `/projects/${p.id}`),
];

/** Title and description for a route, or null when the route doesn't exist. */
export function getPageMeta(pathname: string): PageMeta | null {
  const path = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  if (STATIC_PAGES[path]) return STATIC_PAGES[path];

  const match = /^\/projects\/([^/]+)$/.exec(path);
  const project = match && ALL_PROJECTS.find((p) => p.id === match[1]);
  if (!project) return null;
  return {
    title: `${project.name}: ${project.tag} Case Study | ${SITE_NAME}`,
    description: clip(project.shortDescription),
  };
}
