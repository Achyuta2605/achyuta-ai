import Link from "next/link";
import { site } from "@/lib/site";

const a = "py-2.5 underline-offset-4 hover:underline";

export function Footer() {
  return (
    <footer className="site on-dark bg-ink pb-16 text-white md:pb-0">
      <div className="wrap flex flex-col gap-3 py-10 md:flex-row md:items-center md:justify-between">
        <p>© {new Date().getFullYear()} {site.name}. {site.role}.</p>
        <div className="flex flex-wrap gap-x-6">
          <Link className={a} href="/about">About</Link>
          <Link className={a} href="/resume">Resume</Link>
          <a className={a} href={site.links.linkedin} rel="me">LinkedIn</a>
          <a className={a} href={site.links.github} rel="me">GitHub</a>
          <a className={a} href="/rss.xml">RSS</a>
        </div>
      </div>
    </footer>
  );
}
