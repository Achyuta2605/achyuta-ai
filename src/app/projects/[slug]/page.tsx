import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { ProjectGraphic } from "@/components/ProjectGraphics";
import { Highlight } from "@/components/Highlight";
import { projects } from "@/lib/projects";
import { site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return projects.map((p) => ({ slug: p.slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) return {};
  return { title: p.name, description: `${p.tagline} ${p.problem}`.slice(0, 160), alternates: { canonical: `/projects/${p.slug}` }, openGraph: { images: p.image ? [p.image] : undefined } };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) notFound();
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "SoftwareApplication", name: p.name, description: p.tagline, applicationCategory: "DeveloperApplication", author: { "@type": "Person", name: site.name, url: site.url } }} />
      <Link href="/#work" className="text-sm text-muted hover:text-fg">← My best work</Link>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <h1 className="font-display text-5xl leading-none sm:text-6xl">{p.name}</h1>
        <span className="rounded-full border border-line px-2.5 py-1 text-xs text-muted">{p.status}</span>
      </div>
      <p className="mt-3 text-lg text-muted">{p.summary ? <Highlight text={p.summary} className="font-medium text-fg" /> : p.tagline}</p>
      {p.tags && <ul className="mt-5 flex flex-wrap gap-2" aria-label="Skills shown">{p.tags.map((t) => <li key={t} className="skill-chip">{t}</li>)}</ul>}
      <figure className="mt-8 overflow-hidden rounded-2xl border border-line bg-surface/60">
        <div className="aspect-[56/38] w-full"><ProjectGraphic slug={p.slug} /></div>
        <figcaption className="border-t border-line px-4 py-2.5 font-mono text-xs text-muted">How {p.name} works, in one loop</figcaption>
      </figure>
      <div className="prose-article mt-8">
        <h2>The problem</h2><p>{p.problem}</p>
        <h2>What I built</h2><ul>{p.built.map((b) => <li key={b}>{b}</li>)}</ul>
      </div>
      {p.image && <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-xl border border-line"><Image src={p.image} alt={`${p.name} screenshot`} fill sizes="768px" className="object-cover object-top" /></div>}
      <div className="prose-article mt-4">
        {p.results.length > 0 && (<><h2>Results</h2><ul>{p.results.map((r) => <li key={r} className="text-fg">{r}</li>)}</ul></>)}
        <h2>Stack</h2><p className="font-mono text-sm">{p.stack.join(" · ")}</p>
        {p.repo && <p><a href={p.repo}>View the code on GitHub</a></p>}
      </div>
    </article>
  );
}
