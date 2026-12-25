import Link from "next/link";
import { site, topics } from "@/lib/site";
import { projects } from "@/lib/projects";

const col = "grid content-start gap-1";
const a = "inline-block py-2 hover:underline underline-offset-4 decoration-2";

export function Footer() {
  return (
    <footer className="site bg-black pb-24 text-white md:pb-0 [&_:focus-visible]:outline-hivis [&_:focus-visible]:shadow-none">
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-10 py-16 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div className="col-span-2 md:col-span-1">
          <p className="display text-3xl">Hiring an AI engineer?</p>
          <p className="mt-3 max-w-sm text-white/80">Message me on LinkedIn. Tell me what you want AI to do, and I will tell you how I would build it.</p>
          <a href={site.links.linkedin} target="_blank" rel="me noopener" className="btn mt-6 border-hivis bg-hivis text-black hover:border-white hover:bg-white">Contact me on LinkedIn</a>
        </div>
        <div className={col}><h2 className="mb-1 font-bold">Work</h2>{projects.map((p) => <Link key={p.slug} className={a} href={`/projects/${p.slug}`}>{p.name}</Link>)}<Link className={a} href="/videos">Videos</Link></div>
        <div className={col}><h2 className="mb-1 font-bold">Writing</h2>{Object.entries(topics).map(([k, t]) => <Link key={k} className={a} href={`/blog/topic/${k}`}>{t.name}</Link>)}</div>
        <div className={col}><h2 className="mb-1 font-bold">Achyuta M</h2><Link className={a} href="/about">About</Link><Link className={a} href="/resume">Resume</Link><a className={a} href={site.links.linkedin} rel="me">LinkedIn</a><a className={a} href={site.links.github} rel="me">GitHub</a><a className={a} href="/rss.xml">RSS feed</a></div>
      </div>
    </footer>
  );
}
