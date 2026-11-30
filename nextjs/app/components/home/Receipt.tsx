import { profile } from "@/content/profile";
import AuditToggle from "./AuditToggle";

const NAMES: Record<string, string> = { jamjuice: "JamJuice", aspire: "Aspire Consult", eos: "EōS Fitness", onlyfollowers: "Only Followers" };

function sourceLabel(src: string) {
  // "resume:jamjuice#1,3" → "source: resume › JamJuice, bullet 1 & 3"
  // "repo:jamjuice#blame" → "source: my work at JamJuice"
  // "public:jamjuice.com" → "source: jamjuice.com (public)"
  const [kind, rest] = src.split(":");
  if (kind === "public") return `source: ${rest} (public)`;
  const [section, ref] = rest.split("#");
  const name = NAMES[section] ?? section;
  if (kind === "repo") return ref === "blame" ? `source: git blame on my work at ${name}` : `source: my work at ${name}`;
  return `source: resume › ${name}${ref ? `, bullet ${ref.replace(",", " & ")}` : ""}`;
}

export default function Receipt() {
  const r = profile.receipt;
  return (
    <div className="printer">
      <div className="printer-slot" aria-hidden="true" />
      <div className="receipt-clip">
        <section id="receipt" className="receipt" aria-label="Career summary, formatted as a receipt" data-audit="off">
          <div className="receipt-head">
            <p className="receipt-merchant">{r.merchant}</p>
            <p className="receipt-small">{r.role}</p>
            <p className="receipt-small">{r.period} · Remote</p>
          </div>
          <hr />
          <dl>
            {r.items.map((item) => (
              <div className="r-row" key={item.label}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
                {"note" in item && item.note ? <span className="r-note">{item.note}</span> : null}
                <span className="r-src">{sourceLabel(item.source)}</span>
              </div>
            ))}
          </dl>
          <hr className="double" />
          <dl>
            <div className="r-row r-total">
              <dt>
                <a href="#case-double-charge">{r.total.label}</a>
              </dt>
              <dd>{r.total.value}</dd>
              <span className="r-note">{r.total.note}</span>
              <span className="r-src">{sourceLabel(r.total.source)}</span>
            </div>
          </dl>
          <hr />
          <div className="receipt-status">
            <span>STATUS</span>
            <span className="stamp">{r.status}</span>
          </div>
          <p className="receipt-foot">
            Thank you for reading.
            <br />
            Every figure has a source. Tap “audit”.
          </p>
          <div className="receipt-barcode" aria-hidden="true" />
        </section>
      </div>
      <AuditToggle targetId="receipt" />
    </div>
  );
}
