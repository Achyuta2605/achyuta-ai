/** Renders text where **phrase** marks a key term recruiters should catch at a glance. */
export function Highlight({ text, className = "text-accent font-medium" }: { text: string; className?: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return <>{parts.map((p, i) => (i % 2 ? <strong key={i} className={className}>{p}</strong> : p))}</>;
}

/** Plain text for metadata and JSON-LD. */
export const plain = (text: string) => text.replace(/\*\*(.+?)\*\*/g, "$1");
