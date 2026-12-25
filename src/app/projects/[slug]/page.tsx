import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Highlight } from "@/components/Highlight";
import { JsonLd } from "@/components/JsonLd";
import { ProjectMotion } from "@/components/ProjectMotion";
import { projects } from "@/lib/projects";
import { breadcrumbs, projectSchema } from "@/lib/schema";
import { site } from "@/lib/site";

const two = "grid gap-x-14 gap-y-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return projects.map((p) => ({ slug: p.slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) return {};
  const title = `${p.name}: ${p.tags?.slice(0, 2).join(" and ") ?? "AI project"}`;
  return { title, description: `${p.name}: ${p.tagline} Built by ${site.name}, ${site.tagline}.`, alternates: { canonical: `/projects/${p.slug}` }, openGraph: { type: "article", title, description: p.tagline, url: `/projects/${p.slug}` } };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const i = projects.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const p = projects[i];
  const next = projects[(i + 1) % projects.length];
  const room = p.slug === "tracewarp" ? "bg-warm" : "on-dark bg-stage text-white";
  return (
    <article>
      <JsonLd data={{ "@context": "https://schema.org", ...projectSchema(p) }} />
      <JsonLd data={breadcrumbs(["Projects", "/projects"], [p.name, `/projects/${p.slug}`])} />
      <div className={room}>
        <header className="wrap pb-4 pt-6 sm:pt-10">
          <Link href="/#work" className="inline-block py-2 font-medium underline decoration-2 underline-offset-4">My best work</Link>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3"><h1 className="display h1">{p.name}</h1><p className="chip">{p.status}</p></div>
          <p className="lead mt-5 max-w-[62ch]"><Highlight text={p.summary ?? p.tagline} className="font-semibold" /></p>
          {p.tags && <ul aria-label="Skills shown" className="mt-5 flex flex-wrap gap-2">{p.tags.map((t) => <li key={t} className="chip">{t}</li>)}</ul>}
        </header>
        <figure className="pb-10">
          <ProjectMotion slug={p.slug} priority />
          <figcaption className="wrap mt-3 text-[0.9375rem]">How {p.name} works, in one loop</figcaption>
        </figure>
      </div>

      <div className="wrap section grid grid-cols-[minmax(0,1fr)] gap-16 !pt-14">
        <section className={two}><h2 className="display h2">The problem</h2><p className="lead text-body">{p.problem}</p></section>
        <section className={two}><h2 className="display h2">What I built</h2><ul>{p.built.map((b) => <li key={b} className="border-t border-line py-4 first:border-t-0 first:pt-0">{b}</li>)}</ul></section>
        {p.image && <Image src={p.image} alt={p.imageAlt ?? `${p.name} screenshot`} width={1280} height={p.slug === "tracewarp" ? 720 : 800} sizes="(min-width: 1280px) 1200px, 100vw" className="h-auto w-full rounded-[1.25rem]" />}
        {p.results.length > 0 && <section className={two}><h2 className="display h2">Results</h2><ul className="grid gap-3">{p.results.map((r) => <li key={r} className="panel px-5 py-4">{r}</li>)}</ul></section>}
        <section className={two}><h2 className="display h2">Stack</h2><div><p className="text-body">{p.stack.join(", ")}</p>{p.repo && <a href={p.repo} className="btn btn-solid mt-6">View the code on GitHub</a>}</div></section>
        {next.slug !== p.slug && <Link href={`/projects/${next.slug}`} className="row-link panel block p-6 sm:p-10"><p className="text-muted">Next project</p><p className="display h2 row-title mt-2">{next.name}</p><p className="mt-3 max-w-[60ch]">{next.tagline}</p></Link>}
      </div>
    </article>
  );
}
