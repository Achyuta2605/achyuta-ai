import { site } from "./site";
import { projects } from "./projects";

const id = (h: string) => `${site.url}/#${h}`;
export const personRef = { "@type": "Person", "@id": id("person"), name: site.name, url: site.url } as const;

export const person = {
  "@type": "Person",
  "@id": id("person"),
  name: site.name,
  url: site.url,
  image: `${site.url}/images/headshot.jpg`,
  jobTitle: site.tagline,
  description: site.summary,
  worksFor: { "@type": "Organization", name: "Cognizant" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "SASTRA University" },
  address: { "@type": "PostalAddress", addressLocality: "Chennai", addressCountry: "IN" },
  knowsAbout: site.skills,
  sameAs: [site.links.linkedin, site.links.github],
};

export const siteGraph = {
  "@context": "https://schema.org",
  "@graph": [person, { "@type": "WebSite", "@id": id("website"), url: site.url, name: site.name, description: site.headline, inLanguage: "en", publisher: { "@id": id("person") } }],
};

export const projectSchema = (p: (typeof projects)[number]) => ({
  "@type": "SoftwareSourceCode",
  name: p.name,
  description: p.tagline,
  url: `${site.url}/projects/${p.slug}`,
  codeRepository: p.repo,
  programmingLanguage: "TypeScript",
  keywords: p.tags?.join(", "),
  image: p.image ? `${site.url}${p.image}` : undefined,
  author: personRef,
});

export const breadcrumbs = (...trail: [string, string][]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [["Home", "/"] as [string, string], ...trail].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${site.url}${path === "/" ? "" : path}` })),
});
