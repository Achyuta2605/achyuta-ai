import { ogCard, ogSize } from "@/lib/og";
import { site } from "@/lib/site";
export const size = ogSize;
export const contentType = "image/png";
export const alt = "Achyuta M, full-stack AI engineer";
export default function Image() { return ogCard(`${site.name}\nFull-stack\nAI Engineer`, "Production AI agents, RAG, guardrails, LLM evals"); }
