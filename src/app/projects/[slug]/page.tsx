import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GateDemo } from "@/components/GateDemo";
import { Highlight } from "@/components/Highlight";
import { JsonLd } from "@/components/JsonLd";
import { ReplayDemo } from "@/components/ReplayDemo";
import { projects } from "@/lib/projects";
import { breadcrumbs, projectSchema } from "@/lib/schema";
import { site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return projects.map((p) => ({ slug: p.slug })); }

const demos: Record<string, { heading: string; el: React.ReactNode }> = {
  agentoverwatch: { heading: "Try to get past it", el: <GateDemo /> },
  tracewarp: { heading: "Swap the model, see what changes", el: <ReplayDemo /> },
};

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
  const demo = demos[p.slug];
  const h2 = "display h2";
  return (
    <article>
      <JsonLd data={{ "@context": "https://schema.org", ...projectSchema(p) }} />
      <JsonLd data={breadcrumbs(["Work", "/projects"], [p.name, `/projects/${p.slug}`])} />
      <header className="bg-hivis">
        <div className="wrap pb-12 pt-6 sm:pb-16 sm:pt-10">
          <Link href="/projects" className="inline-block py-2 font-semibold underline decoration-2 underline-offset-4">All work</Link>
          <h1 className="display h1 mt-3">{p.name}</h1>
          <p className="lead mt-5 max-w-[56ch] font-medium">{p.tagline}</p>
          {p.repo && <a href={p.repo} className="btn btn-solid mt-7">View the code on GitHub</a>}
        </div>
      </header>

      <div className="wrap section grid grid-cols-[minmax(0,1fr)] gap-20 !pt-14">
        <section className="grid gap-x-14 gap-y-10 lg:grid-cols-2">
          <div><h2 className="h3">The problem</h2><p className="lead mt-3 text-body">{p.problem}</p></div>
          {p.results.length > 0 && <div><h2 className="h3">What it measured</h2><ul className="mt-3 grid gap-3">{p.results.map((r) => <li key={r} className="bg-surface px-5 py-4">{r}</li>)}</ul></div>}
        </section>
        {demo && <section><h2 className={h2}>{demo.heading}</h2><div className="mt-8">{demo.el}</div></section>}
        <section className="grid gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div><h2 className={h2}>What I built</h2>{p.summary && <p className="mt-5 max-w-[44ch] text-body"><Highlight text={p.summary} className="font-bold text-black" /></p>}</div>
          <ul>{p.built.map((b) => <li key={b} className="border-t border-line py-4 first:border-t-0 first:pt-0">{b}</li>)}</ul>
        </section>
        {p.image && <Image src={p.image} alt={p.imageAlt ?? `${p.name} screenshot`} width={1280} height={p.slug === "tracewarp" ? 720 : 800} sizes="(min-width: 1280px) 1180px, 100vw" className="h-auto w-full border-2 border-black" />}
        <section className="grid gap-x-14 gap-y-3 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"><h2 className="h3">Built with</h2><p className="text-body">{p.stack.join(", ")}</p></section>
        {next.slug !== p.slug && <Link href={`/projects/${next.slug}`} className="row-link block bg-surface p-6 sm:p-10"><p className="text-muted">Next project</p><p className="display h2 row-title mt-2">{next.name}</p><p className="mt-3 max-w-[60ch]">{next.tagline}</p></Link>}
      </div>
    </article>
  );
}
