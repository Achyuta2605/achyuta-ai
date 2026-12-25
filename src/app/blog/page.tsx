import type { Metadata } from "next";
import { PageHead } from "@/components/Cards";
import { JsonLd } from "@/components/JsonLd";
import { PostList } from "@/components/PostList";
import { getPosts } from "@/lib/posts";
import { breadcrumbs, personRef } from "@/lib/schema";
import { site, topics, type TopicSlug } from "@/lib/site";

export const metadata: Metadata = { title: "Writing on AI system design and agents", description: "In-depth articles by Achyuta M on AI system design, agents, RAG retrieval, LLM serving and AI security. Every claim links to its source.", alternates: { canonical: "/blog", types: { "application/rss+xml": "/rss.xml" } } };

export default function Blog() {
  const posts = getPosts();
  const used = (Object.keys(topics) as TopicSlug[]).filter((t) => posts.some((p) => p.topic === t)).map((t) => ({ slug: t, name: topics[t].name, blurb: topics[t].blurb }));
  return (
    <>
      <JsonLd data={breadcrumbs(["Writing", "/blog"])} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Blog", name: `${site.name}: writing on AI engineering`, url: `${site.url}/blog`, author: personRef, blogPost: posts.map((p) => ({ "@type": "BlogPosting", headline: p.title, url: `${site.url}/blog/${p.slug}`, datePublished: p.date })) }} />
      <PageHead title="Writing">Deep dives on how AI works in real companies. Every claim links to its source.</PageHead>
      <div className="wrap section !pt-10">
        <PostList topics={used} posts={posts.map((p) => ({ slug: p.slug, title: p.title, description: p.description, date: p.date, topic: p.topic, minutes: p.minutes, find: [p.title, p.description, topics[p.topic]?.name, ...(p.keywords ?? [])].join(" ").toLowerCase() }))} />
      </div>
    </>
  );
}
