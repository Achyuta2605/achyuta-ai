"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { Highlight } from "@/components/Highlight";
import type { Ability } from "@/lib/abilities";

/** Every step is always readable. The figure beside them is scanned at the height of the step being read. */
export function Abilities({ items, outcome }: { items: Ability[]; outcome: { title: string; detail: string } }) {
  const list = useRef<HTMLOListElement>(null);
  const [step, setStep] = useState(0);
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setStep(Number((e.target as HTMLElement).dataset.i)); }), { rootMargin: "-45% 0px -45% 0px" });
    list.current!.querySelectorAll("[data-i]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <div className="mt-12 grid gap-x-14 gap-y-10 lg:mt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="flex h-80 items-center justify-center rounded-[1.75rem] bg-stage py-6 lg:h-[min(40rem,calc(100vh-8rem))] lg:py-10"><Avatar step={step} steps={items.length} /></div>
      </div>
      <div>
        <ol ref={list}>
          {items.map((a, i) => (
            <li key={a.title} data-i={i} className="grid grid-cols-[2.5rem_1fr] border-t border-line py-7 first:border-t-0 first:pt-0 sm:grid-cols-[4rem_1fr]">
              <span aria-hidden className="display tabular text-3xl">{i + 1}</span>
              <div>
                <h3 className="h3">{a.title}</h3>
                <p className="chip mt-2.5">{a.skill}</p>
                <p className="mt-2.5 max-w-[60ch] text-body"><Highlight text={a.detail} className="font-semibold text-ink" /></p>
                {a.proof && <Link href={a.proof.href} className="link mt-1 inline-block py-1.5">Proof: {a.proof.label}</Link>}
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-4 rounded-[1.75rem] bg-warm p-6 sm:p-9">
          <h3 className="display text-3xl">{outcome.title}</h3>
          <p className="lead mt-3 max-w-[56ch]"><Highlight text={outcome.detail} className="font-semibold" /></p>
        </div>
      </div>
    </div>
  );
}
