import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { PrintButton } from "@/components/PrintButton";
import { projects } from "@/lib/projects";
import { breadcrumbs } from "@/lib/schema";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Resume, Full-stack AI Engineer", description: "Resume of Achyuta M, full-stack AI engineer: experience at Cognizant, open source AI agent projects with measured results, skills and education.", alternates: { canonical: "/resume" } };

const row = "grid gap-x-10 gap-y-3 border-t-2 border-black py-7 md:grid-cols-[11rem_1fr]";

export default function Resume() {
  return (
    <div className="wrap max-w-5xl py-10 sm:py-16">
      <JsonLd data={breadcrumbs(["Resume", "/resume"])} />
      <header className="flex flex-wrap items-end justify-between gap-6 pb-9">
        <div>
          <h1 className="display h1">{site.name}</h1>
          <p className="lead mt-3 font-semibold">{site.tagline}, {site.location}</p>
          <p className="mt-2 flex flex-wrap gap-x-6"><a className="link py-1" href={site.links.linkedin} rel="me">linkedin.com/in/achyuta-m-51b823224</a><a className="link py-1" href={site.links.github} rel="me">github.com/Achyuta2605</a></p>
        </div>
        <PrintButton />
      </header>
      <section className={row}><h2 className="font-bold">Summary</h2><p className="max-w-[68ch]">{site.summary}</p></section>
      <section className={row}><h2 className="font-bold">Experience</h2>
        <div>{site.experience.map((e) => (
          <div key={e.company}><h3 className="h3">{e.title}, {e.company}</h3><p className="text-muted">{e.start} to {e.end.toLowerCase()}</p><ul className="mt-2 list-[square] pl-5">{e.points.map((p) => <li key={p}>{p}</li>)}</ul></div>
        ))}</div>
      </section>
      <section className={row}><h2 className="font-bold">Projects</h2>
        <div className="grid gap-7">{projects.map((p) => (
          <div key={p.slug}><h3 className="h3"><Link href={`/projects/${p.slug}`} className="hover:underline">{p.name}</Link></h3><p className="mt-1">{p.tagline}</p><ul className="mt-2 list-[square] pl-5 text-body">{p.results.map((r) => <li key={r} className="my-1">{r}</li>)}</ul><p className="mt-2 text-[0.9375rem] text-muted">{p.stack.join(", ")}</p></div>
        ))}</div>
      </section>
      <section className={row}><h2 className="font-bold">Skills</h2><p className="max-w-[68ch]">{site.skills.join(", ")}</p></section>
      <section className={row}><h2 className="font-bold">Education</h2><div>{site.education.map((e) => <div key={e.school}><h3 className="h3">{e.degree}</h3><p className="text-muted">{e.school}</p></div>)}</div></section>
    </div>
  );
}
