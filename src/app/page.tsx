import Link from "next/link";
import { ParticlePortrait } from "@/components/ParticlePortrait";
import { PostRow, ProjectCard, VideoCard, SectionHeader } from "@/components/Cards";
import { getPosts } from "@/lib/posts";
import { projects } from "@/lib/projects";
import { publishedVideos } from "@/lib/videos";
import { site } from "@/lib/site";

export default function Home() {
  const posts = getPosts();
  const latestPosts = [...posts].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5);
  const building = projects.find((p) => p.slug === "tracewarp");
  const featuredProjects = projects.filter((p) => p.featured).slice(0, 3);
  const latestVideos = [...publishedVideos].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 4);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6">
      <section className="grid items-center gap-10 pb-16 pt-12 md:grid-cols-[1.15fr_1fr] md:pb-28 md:pt-24">
        <div className="enter">
          <h1 className="font-display text-[2.75rem] leading-[1.02] tracking-[-0.01em] text-balance sm:text-6xl lg:text-[4.25rem]">
            I build production AI agents, and the <em className="text-accent">guardrails</em> that keep them safe.
          </h1>
          <p className="mt-7 max-w-[34rem] text-[1.0625rem] leading-relaxed text-muted">{site.summary}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/projects" className="rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-bg transition hover:bg-accent active:scale-[0.98]">See my work</Link>
            <Link href="/resume" className="rounded-full border border-line px-5 py-2.5 text-sm transition hover:border-accent active:scale-[0.98]">Resume</Link>
            {site.links.linkedin ? <a href={site.links.linkedin} className="rounded-full border border-line px-5 py-2.5 text-sm transition hover:border-accent active:scale-[0.98]">LinkedIn</a> : <a href={site.links.github} className="rounded-full border border-line px-5 py-2.5 text-sm transition hover:border-accent active:scale-[0.98]">GitHub</a>}
          </div>
          {building && (
            <Link href={`/projects/${building.slug}`} className="group mt-10 flex max-w-md items-start gap-3 border-t border-line pt-5 text-sm">
              <span className="mt-1.5 size-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_0_4px_rgba(52,211,153,0.15)]" aria-hidden />
              <span className="text-muted"><span className="text-fg">Latest build: {building.name}.</span> <span className="draw">{building.tagline}</span></span>
            </Link>
          )}
        </div>
        <ParticlePortrait className="aspect-square w-full max-w-[460px] justify-self-center" />
      </section>

      <section className="py-14">
        <SectionHeader title="Selected projects" href="/projects" />
        <div className="grid gap-6 md:grid-cols-2">{featuredProjects.map((p) => <ProjectCard key={p.slug} p={p} />)}</div>
      </section>

      <section className="py-14">
        <SectionHeader title="Writing" href="/blog" label="All articles" />
        <ul className="border-b border-line">{latestPosts.map((p) => <PostRow key={p.slug} p={p} />)}</ul>
      </section>

      <section className="py-14">
        <SectionHeader title="Latest videos" href="/videos" />
        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">{latestVideos.map((v) => <VideoCard key={v.slug} v={v} />)}</div>
      </section>

      <section className="grid gap-8 py-14 md:grid-cols-2">
        <div>
          <h2 className="mb-5 font-display text-3xl leading-none">Experience</h2>
          {site.experience.map((e) => (
            <div key={e.company} className="border-l border-line pl-4">
              <p className="font-medium">{e.title} · {e.company}</p>
              <p className="text-sm text-muted">{e.start} – {e.end}</p>
            </div>
          ))}
        </div>
        <div>
          <h2 className="mb-5 font-display text-3xl leading-none">Education</h2>
          {site.education.map((e) => (
            <div key={e.school} className="border-l border-line pl-4">
              <p className="font-medium">{e.degree}</p>
              <p className="text-sm text-muted">{e.school}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
