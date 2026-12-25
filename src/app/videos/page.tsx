import type { Metadata } from "next";
import { PageHead, VideoCard } from "@/components/Cards";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbs } from "@/lib/schema";
import { publishedVideos, series } from "@/lib/videos";

export const metadata: Metadata = { title: "Videos: AI agents and AI adoption", description: "Ninety-second visual explainers by Achyuta M on how AI agents work and why companies struggle to adopt AI, with real company examples.", alternates: { canonical: "/videos" } };

export default function Videos() {
  return (
    <>
      <JsonLd data={breadcrumbs(["Videos", "/videos"])} />
      <PageHead title="Videos">Animated explainers, organized by series. Each one has a full written version.</PageHead>
      <div className="wrap section grid gap-16 !pt-12">
        {(Object.keys(series) as (keyof typeof series)[]).map((k) => {
          const list = publishedVideos.filter((v) => v.seriesKey === k).sort((a, b) => (a.part ?? 0) - (b.part ?? 0));
          if (!list.length) return null;
          return (
            <section key={k}>
              <h2 className="display h2">{series[k].name}</h2>
              <p className="lead mt-3 text-body">{series[k].blurb}</p>
              <ul className="mt-8 grid grid-cols-2 gap-x-5 gap-y-9 md:grid-cols-4">{list.map((v) => <li key={v.slug}><VideoCard v={v} sizes="(min-width: 768px) 280px, 46vw" /></li>)}</ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
