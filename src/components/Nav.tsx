"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/lib/site";

const items = [
  { href: "/projects", label: "Work", icon: "M4 7h16v12H4zM9 7V4h6v3" },
  { href: "/blog", label: "Writing", icon: "M5 4h14v16H5zM9 9h6M9 13h6" },
  { href: "/videos", label: "Videos", icon: "M4 5h16v14H4zM10 9l5 3-5 3z" },
  { href: "/about", label: "About", icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.6-6 8-6s8 2 8 6" },
];

function useCurrent() {
  const path = usePathname();
  return (href: string) => (path === href || path.startsWith(`${href}/`) ? "page" : undefined) as "page" | undefined;
}

export function Nav() {
  const current = useCurrent();
  return (
    <header className="site sticky top-0 z-40 bg-hivis">
      <div className="wrap flex h-16 items-center justify-between gap-6">
        <Link href="/" className="py-2 text-xl font-extrabold tracking-tight">Achyuta M</Link>
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {items.map((i) => (
            <Link key={i.href} href={i.href} aria-current={current(i.href)} className="px-3.5 py-2.5 font-semibold decoration-[3px] underline-offset-[6px] hover:underline aria-[current=page]:underline">{i.label}</Link>
          ))}
          <Link href="/resume" aria-current={current("/resume")} className="px-3.5 py-2.5 font-semibold decoration-[3px] underline-offset-[6px] hover:underline aria-[current=page]:underline">Resume</Link>
          <a href={site.links.linkedin} target="_blank" rel="me noopener" className="btn btn-solid ml-3">Contact me</a>
        </nav>
        <Link href="/resume" className="py-3 font-semibold underline decoration-2 underline-offset-4 md:hidden">Resume</Link>
      </div>
    </header>
  );
}

/** Phones get every destination at thumb height instead of a hidden menu. */
export function TabBar() {
  const current = useCurrent();
  const cls = "flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-semibold";
  const icon = (d: string) => <svg viewBox="0 0 24 24" className="size-5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden><path d={d} /></svg>;
  return (
    <nav aria-label="Main" className="tabs fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t-2 border-black bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      {items.map((i) => (
        <Link key={i.href} href={i.href} aria-current={current(i.href)} className={`${cls} aria-[current=page]:bg-hivis`}>{icon(i.icon)}{i.label}</Link>
      ))}
      <a href={site.links.linkedin} target="_blank" rel="me noopener" className={`${cls} bg-black text-white`}>{icon("M3 5h18v14H3zM3 6l9 7 9-7")}Contact</a>
    </nav>
  );
}
