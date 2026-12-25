/* eslint-disable @next/next/no-img-element */
import { Children, isValidElement, type ComponentProps, type ReactNode } from "react";

/** Diagram or chart with a caption. SVGs live in /public/blog/<slug>/. */
function Figure({ src, alt, caption }: { src: string; alt: string; caption?: string }) {
  return (
    <figure className="my-9 lg:-mr-16">
      <img src={src} alt={alt} loading="lazy" decoding="async" className="w-full rounded-2xl bg-white" />
      {caption && <figcaption className="mt-2.5 text-[0.9375rem] leading-snug text-muted">{caption}</figcaption>}
    </figure>
  );
}

/** Highlighted note: a key fact, warning or definition. */
function Callout({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <aside className="my-7 rounded-2xl bg-warm/30 px-5 py-4 [&_p]:my-2">
      {title && <p className="font-semibold text-ink">{title}</p>}
      <div>{children}</div>
    </aside>
  );
}

const text = (n: ReactNode): string => Children.toArray(n).map((c) => (typeof c === "string" || typeof c === "number" ? String(c) : isValidElement<{ children?: ReactNode }>(c) ? text(c.props.children) : "")).join("");
export const slugify = (s: string) => s.toLowerCase().replace(/[`*_]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const H2 = ({ children }: { children?: ReactNode }) => <h2 id={slugify(text(children))}>{children}</h2>;

// Wide tables and code scroll sideways on phones, so the keyboard needs to reach them too.
const Table = (p: ComponentProps<"table">) => <table tabIndex={0} {...p} />;
const Pre = (p: ComponentProps<"pre">) => <pre tabIndex={0} {...p} />;

/** Section headings of an article, for "On this page". */
export function headings(mdx: string) {
  return mdx.replace(/```[\s\S]*?```/g, "").split("\n").filter((l) => /^## /.test(l)).map((l) => l.slice(3).replace(/\[(.+?)\]\(.+?\)/g, "$1").replace(/[`*]/g, "").trim()).map((t) => ({ t, id: slugify(t) }));
}

export const mdxComponents = { Figure, Callout, h2: H2, table: Table, pre: Pre };
