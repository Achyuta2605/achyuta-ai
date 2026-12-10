import Link from "next/link";
import { Abilities } from "@/components/Abilities";
import { ProjectCarousel, type Slide } from "@/components/ProjectCarousel";
import { abilities } from "@/lib/abilities";
import { projects } from "@/lib/projects";
import { site } from "@/lib/site";

// PLACEHOLDER: until Achyuta sends the final project list, show the built
// projects plus one "next build" slide so the 3-slide layout is visible.
const upcoming: Slide = { slug: "next-build", name: "Next build", tagline: "My next AI product is in progress. It lands here when it ships.", status: "In progress", stack: [] };

export default function Home() {
  const slides: Slide[] = [
    ...projects.filter((p) => p.featured).map((p) => ({ slug: p.slug, name: p.name, tagline: p.tagline, status: p.status, stack: p.stack, href: `/projects/${p.slug}` })),
    upcoming,
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <section className="enter pb-12 pt-16 text-center sm:pt-24 md:pb-16">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">{site.role} · agents, evals, AI security</p>
        <h1 className="mx-auto mt-6 max-w-4xl font-display text-5xl leading-[1.02] tracking-[-0.01em] text-balance sm:text-7xl lg:text-8xl">
          Work I am most <em className="text-accent">proud</em> of…
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-muted">Production AI systems I designed, built and measured. Pick one to see what I did.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {site.links.linkedin && <a href={site.links.linkedin} className="rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-bg transition hover:bg-accent active:scale-[0.98]">Contact me on LinkedIn</a>}
          <Link href="/resume" className="rounded-full border border-line px-5 py-2.5 text-sm transition hover:border-accent active:scale-[0.98]">Resume</Link>
        </div>
      </section>

      <section id="work" aria-label="My best work" className="scroll-mt-20 pb-24">
        <ProjectCarousel slides={slides} />
      </section>

      <section id="abilities" className="scroll-mt-20 border-t border-line py-20 sm:py-28">
        <h2 className="text-center font-display text-5xl leading-none sm:text-6xl">My Abilities</h2>
        <p className="mx-auto mb-14 mt-5 max-w-xl text-center text-muted">I build production agentic systems that are <span className="text-fg">reliable</span> and <span className="text-fg">safe</span>, end to end.</p>
        <Abilities items={abilities} />
      </section>
    </div>
  );
}
