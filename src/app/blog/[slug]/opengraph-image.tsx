import { ogCard, ogSize } from "@/lib/og";
import { getPost, getPosts } from "@/lib/posts";
export const size = ogSize;
export const contentType = "image/png";
export const alt = "Article by Achyuta M";
export const dynamicParams = false;
export function generateStaticParams() { return getPosts().map((p) => ({ slug: p.slug })); }
export default async function Image({ params }: { params: Promise<{ slug: string }> }) { return ogCard(getPost((await params).slug)?.meta.title ?? "Writing", "By Achyuta M, full-stack AI engineer"); }
