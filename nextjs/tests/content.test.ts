import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { profile } from "../content/profile";

/**
 * Claims from the old site that are NOT on the resume. A recruiter who
 * cross-checks LinkedIn or the PDF must never find them here again.
 */
const BANNED = [
  "99.9",
  "50,000",
  "50k",
  "1,300",
  "Founder & Full-Stack",
  "CTO",
  "Advisory",
  "PyTorch",
  "Azure Functions",
  "SwipeToAdopt",
  "532",
  "AI Engineer",
  "management of engineering teams",
  "MTTR",
  "40%",
  // overstated on the old resume; the code supports narrower wording
  "exactly one receipt",
  "from empty repo",
  "two-way",
  "real-time status",
  "chargeback",
  // employer/client internals: keep off the public site (see profile.ts PUBLISHING RULE)
  "PR #",
  "5×",
  "charged but never",
];

/** Shapes of internal detail: PR refs, private monthly-volume figures, raw line counts, snake_case identifiers longer than generic state names. */
const BANNED_PATTERNS = [/PR #\d+/, /\$\d{3}K\b/, /\b\d{1,3},\d{3} of \d{1,3},\d{3} lines\b/, /\b[A-Z][a-z]+[A-Z][A-Za-z]+Payout\b/];

const root = join(__dirname, "..");
const sources = [
  "content/profile.ts",
  "app/page.tsx",
  "app/layout.tsx",
  "app/opengraph-image.tsx",
  ...readdirSync(join(root, "app/components/home")).map((f) => `app/components/home/${f}`),
];

describe("site content stays faithful to the resume", () => {
  it.each(sources)("%s contains no banned claims", (file) => {
    const text = readFileSync(join(root, file), "utf8");
    for (const phrase of BANNED) expect(text, `"${phrase}" in ${file}`).not.toContain(phrase);
    if (file !== "tests/content.test.ts") for (const re of BANNED_PATTERNS) expect(text, `${re} in ${file}`).not.toMatch(re);
  });

  it("built home page HTML contains no banned claims (when built)", () => {
    const html = join(root, ".next/server/app/index.html");
    if (!existsSync(html)) return;
    // Visible text + meta content only: drop scripts (hashed RSC payload) and URLs.
    const text = readFileSync(html, "utf8")
      .replace(/<script[\s\S]*?<\/script>/g, " ")
      .replace(/https?:\/\/[^"'\s]+/g, " ")
      .replace(/<[^>]*?content="([^"]*)"[^>]*>/g, " $1 ")
      .replace(/<[^>]+>/g, " ");
    expect(text).toContain("Douglas Alvarino");
    for (const phrase of BANNED) expect(text, `"${phrase}" in built HTML`).not.toContain(phrase);
    for (const re of BANNED_PATTERNS) expect(text, `${re} in built HTML`).not.toMatch(re);
  });

  it("every receipt metric, bullet, case, and principle cites a resume source", () => {
    const all = [
      ...profile.receipt.items.map((m) => m.source),
      profile.receipt.total.source,
      ...profile.roles.flatMap((r) => [
        ...(r.headline ? [r.headline.source] : []),
        ...r.bullets.map((b) => b.source),
        ...("engagements" in r && r.engagements ? r.engagements.flatMap((e) => e.bullets.map((b) => b.source)) : []),
      ]),
      ...profile.cases.flatMap((c) => c.sources),
      ...profile.principles.map((p) => p.source),
    ];
    expect(all.length).toBeGreaterThan(20);
    for (const s of all) expect(s).toMatch(/^(resume:(jamjuice|aspire|eos)#\d+(,\d+)*|repo:(jamjuice|onlyfollowers|styloop)#[a-z0-9-]+|public:[a-z0-9.-]+)$/);
  });

  it("every case study has a full write-up", () => {
    for (const c of profile.cases) {
      for (const k of ["problem", "constraint", "decision", "result"] as const) expect(c[k].length).toBeGreaterThan(40);
      expect(c.details.length).toBeGreaterThanOrEqual(3);
      expect(c.sources.length).toBeGreaterThan(0);
    }
  });

  it("titles and dates match the resume exactly", () => {
    const byId = Object.fromEntries(profile.roles.map((r) => [r.id, r]));
    expect(byId.jamjuice).toMatchObject({ title: "Founding Full-Stack Software Engineer", start: "Jan 2023", end: "Present" });
    expect(byId.aspire).toMatchObject({ title: "Founder & Lead Software Engineer", start: "Jan 2024", end: "Aug 2026" });
    expect(byId.eos).toMatchObject({ title: "Junior Software Engineer", start: "Jan 2022", end: "Jan 2023" });
  });
});
