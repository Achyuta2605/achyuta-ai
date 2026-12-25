import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { fmtDate, PostRow } from "@/components/Cards";
import { JsonLd } from "@/components/JsonLd";
import { headings, mdxComponents } from "@/components/Mdx";
import { getPost, getPosts } from "@/lib/posts";
import { breadcrumbs, personRef } from "@/lib/schema";
import { site, topics } from "@/lib/site";
import { MEDIA_BASE, videos } from "@/lib/videos";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return getPosts().map((p) => ({ slug: p.slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  const { meta } = post;
  return {
    title: meta.title, description: meta.description,
    alternates: { canonical: `/blog/${meta.slug}` },
    keywords: meta.keywords,
    openGraph: { type: "article", url: `/blog/${meta.slug}`, title: meta.title, description: meta.description, publishedTime: meta.date, modifiedTime: meta.updated ?? meta.date, authors: [site.name], section: topics[meta.topic]?.name },
  };
}

export default async function PostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const { meta, content } = post;
  const video = videos.find((v) => v.slug === meta.video && !v.draft);
  const all = getPosts().filter((p) => p.slug !== meta.slug);
  const related = [...all.filter((p) => p.topic === meta.topic), ...all.filter((p) => p.topic !== meta.topic)].slice(0, 3);
  const toc = [...headings(content), ...(meta.faq?.length ? [{ t: "Frequently asked questions", id: "faq" }] : [])];
  const tocList = <ul className="grid gap-1">{toc.map((h) => <li key={h.id}><a href={`#${h.id}`} className="block py-1.5 leading-snug underline-offset-4 hover:underline">{h.t}</a></li>)}</ul>;
  const url = `${site.url}/blog/${meta.slug}`;
  return (
    <article>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BlogPosting", headline: meta.title, description: meta.description, abstract: meta.tldr, datePublished: meta.date, dateModified: meta.updated ?? meta.date, image: meta.cover ? `${site.url}${meta.cover}` : `${url}/opengraph-image`, articleSection: topics[meta.topic]?.name, keywords: meta.keywords?.join(", "), author: { ...personRef, jobTitle: site.tagline, sameAs: [site.links.linkedin, site.links.github] }, publisher: personRef, mainEntityOfPage: url, url, inLanguage: "en" }} />
      <JsonLd data={breadcrumbs(["Writing", "/blog"], [topics[meta.topic]?.name, `/blog/topic/${meta.topic}`], [meta.title, `/blog/${meta.slug}`])} />
      {meta.faq && meta.faq.length > 0 && (
        <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: meta.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      )}

      <header className="bg-hivis">
        <div className="wrap pb-10 pt-6 sm:pb-14 sm:pt-10">
          <Link href={`/blog/topic/${meta.topic}`} className="inline-block py-2 font-semibold underline decoration-2 underline-offset-4">{topics[meta.topic]?.name}</Link>
          <h1 className="display mt-3 max-w-[22ch] text-[clamp(2.125rem,5vw,3.75rem)]">{meta.title}</h1>
          <p className="mt-6 flex flex-wrap gap-x-6 gap-y-1 font-medium"><span>By <Link href="/about" className="underline decoration-2 underline-offset-4">{site.name}</Link></span><time dateTime={meta.date}>{fmtDate(meta.date)}</time><span>{meta.minutes} min read</span></p>
        </div>
      </header>

      <div className="wrap grid gap-x-16 py-10 lg:grid-cols-[minmax(0,44rem)_minmax(0,1fr)] lg:py-14">
        <div className="min-w-0">
          {meta.tldr && (
            <section aria-label="Short answer" className="border-2 border-black p-5 sm:p-7">
              <h2 className="font-bold">Short answer</h2>
              <p className="mt-2 text-lg leading-relaxed">{meta.tldr}</p>
            </section>
          )}
          {toc.length > 2 && <details className="mt-5 border-b border-t border-line lg:hidden"><summary className="cursor-pointer py-3.5 font-bold">On this page</summary><nav aria-label="On this page" className="pb-4">{tocList}</nav></details>}
          {video && <video className="mt-9 max-h-[70vh] w-auto bg-black" controls preload="none" playsInline poster={`${MEDIA_BASE}/${video.cover}`} src={`${MEDIA_BASE}/${video.file}`} aria-label={video.title} />}
          <div className="prose-article mt-9"><MDXRemote source={content} components={mdxComponents} options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }} /></div>
          {meta.faq && meta.faq.length > 0 && (
            <section className="mt-16">
              <h2 id="faq" className="h3 scroll-mt-24 !text-[clamp(1.5rem,2.6vw,1.875rem)]">Frequently asked questions</h2>
              <div className="mt-5">{meta.faq.map((f) => (<div key={f.q} className="border-t border-line py-5"><h3 className="text-lg font-bold leading-snug">{f.q}</h3><p className="mt-2 text-body">{f.a}</p></div>))}</div>
            </section>
          )}
          <section aria-label="About the author" className="mt-14 flex items-start gap-5 bg-surface p-5 sm:p-7">
            <div className="relative size-18 shrink-0 overflow-hidden bg-hivis"><Image src="/images/achyuta-cutout.webp" alt="" fill sizes="72px" className="object-cover object-top" /></div>
            <div><p className="font-bold">Written by {site.name}</p><p className="mt-1 text-body">{site.tagline}. I build AI agents that companies can trust in production. <a href={site.links.linkedin} rel="me" className="link">Message me on LinkedIn</a> or <Link href="/projects" className="link">see my work</Link>.</p></div>
          </section>
        </div>
        {toc.length > 2 && <aside className="hidden lg:block"><nav aria-label="On this page" className="sticky top-24 max-h-[calc(100vh-7rem)] max-w-xs overflow-y-auto text-[0.9375rem]"><p className="mb-2 font-bold">On this page</p>{tocList}</nav></aside>}
      </div>

      {related.length > 0 && <aside className="bg-surface"><div className="wrap py-14"><h2 className="display h2">Read next</h2><ul className="mt-4">{related.map((p) => <PostRow key={p.slug} p={p} />)}</ul></div></aside>}
    </article>
  );
}
