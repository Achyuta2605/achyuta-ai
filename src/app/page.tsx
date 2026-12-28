import type { Metadata } from "next";
import Link from "next/link";
import { Abilities } from "@/components/Abilities";
import { Highlight } from "@/components/Highlight";
import { JsonLd } from "@/components/JsonLd";
import { ProjectMotion } from "@/components/ProjectMotion";
import { abilities, outcome } from "@/lib/abilities";
import { getPosts } from "@/lib/posts";
import { projects } from "@/lib/projects";
import { person, projectSchema } from "@/lib/schema";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `${site.name} | Full-stack AI Engineer: production AI agents, RAG, guardrails, LLM evals` },
  description: "Achyuta M is a full-stack AI engineer who designs and ships production AI agents end to end: RAG, model routing, guardrails, LLM evaluation, latency, cost and monitoring.",
  alternates: { canonical: "/", types: { "application/rss+xml": "/rss.xml" } },
};

// PLACEHOLDER: stays until Achyuta sends the final project list.
const upcoming = { slug: "next-build", name: "Next build", summary: "My next production AI system is in progress. It lands here when it ships." };

/** Each project has its own room. The first one shares its room with the page heading. */
const rooms: Record<string, string> = { agentoverwatch: "on-dark bg-stage text-white", tracewarp: "bg-warm" };

export default function Home() {
  const featured = projects.filter((p) => p.featured);
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ProfilePage", url: site.url, name: `${site.name}, ${site.tagline}`, dateModified: getPosts()[0]?.date, mainEntity: { ...person, knowsAbout: [...abilities.map((a) => a.skill), ...site.skills] }, hasPart: projects.map(projectSchema) }} />

      <div className="on-dark bg-stage text-white">
        <div className="wrap pt-7 sm:pt-10">
          <h1 className="text-[clamp(1.25rem,2.2vw,1.75rem)] font-medium leading-tight"><span className="sr-only">{site.name}, </span>{site.tagline}</h1>
          <p className="display mt-2 text-[clamp(2.5rem,7vw,5.75rem)]">Work I am most proud of…</p>
        </div>
      </div>

      <section id="work" aria-label="My best work">
        {featured.map((p, i) => (
          <article key={p.slug} className={rooms[p.slug] ?? "bg-bg"}>
            <ProjectMotion slug={p.slug} priority={i === 0} className={i ? "pt-10" : ""} />
            <div className="wrap grid gap-x-14 gap-y-5 pb-16 pt-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:pb-24 lg:pt-14">
              <div>
                <h2 className="display text-[clamp(2.125rem,1.3rem+3.4vw,3.75rem)]">{p.name}</h2>
                <Link href={`/projects/${p.slug}`} aria-label={`View project: ${p.name}`} className="btn btn-solid mt-6 max-lg:hidden">View project</Link>
              </div>
              <div>
                <p className="lead max-w-[58ch]"><Highlight text={p.summary ?? p.tagline} className="font-semibold" /></p>
                {p.tags && <ul aria-label="Skills shown" className="mt-5 flex flex-wrap gap-2">{p.tags.map((t) => <li key={t} className="chip">{t}</li>)}</ul>}
                <Link href={`/projects/${p.slug}`} aria-label={`View project: ${p.name}`} className="btn btn-solid mt-7 lg:hidden">View project</Link>
              </div>
            </div>
          </article>
        ))}
        <article className="on-dark bg-ink text-white">
          <div className="wrap grid items-center gap-x-14 pb-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:pb-0">
            <div className="max-lg:order-2">
              <h2 className="display h1">{upcoming.name}</h2>
              <p className="lead mt-5 max-w-[34ch]">{upcoming.summary}</p>
            </div>
            <ProjectMotion slug={upcoming.slug} />
          </div>
        </article>
      </section>

      <section id="abilities" className="bg-mist pb-16 pt-12 lg:pb-20 lg:pt-16">
        <div className="wrap">
          <h2 className="display h1">My Abilities</h2>
          <p className="lead relative z-10 mt-4 max-w-[44ch]">How I take a company from &ldquo;we want AI&rdquo; to <span className="font-semibold">AI agents running in production</span>.</p>
        </div>
        <Abilities items={abilities} outcome={outcome} />
      </section>
    </>
  );
}
