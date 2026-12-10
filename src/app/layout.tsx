import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { Nav, Footer, MobileContact } from "@/components/Nav";
import { JsonLd } from "@/components/JsonLd";
import { site } from "@/lib/site";

const sans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const display = Instrument_Serif({ variable: "--font-instrument", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | ${site.tagline}`, template: `%s | ${site.name}` },
  description: site.summary,
  keywords: ["AI engineer", "full-stack AI engineer", "production AI agents", "AI system design", "agentic AI engineer", "RAG engineer", "LLM evaluation", "AI guardrails", "LLMOps", "forward deployed engineer", "AI engineer India", "hire AI engineer"],
  authors: [{ name: site.name, url: site.url }],
  alternates: { canonical: "/", types: { "application/rss+xml": "/rss.xml" } },
  openGraph: { type: "website", siteName: site.name, url: "/", title: `${site.name} | ${site.tagline}`, description: site.headline },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: site.url,
  image: `${site.url}/images/headshot.jpg`,
  jobTitle: site.tagline,
  description: site.summary,
  worksFor: { "@type": "Organization", name: "Cognizant" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "SASTRA University" },
  knowsAbout: site.skills,
  sameAs: [site.links.linkedin, site.links.github].filter(Boolean),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${display.variable}`}>
      <body className="min-h-screen">
        <JsonLd data={person} />
        <Nav />
        <main>{children}</main>
        <Footer />
        <MobileContact />
      </body>
    </html>
  );
}
