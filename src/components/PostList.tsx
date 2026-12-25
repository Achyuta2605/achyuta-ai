"use client";

import { useState } from "react";
import { PostRow, type PostSummary } from "@/components/Cards";

/** All posts are in the HTML; typing narrows them. */
export function PostList({ posts }: { posts: (PostSummary & { find: string })[] }) {
  const [q, setQ] = useState("");
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = posts.filter((p) => words.every((w) => p.find.includes(w)));
  return (
    <>
      <label htmlFor="find" className="block font-bold">Find an article</label>
      <input id="find" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try caching, evals or MCP" className="mt-2 h-12 w-full max-w-md border-2 border-black bg-white px-4 placeholder:text-muted" />
      <p role="status" className="mt-3 text-[0.9375rem] text-muted">{shown.length} {shown.length === 1 ? "article" : "articles"}</p>
      <ul className="mt-4">{shown.map((p) => <PostRow key={p.slug} p={p} as="h2" />)}</ul>
      {!shown.length && <p className="py-6">Nothing matches “{q}”. Try a broader word, or clear the box to see everything.</p>}
    </>
  );
}
