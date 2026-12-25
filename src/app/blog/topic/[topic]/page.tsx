import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHead, PostRow } from "@/components/Cards";
import { JsonLd } from "@/components/JsonLd";
import { TopicNav } from "@/components/TopicNav";
import { getPosts } from "@/lib/posts";
import { breadcrumbs } from "@/lib/schema";
import { topics, type TopicSlug } from "@/lib/site";

type Props = { params: Promise<{ topic: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return Object.keys(topics).map((topic) => ({ topic })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { topic } = await params;
  const t = topics[topic as TopicSlug];
  return t ? { title: `${t.name} articles`, description: `${t.blurb} In-depth, sourced articles by Achyuta M, full-stack AI engineer.`, alternates: { canonical: `/blog/topic/${topic}` } } : {};
}

export default async function Topic({ params }: Props) {
  const slug = (await params).topic as TopicSlug;
  const t = topics[slug];
  if (!t) notFound();
  const posts = getPosts().filter((p) => p.topic === slug);
  return (
    <>
      <JsonLd data={breadcrumbs(["Writing", "/blog"], [t.name, `/blog/topic/${slug}`])} />
      <PageHead title={t.name}>{t.blurb}</PageHead>
      <div className="wrap section !pt-10">
        <TopicNav current={slug} />
        <ul className="mt-6">{posts.map((p) => <PostRow key={p.slug} p={p} as="h2" />)}</ul>
        {posts.length === 0 && <p className="mt-10">No articles here yet. Pick another topic above.</p>}
      </div>
    </>
  );
}
