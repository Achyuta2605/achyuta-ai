import { Abilities } from "@/components/Abilities";
import { ProjectCarousel, type Slide } from "@/components/ProjectCarousel";
import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { plain } from "@/components/Highlight";
import { abilities, outcome } from "@/lib/abilities";
import { site } from "@/lib/site";
import { projects } from "@/lib/projects";

// PLACEHOLDER: until Achyuta sends the final project list, show the built
// projects plus one "next build" slide so the layout with 3 dots is visible.
const upcoming: Slide = { slug: "next-build", name: "Next build", summary: "My next production AI system is in progress. It lands here when it ships.", tags: [] };

export const metadata: Metadata = {
  title: { absolute: `${site.name} | Full-stack AI Engineer: production AI agents, RAG, guardrails, LLM evals` },
  description: "Achyuta M is a full-stack AI engineer who designs and ships production AI agents end to end: RAG, model routing, guardrails, LLM evaluation, latency, cost and monitoring.",
  alternates: { canonical: "/" },
};

export default function Home() {
  const slides: Slide[] = [
    ...projects.filter((p) => p.featured).map((p) => ({ slug: p.slug, name: p.name, summary: p.summary ?? p.tagline, tags: p.tags ?? [], href: `/projects/${p.slug}` })),
    upcoming,
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        url: site.url,
        name: `${site.name}, ${site.tagline}`,
        mainEntity: {
          "@type": "Person",
          name: site.name,
          jobTitle: site.tagline,
          description: site.headline,
          url: site.url,
          sameAs: [site.links.linkedin, site.links.github].filter(Boolean),
          knowsAbout: [...abilities.map((a) => a.skill), ...site.skills],
          owns: projects.map((p) => ({ "@type": "SoftwareSourceCode", name: p.name, description: plain(p.summary ?? p.tagline), url: `${site.url}/projects/${p.slug}`, codeRepository: p.repo })),
        },
      }} />
      <section className="enter pb-10 pt-12 text-center sm:pb-12 sm:pt-16">
        <h1 className="font-display text-3xl leading-none text-fg/90 sm:text-4xl"><span className="sr-only">{site.name}, </span>{site.tagline}</h1>
        <p className="mx-auto mt-4 max-w-4xl font-display text-5xl leading-[1.02] tracking-[-0.01em] text-balance sm:text-7xl lg:text-8xl">Work I am most proud of…</p>
      </section>

      <section id="work" aria-label="My best work" className="scroll-mt-20 pb-24">
        <ProjectCarousel slides={slides} />
      </section>

      <section id="abilities" className="scroll-mt-20 border-t border-line pt-20 sm:pt-28">
        <h2 className="text-center font-display text-5xl leading-none sm:text-6xl">My Abilities</h2>
        <p className="mx-auto mt-5 max-w-xl text-center text-muted">How I take a company from &ldquo;we want AI&rdquo; to <span className="text-fg">AI agents running in production</span>.</p>
        <Abilities items={abilities} outcome={outcome} />
      </section>
    </div>
  );
}
