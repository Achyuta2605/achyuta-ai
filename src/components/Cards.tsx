import Link from "next/link";
import Image from "next/image";
import type { PostMeta } from "@/lib/posts";
import { topics } from "@/lib/site";
import { MEDIA_BASE, type Video } from "@/lib/videos";

export const fmtDate = (d: string) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
export const fmtLength = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

export type PostSummary = Pick<PostMeta, "slug" | "title" | "description" | "date" | "topic" | "minutes">;

export function PostRow({ p, as: H = "h3" }: { p: PostSummary; as?: "h2" | "h3" }) {
  return (
    <li className="border-t border-line first:border-t-0">
      <Link href={`/blog/${p.slug}`} className="row-link grid gap-x-10 gap-y-2 py-6 md:grid-cols-[1fr_12rem]">
        <div>
          <H className="h3 row-title">{p.title}</H>
          <p className="mt-2 line-clamp-2 max-w-[68ch] text-body">{p.description}</p>
        </div>
        <p className="flex flex-wrap gap-x-4 text-[0.9375rem] text-muted md:flex-col md:text-right">
          <span>{topics[p.topic]?.name}</span><time dateTime={p.date}>{fmtDate(p.date)}</time><span>{p.minutes} min read</span>
        </p>
      </Link>
    </li>
  );
}

export function VideoCard({ v, sizes = "(min-width: 768px) 260px, 60vw" }: { v: Video; sizes?: string }) {
  return (
    <Link href={`/videos/${v.slug}`} className="row-link block">
      <div className="relative aspect-[9/16] overflow-hidden bg-black">
        <Image src={`${MEDIA_BASE}/${v.cover}`} alt="" fill sizes={sizes} className="object-cover" />
        <span className="tabular absolute bottom-0 right-0 bg-hivis px-2.5 py-1.5 text-sm font-bold">{fmtLength(v.seconds)}<span className="sr-only"> long</span></span>
      </div>
      <h3 className="row-title mt-3 font-bold leading-snug">{v.title}</h3>
      {v.part ? <p className="text-[0.9375rem] text-muted">Part {v.part}</p> : null}
    </Link>
  );
}

export function PageHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="bg-hivis">
      <div className="wrap pb-12 pt-10 sm:pb-16 sm:pt-16">
        <h1 className="display h1">{title}</h1>
        {children && <div className="lead mt-5 max-w-[56ch] font-medium">{children}</div>}
      </div>
    </div>
  );
}
