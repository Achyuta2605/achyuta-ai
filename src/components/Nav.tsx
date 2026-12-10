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
          <li className="hidden sm:block">
            <a href={site.links.linkedin} target="_blank" rel="me noopener" className="rounded-full bg-fg px-4 py-2 text-sm font-medium text-bg transition hover:bg-accent">Contact me</a>
          </li>
        </ul>
      </nav>
    </header>
  );
}

/** On phones the nav has no room, so Contact me floats at the bottom. */
export function MobileContact() {
  return (
    <a href={site.links.linkedin} target="_blank" rel="me noopener" className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-50 -translate-x-1/2 rounded-full bg-fg px-6 py-3 text-sm font-medium text-bg shadow-[0_8px_30px_rgba(0,0,0,.6)] transition active:scale-[0.97] sm:hidden">
      Contact me on LinkedIn
    </a>
  );
}

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line pb-16 sm:pb-0">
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
