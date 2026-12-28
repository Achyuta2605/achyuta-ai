"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/lib/site";

const items = [
  { href: "/#work", at: "/projects", label: "My Best Work", icon: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9" },
  { href: "/videos", at: "/videos", label: "Videos", icon: "M4 5h16v14H4zM10 9l5 3-5 3z" },
  { href: "/blog", at: "/blog", label: "Writing", icon: "M5 4h14v16H5zM9 9h6M9 13h6" },
];

function useCurrent() {
  const path = usePathname();
  return (href: string) => (path === href || path.startsWith(`${href}/`) ? "page" : undefined) as "page" | undefined;
}

export function Nav() {
  const current = useCurrent();
  return (
    <header className="site on-dark sticky top-0 z-40 bg-stage text-white">
      <div className="wrap flex h-16 items-center justify-between gap-6">
        <Link href="/" className="display py-2 text-2xl">Achyuta M</Link>
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {items.map((i) => (
            <Link key={i.href} href={i.href} aria-current={current(i.at)} className="px-3.5 py-2.5 font-medium decoration-2 underline-offset-[6px] hover:underline aria-[current=page]:underline">{i.label}</Link>
          ))}
          <a href={site.links.linkedin} target="_blank" rel="me noopener" className="btn btn-solid ml-3 !min-h-11">Contact me</a>
        </nav>
        <Link href="/resume" className="py-3 font-medium underline decoration-2 underline-offset-4 md:hidden">Resume</Link>
      </div>
    </header>
  );
}

/** Phones get every destination at thumb height instead of a hidden menu. */
export function TabBar() {
  const current = useCurrent();
  const cls = "flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-semibold";
  const icon = (d: string) => <svg viewBox="0 0 24 24" className="size-5.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden><path d={d} /></svg>;
  return (
    <nav aria-label="Main" className="tabs fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-1px_0_var(--color-line)] md:hidden">
      {items.map((i) => (
        <Link key={i.href} href={i.href} aria-current={current(i.at)} className={`${cls} aria-[current=page]:bg-stage aria-[current=page]:text-white`}>{icon(i.icon)}{i.label}</Link>
      ))}
      <a href={site.links.linkedin} target="_blank" rel="me noopener" aria-label="Contact me on LinkedIn" className={`${cls} bg-warm`}>{icon("M3 5h18v14H3zM3 6l9 7 9-7")}Contact me</a>
    </nav>
  );
}
