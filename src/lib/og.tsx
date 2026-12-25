import { ImageResponse } from "next/og";
import fs from "node:fs";
import path from "node:path";

export const ogSize = { width: 1200, height: 630 };
const read = (p: string) => fs.readFileSync(path.join(process.cwd(), p));

/** Share card for LinkedIn, X and chat apps: big title on the site's yellow, portrait at the right. */
export function ogCard(title: string, sub: string) {
  const px = title.length > 70 ? 54 : title.length > 40 ? 64 : 84;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#ffc800", color: "#000", fontFamily: "Archivo" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 760, padding: "64px 0 60px 64px" }}>
          <div style={{ fontSize: px, fontWeight: 800, lineHeight: 1.04, whiteSpace: "pre-wrap", letterSpacing: "-0.03em" }}>{title}</div>
          <div style={{ fontSize: 30, fontWeight: 500 }}>{sub}</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="" width={500} height={500} style={{ position: "absolute", right: -40, bottom: -100 }} src={`data:image/png;base64,${read("public/images/achyuta-cutout-og.png").toString("base64")}`} />
      </div>
    ),
    { ...ogSize, fonts: [{ name: "Archivo", data: read("src/assets/archivo-latin-800-normal.woff"), weight: 800 }, { name: "Archivo", data: read("src/assets/archivo-latin-500-normal.woff"), weight: 500 }] },
  );
}
