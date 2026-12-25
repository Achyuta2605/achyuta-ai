import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PostRow, VideoCard } from "@/components/Cards";
import { GateDemo } from "@/components/GateDemo";
import { Highlight } from "@/components/Highlight";
import { JsonLd } from "@/components/JsonLd";
import { ReplayDemo } from "@/components/ReplayDemo";
import { abilities, outcome } from "@/lib/abilities";
import { getPosts } from "@/lib/posts";
import { projects } from "@/lib/projects";
import { person, projectSchema } from "@/lib/schema";
import { site } from "@/lib/site";
import { publishedVideos } from "@/lib/videos";

export const metadata: Metadata = {
  title: { absolute: `${site.name} | Full-stack AI Engineer: agents, RAG, evals, guardrails` },
  description: "Achyuta M is a full-stack AI engineer who builds production AI agents end to end: RAG, model routing, guardrails, evals, latency and cost. See the work.",
  alternates: { canonical: "/", types: { "application/rss+xml": "/rss.xml" } },
};

const facts = [
  ["Now", "AI Developer at Cognizant, healthcare and life sciences"],
  ["Builds", site.focus],
  ["Open to", "AI engineer and forward deployed engineer roles"],
  ["Based in", `${site.location}. Remote, US, Europe and UAE welcome`],
];

