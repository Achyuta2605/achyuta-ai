import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbs } from "@/lib/schema";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "About, skills and contact", description: "Achyuta M is a full-stack AI engineer in India, building production AI agents at Cognizant. Skills, target roles and how to get in touch.", alternates: { canonical: "/about" } };

export default function About() {
  return (
    <>
      <JsonLd data={breadcrumbs(["About", "/about"])} />
      <div className="on-dark bg-stage text-white">
        <div className="wrap grid items-center gap-x-14 gap-y-8 py-10 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:py-16">
          <div>
            <h1 className="display h1">About me</h1>
            <p className="lead mt-6 max-w-[54ch]">{site.summary}</p>
            <div className="mt-8 flex flex-wrap gap-3"><a href={site.links.linkedin} target="_blank" rel="me noopener" className="btn btn-solid">Contact me</a><Link href="/resume" className="btn btn-line">Resume</Link></div>
          </div>
          <div className="relative mx-auto aspect-square w-full max-w-88 overflow-hidden rounded-[1.75rem] bg-warm max-md:-order-1 md:max-w-none"><Image src="/images/achyuta-cutout.webp" alt={`${site.name}, ${site.role}`} fill priority sizes="(min-width: 768px) 38vw, 352px" className="object-cover object-top" /></div>
        </div>
      </div>
      <div className="wrap section grid gap-16 !pt-14">
        <section className="grid gap-x-14 gap-y-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"><h2 className="display h2">What I am looking for</h2><p className="lead text-body">{site.openTo}.</p></section>
        <section className="grid gap-x-14 gap-y-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"><h2 className="display h2">Skills</h2><ul className="flex flex-wrap content-start gap-2.5">{site.skills.map((s) => <li key={s} className="panel !rounded-xl px-4 py-2.5 font-medium">{s}</li>)}</ul></section>
      </div>
    </>
  );
}
