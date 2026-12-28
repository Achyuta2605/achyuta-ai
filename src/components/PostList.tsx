"use client";

import Link from "next/link";
import { useState } from "react";
import { PostRow, type PostSummary } from "@/components/Cards";

type Group = { slug: string; name: string; blurb: string };

/** All posts are in the HTML, grouped by topic; typing narrows them. */
export function PostList({ posts, topics }: { posts: (PostSummary & { find: string })[]; topics: Group[] }) {
  const [q, setQ] = useState("");
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = posts.filter((p) => words.every((w) => p.find.includes(w)));
  return (
    <>
      <label htmlFor="find" className="block font-semibold">Find an article</label>
      <input id="find" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try caching, evals or MCP" className="mt-2 h-12 w-full max-w-md rounded-xl border-2 border-ink bg-white px-4 placeholder:text-muted" />
      <p role="status" className="mt-3 text-[0.9375rem] text-muted">{shown.length} {shown.length === 1 ? "article" : "articles"}</p>
      {topics.map((t) => {
        const list = shown.filter((p) => p.topic === t.slug);
        return list.length > 0 && (
          <section key={t.slug} className="mt-14 grid gap-x-14 gap-y-4 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <h2 className="display text-3xl">{t.name}</h2>
              <p className="mt-2 max-w-[40ch] text-body">{t.blurb}</p>
              <Link href={`/blog/topic/${t.slug}`} aria-label={`All articles on ${t.name}`} className="link mt-1 inline-block py-2">All</Link>
            </div>
            <ul className="lg:-mt-6">{list.map((p) => <PostRow key={p.slug} p={p} />)}</ul>
          </section>
        );
      })}
      {!shown.length && <p className="py-6">Nothing matches “{q}”. Try a broader word, or clear the box to see everything.</p>}
    </>
  );
}