export default function Home() {
  const posts = getPosts();
  const videos = [...publishedVideos].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);
  const gate = projects.find((p) => p.slug === "agentoverwatch")!;
  const warp = projects.find((p) => p.slug === "tracewarp")!;

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ProfilePage", url: site.url, name: `${site.name}, ${site.tagline}`, dateModified: posts[0]?.date, mainEntity: person, hasPart: projects.map(projectSchema) }} />

      <section className="overflow-hidden bg-hivis">
        <div className="wrap grid md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:gap-6">
          <div className="pt-6 md:pb-20 md:pt-16 lg:pt-20">
            <h1 className="display text-[clamp(2.75rem,6.6vw,5.5rem)]"><span className="block">Achyuta M</span><span className="block">Full-stack AI Engineer</span></h1>
            <p className="lead mt-5 max-w-[34ch] font-medium md:mt-7 md:max-w-[40ch]">I build AI agents that companies can trust in production, and the tools that prove it.</p>
            <div className="mt-6 flex flex-wrap gap-3 md:mt-9">
              <a href={site.links.linkedin} target="_blank" rel="me noopener" className="btn btn-solid">Contact me</a>
              <Link href="#work" className="btn btn-line">See my work</Link>
              <a href={site.links.github} rel="me" className="hidden items-center px-3 font-bold underline decoration-2 underline-offset-4 sm:inline-flex">GitHub</a>
            </div>
          </div>
          <div className="relative mx-auto mt-2 aspect-[800/650] w-full max-w-[25rem] self-end md:mt-0 md:max-w-none lg:-mr-6 lg:w-[calc(100%+1.5rem)]">
            <Image src="/images/achyuta-cutout.webp" alt="Portrait of Achyuta M, full-stack AI engineer" fill priority sizes="(min-width: 768px) 45vw, 400px" className="object-cover object-top" />
          </div>
        </div>
      </section>

      <section aria-label="At a glance" className="bg-black text-white">
        <dl className="wrap grid gap-x-10 gap-y-6 py-8 sm:grid-cols-2 lg:grid-cols-4 lg:py-10">
          {facts.map(([k, v]) => <div key={k}><dt className="font-bold text-hivis">{k}</dt><dd className="mt-1 leading-snug">{v}</dd></div>)}
        </dl>
      </section>

      <section id="work" className="section">
        <div className="wrap">
          <h2 className="display h1">Work I am most proud of</h2>

          <article className="mt-12 md:mt-16">
            <div className="grid gap-x-14 gap-y-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              <h3 className="display h2">{gate.name}</h3>
              <div>
                <p className="lead max-w-[60ch] text-body"><Highlight text={gate.summary!} className="font-bold text-black" /></p>
                <p className="mt-4 flex flex-wrap gap-x-7 gap-y-1"><Link className="link py-2" href="/projects/agentoverwatch">Read the case study</Link><a className="link py-2" href={gate.repo}>Code on GitHub</a></p>
              </div>
            </div>
            <div className="mt-8"><GateDemo /></div>
            <p className="mt-3 text-[0.9375rem] text-muted">A simplified replay of how AgentOverwatch decides. No real tools are called here.</p>
          </article>

          <article className="mt-20 md:mt-28">
            <div className="grid gap-x-14 gap-y-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              <h3 className="display h2">{warp.name}</h3>
              <div>
                <p className="lead max-w-[60ch] text-body"><Highlight text={warp.summary!} className="font-bold text-black" /></p>
                <p className="mt-4 flex flex-wrap gap-x-7 gap-y-1"><Link className="link py-2" href="/projects/tracewarp">Read the case study</Link><a className="link py-2" href={warp.repo}>Code on GitHub</a></p>
              </div>
            </div>
            <div className="mt-8"><ReplayDemo /></div>
            <p className="mt-3 text-[0.9375rem] text-muted">Cost, time and answers are totals from 30 recorded runs. The tool path is one of those runs.</p>
          </article>
        </div>
      </section>

      <section id="abilities" className="section bg-surface">
        <div className="wrap grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="display h2">How I take a company from “we want AI” to agents in production</h2>
          </div>
          <div>
            <ol>
              {abilities.map((a, i) => (
                <li key={a.title} className="grid grid-cols-[2.75rem_1fr] border-t border-[#c3cccc] py-6 first:border-t-0 first:pt-0 sm:grid-cols-[4rem_1fr]">
                  <span aria-hidden className="display tabular text-3xl">{i + 1}</span>
                  <div>
                    <h3 className="h3">{a.title}</h3>
                    <p className="mt-2 max-w-[62ch] text-body"><Highlight text={a.detail} className="font-bold text-black" /></p>
                    <p className="mt-2 text-[0.9375rem] text-muted">{a.skill}{a.proof && <>. Proof: <Link className="link inline-block py-1 text-black" href={a.proof.href}>{a.proof.label}</Link></>}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-4 bg-hivis p-6 sm:p-8">
              <h3 className="display text-3xl">{outcome.title}</h3>
              <p className="lead mt-3 max-w-[56ch] font-medium">{outcome.detail.replace(/\*\*/g, "")}</p>
            </div>
          </div>
        </div>
      </section>

      <section id="writing" className="section">
        <div className="wrap grid gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="display h2">Writing</h2>
            <p className="lead mt-4 max-w-[36ch] text-body">In-depth articles on AI system design, three times a week. Every claim links to its source.</p>
            <Link href="/blog" className="btn btn-line mt-6">All {posts.length} articles</Link>
          </div>
          <ul className="-mt-6">{posts.slice(0, 5).map((p) => <PostRow key={p.slug} p={p} />)}</ul>
        </div>
      </section>

      <section id="videos" className="section overflow-hidden bg-surface">
        <div className="wrap flex flex-wrap items-end justify-between gap-6">
          <div><h2 className="display h2">Videos</h2><p className="lead mt-4 max-w-[44ch] text-body">Ninety-second explainers on why companies struggle with AI, and how the good ones fix it.</p></div>
          <Link href="/videos" className="btn btn-line">All videos</Link>
        </div>
        <ul className="wrap no-scrollbar mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-[clamp(1.25rem,4vw,2.5rem)] pb-2 lg:grid lg:grid-cols-6">
          {videos.map((v) => <li key={v.slug} className="w-[58vw] max-w-56 shrink-0 snap-start lg:w-auto"><VideoCard v={v} /></li>)}
        </ul>
      </section>
    </>
  );
}
