import Link from "next/link";
export default function NotFound() {
  return (
    <div className="on-dark bg-stage text-white"><div className="wrap py-24"><h1 className="display h1">This page does not exist</h1><p className="lead mt-5 font-medium">The link may be old. Start from one of these instead.</p><div className="mt-8 flex flex-wrap gap-3"><Link href="/projects" className="btn btn-solid">See my work</Link><Link href="/blog" className="btn btn-line">Read the articles</Link></div></div></div>
  );
}
