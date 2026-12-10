import Link from "next/link";
import { site } from "@/lib/site";

const items = [
  { href: "/#work", label: "My Best Work" },
  { href: "/videos", label: "Videos" },
  { href: "/blog", label: "Writing" },
];

export function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-bg/80 backdrop-blur">
      <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="font-display text-2xl leading-none tracking-tight">Achyuta M</Link>
        <ul className="flex items-center gap-4 text-[13px] text-muted sm:gap-8 sm:text-sm">
          {items.map((i) => (
            <li key={i.href}><Link className="hover:text-fg" href={i.href}>{i.label}</Link></li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-10 text-sm text-muted sm:flex-row sm:justify-between sm:px-6">
        <p>© {new Date().getFullYear()} {site.name}. {site.role}.</p>
        <div className="flex gap-5">
          <Link href="/about">About</Link>
          <Link href="/resume">Resume</Link>
          {site.links.linkedin && <a href={site.links.linkedin} rel="me">LinkedIn</a>}
          <a href={site.links.github} rel="me">GitHub</a>
          <a href="/rss.xml">RSS</a>
        </div>
      </div>
    </footer>
  );
}
