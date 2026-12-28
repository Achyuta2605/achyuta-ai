import { ogCard, ogSize } from "@/lib/og";
import { projects } from "@/lib/projects";
export const size = ogSize;
export const contentType = "image/png";
export const alt = "Project by Achyuta M";
export const dynamicParams = false;
export function generateStaticParams() { return projects.map((p) => ({ slug: p.slug })); }
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return ogCard(p ? `${p.name}: ${p.tagline.replace(/\.$/, "")}` : "Work", "Built by Achyuta M, full-stack AI engineer");
}
