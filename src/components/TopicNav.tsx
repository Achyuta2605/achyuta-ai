import Link from "next/link";
import { getPosts } from "@/lib/posts";
import { topics, type TopicSlug } from "@/lib/site";

export function TopicNav({ current }: { current?: TopicSlug }) {
  const posts = getPosts();
  const used = (Object.keys(topics) as TopicSlug[]).filter((t) => posts.some((p) => p.topic === t));
  const cls = "inline-flex min-h-11 items-center gap-2 rounded-xl bg-surface px-4 font-medium hover:bg-ink hover:text-white aria-[current=page]:bg-ink aria-[current=page]:text-white";
  return (
    <nav aria-label="Topics">
      <ul className="flex flex-wrap gap-2.5">
        <li><Link href="/blog" aria-current={current ? undefined : "page"} className={cls}>All</Link></li>
        {used.map((t) => <li key={t}><Link href={`/blog/topic/${t}`} aria-current={t === current ? "page" : undefined} className={cls}>{topics[t].name}<span className="tabular font-normal">{posts.filter((p) => p.topic === t).length}</span></Link></li>)}
      </ul>
    </nav>
  );
}
