import { Abilities } from "@/components/Abilities";
import { ProjectCarousel, type Slide } from "@/components/ProjectCarousel";
import { abilities } from "@/lib/abilities";
import { projects } from "@/lib/projects";

// PLACEHOLDER: until Achyuta sends the final project list, show the built
// projects plus one "next build" slide so the layout with 3 dots is visible.
const upcoming: Slide = { slug: "next-build", name: "Next build", summary: "My next production AI system is in progress. It lands here when it ships.", tags: [] };

export default function Home() {
  const slides: Slide[] = [
    ...projects.filter((p) => p.featured).map((p) => ({ slug: p.slug, name: p.name, summary: p.summary ?? p.tagline, tags: p.tags ?? [], href: `/projects/${p.slug}` })),
    upcoming,
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <section className="enter pb-10 pt-12 text-center sm:pb-12 sm:pt-16">
        <h1 className="font-display text-3xl leading-none text-fg/90 sm:text-4xl">Full-stack AI Engineer</h1>
        <p className="mx-auto mt-4 max-w-4xl font-display text-5xl leading-[1.02] tracking-[-0.01em] text-balance sm:text-7xl lg:text-8xl">Work I am most proud of…</p>
      </section>

      <section id="work" aria-label="My best work" className="scroll-mt-20 pb-24">
        <ProjectCarousel slides={slides} />
      </section>

      <section id="abilities" className="scroll-mt-20 border-t border-line pt-20 sm:pt-28">
        <h2 className="text-center font-display text-5xl leading-none sm:text-6xl">My Abilities</h2>
        <Abilities items={abilities} />
      </section>
    </div>
  );
}
