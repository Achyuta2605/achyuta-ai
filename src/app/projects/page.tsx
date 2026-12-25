import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHead } from "@/components/Cards";
import { Highlight } from "@/components/Highlight";
import { JsonLd } from "@/components/JsonLd";
import { projects } from "@/lib/projects";
import { breadcrumbs } from "@/lib/schema";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "AI projects: agent security and evals", description: "Open source AI engineering projects by Achyuta M: AgentOverwatch, a security gateway for AI agents, and TraceWarp, regression testing for agents.", alternates: { canonical: "/projects" } };

export default function Projects() {
  return (
    <>
      <JsonLd data={breadcrumbs(["Work", "/projects"])} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", itemListElement: projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${site.url}/projects/${p.slug}` })) }} />
      <PageHead title="Work">Real systems, with the problem, what I built and what it measured.</PageHead>
      <div className="wrap section grid gap-20 !pt-14 md:gap-28">
        {projects.map((p) => (
          <article key={p.slug}>
            <Link href={`/projects/${p.slug}`} className="row-link grid items-center gap-x-14 gap-y-7 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
              {p.image && <div className="relative aspect-[16/10] overflow-hidden border-2 border-black"><Image src={p.image} alt={p.imageAlt ?? `${p.name} screenshot`} fill sizes="(min-width: 1024px) 680px, 100vw" className="object-cover object-left-top" /></div>}
              <div>
                <h2 className="display h2 row-title">{p.name}</h2>
                <p className="lead mt-4 text-body"><Highlight text={p.summary ?? p.tagline} className="font-bold text-black" /></p>
                {p.tags && <p className="mt-4 text-muted">{p.tags.join(", ")}</p>}
              </div>
            </Link>
          </article>
        ))}
      </div>
    </>
  );
}
