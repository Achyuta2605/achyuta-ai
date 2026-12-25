import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { VideoCard } from "@/components/Cards";
import { JsonLd } from "@/components/JsonLd";
import { getPosts } from "@/lib/posts";
import { breadcrumbs, personRef } from "@/lib/schema";
import { site } from "@/lib/site";
import { MEDIA_BASE, publishedVideos, series } from "@/lib/videos";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return publishedVideos.map((v) => ({ slug: v.slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const v = publishedVideos.find((x) => x.slug === slug);
  return v ? { title: v.title, description: v.summary, alternates: { canonical: `/videos/${v.slug}` }, openGraph: { type: "video.other", url: `/videos/${v.slug}`, title: v.title, description: v.summary, images: [`${MEDIA_BASE}/${v.cover}`] } } : {};
}

export default async function VideoPage({ params }: Props) {
  const { slug } = await params;
  const v = publishedVideos.find((x) => x.slug === slug);
  if (!v) notFound();
  const abs = (f: string) => (MEDIA_BASE.startsWith("http") ? `${MEDIA_BASE}/${f}` : `${site.url}${MEDIA_BASE}/${f}`);
  const article = v.article ?? getPosts().find((p) => p.video === v.slug)?.slug;
  const more = publishedVideos.filter((x) => x.seriesKey === v.seriesKey && x.slug !== v.slug).sort((a, b) => (a.part ?? 0) - (b.part ?? 0));
  const at = more.findIndex((x) => (x.part ?? 0) > (v.part ?? 0));
  const next = (at < 0 ? more : [...more.slice(at), ...more.slice(0, at)]).slice(0, 4);
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "VideoObject", name: v.title, description: v.summary, thumbnailUrl: abs(v.cover), contentUrl: abs(v.file), url: `${site.url}/videos/${v.slug}`, uploadDate: `${v.date}T00:00:00Z`, duration: `PT${Math.floor(v.seconds / 60)}M${Math.round(v.seconds % 60)}S`, creator: personRef }} />
      <JsonLd data={breadcrumbs(["Videos", "/videos"], [v.title, `/videos/${v.slug}`])} />
      <div className="on-dark bg-stage text-white">
        <div className="wrap grid items-center gap-x-16 gap-y-8 pb-12 pt-6 md:grid-cols-[minmax(0,1fr)_auto] md:py-12">
          <div>
            <Link href="/videos" className="inline-block py-2 font-semibold underline decoration-2 underline-offset-4">{series[v.seriesKey].name}{v.part ? `, Part ${v.part}` : ""}</Link>
            <h1 className="display mt-3 text-[clamp(2.25rem,5vw,4rem)]">{v.title}</h1>
            <p className="lead mt-5 max-w-[44ch] font-medium">{v.summary}</p>
            {(article || v.linkedin) && <div className="mt-7 flex flex-wrap gap-3">{article && <Link href={`/blog/${article}`} className="btn btn-solid">Read the full breakdown</Link>}{v.linkedin && <a href={v.linkedin} className="btn btn-line">Discuss on LinkedIn</a>}</div>}
          </div>
          <video className="aspect-[9/16] max-h-[76vh] w-auto justify-self-center rounded-2xl bg-ink" controls playsInline preload="metadata" poster={`${MEDIA_BASE}/${v.cover}`} src={`${MEDIA_BASE}/${v.file}`} aria-label={v.title} />
        </div>
      </div>
      {next.length > 0 && <div className="wrap section !pt-12"><h2 className="display h2">Watch next</h2><ul className="mt-8 grid grid-cols-2 gap-x-5 gap-y-9 md:grid-cols-4">{next.map((x) => <li key={x.slug}><VideoCard v={x} sizes="(min-width: 768px) 280px, 46vw" /></li>)}</ul></div>}
    </>
  );
}
