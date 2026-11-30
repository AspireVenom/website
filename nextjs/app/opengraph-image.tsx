import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";

export const alt = `${profile.name}: Founding Full-Stack Engineer, Backend & Payments. $9.7M+ processed across 24,000+ bookings.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PAPER = "#f4f0e8";
const RAISED = "#fbf9f4";
const INK = "#16140f";
const MUTED = "#5e5a52";
const ACCENT = "#c2410c";

export default async function Image() {
  const [serif, mono] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/InstrumentSerif-Regular.ttf")),
    readFile(join(process.cwd(), "assets/fonts/IBMPlexMono-Medium.ttf")),
  ]);
  const rows = profile.receipt.items.slice(0, 3);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: PAPER, padding: 72, gap: 64, fontFamily: "Plex Mono" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flex: 1 }}>
          <div style={{ fontSize: 22, color: MUTED, letterSpacing: 2, textTransform: "uppercase" }}>
            Founding Full-Stack Engineer · Payments
          </div>
          <div style={{ fontFamily: "Instrument Serif", fontSize: 92, lineHeight: 1, color: INK, marginTop: 24 }}>
            {profile.name}
          </div>
          <div style={{ fontFamily: "Instrument Serif", fontSize: 44, lineHeight: 1.1, color: INK, marginTop: 28, display: "flex", flexWrap: "wrap" }}>
            <span>I build the</span><span style={{ color: ACCENT, marginLeft: 12, marginRight: 12 }}>payment systems</span><span>marketplaces run on.</span>
          </div>
          <div style={{ fontSize: 22, color: MUTED, marginTop: 36 }}>dalvarino.net</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", width: 400, background: RAISED, padding: 36, fontSize: 20, color: INK }}>
          <div style={{ display: "flex", justifyContent: "center", letterSpacing: 3 }}>JAMJUICE INC.</div>
          <div style={{ display: "flex", borderTop: `2px dashed ${INK}`, margin: "20px 0", opacity: 0.5 }} />
          {rows.map((r) => (
            <div key={r.label} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}>
              <span>{r.label.replace("Vetted artists & engineers", "Vetted talent")}</span>
              <span>{r.value}</span>
            </div>
          ))}
          <div style={{ display: "flex", flexDirection: "column", margin: "20px 0", opacity: 0.8 }}><div style={{ display: "flex", height: 2, background: INK }} /><div style={{ display: "flex", height: 2, background: INK, marginTop: 3 }} /></div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24 }}>
            <span>Charges per recipient</span>
            <span>≤ 1</span>
          </div>
          <div style={{ display: "flex", color: MUTED, fontSize: 16, marginTop: 6 }}>per booking, by design</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Instrument Serif", data: serif, style: "normal", weight: 400 },
        { name: "Plex Mono", data: mono, style: "normal", weight: 500 },
      ],
    },
  );
}
