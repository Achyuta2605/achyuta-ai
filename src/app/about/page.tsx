import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbs } from "@/lib/schema";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "About, skills and contact", description: "Achyuta M is a full-stack AI engineer in Chennai, India, building production AI agents at Cognizant. Skills, target roles and how to get in touch.", alternates: { canonical: "/about" } };

export default function About() {
  return (
    <>
      <JsonLd data={breadcrumbs(["About", "/about"])} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: site.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      <div className="overflow-hidden bg-hivis">
        <div className="wrap grid md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:gap-10">
          <div className="pt-10 md:py-16">
            <h1 className="display h1">About Achyuta M</h1>
            <p className="lead mt-6 max-w-[52ch] font-medium">{site.summary}</p>
            <div className="mt-8 flex flex-wrap gap-3"><a href={site.links.linkedin} target="_blank" rel="me noopener" className="btn btn-solid">Contact me</a><Link href="/resume" className="btn btn-line">Resume</Link></div>
          </div>
          <div className="relative mx-auto mt-8 aspect-[800/650] w-full max-w-96 self-end md:mt-0 md:max-w-none"><Image src="/images/achyuta-cutout.webp" alt="Portrait of Achyuta M" fill priority sizes="(min-width: 768px) 38vw, 384px" className="object-cover object-top" /></div>
        </div>
      </div>
      <div className="wrap section grid gap-16 !pt-14">
        <section className="grid gap-x-14 gap-y-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <h2 className="display h2">Skills</h2>
          <ul className="grid grid-cols-2 gap-x-6 sm:gap-x-10">{site.skills.map((s) => <li key={s} className="border-b border-line py-2.5 leading-snug">{s}</li>)}</ul>
        </section>
        <section className="grid gap-x-14 gap-y-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <h2 className="display h2">Questions recruiters ask</h2>
          <div>{site.faq.map((f) => <div key={f.q} className="border-t border-line py-6 first:border-t-0 first:pt-0"><h3 className="h3">{f.q}</h3><p className="mt-2 max-w-[62ch] text-body">{f.a}</p></div>)}</div>
        </section>
      </div>
    </>
  );
}
