/**
 * Single source of truth for every claim on dalvarino.net.
 * Every claim carries a `source`: a resume line ("resume:jamjuice#1"), my own
 * work ("repo:jamjuice#payout-ledger"), or a public page ("public:jamjuice.com").
 * No source, no claim.
 *
 * PUBLISHING RULE: describe problems and patterns, never employer/client
 * internals (internal names, limits, PR numbers, incident details, private
 * financials). The fuller version lives at git tag `full-detail-casestudies`
 * for use only with written approval.
 * Guarded by tests/content.test.ts.
 */

export type Source = `resume:${string}` | `repo:${string}` | `public:${string}`;

export type Metric = {
  label: string;
  value: string;
  /** Indented sub-line under the metric, receipt style. */
  note?: string;
  source: Source;
};

export type Bullet = { text: string; source: Source };

export type Engagement = {
  id: string;
  client: string;
  blurb: string;
  dates?: string;
  bullets: Bullet[];
  stack: string[];
};

export type Role = {
  id: string;
  org: string;
  orgBlurb: string;
  title: string;
  start: string;
  end: string;
  location: string;
  headline?: Bullet;
  bullets: Bullet[];
  engagements?: Engagement[];
  stack: string[];
};

export type CaseStudy = {
  id: string;
  kicker: string;
  title: string;
  problem: string;
  constraint: string;
  decision: string;
  /** Mechanism-level detail for the engineers reading. */
  details: string[];
  result: string;
  stack: string[];
  sources: Source[];
};

export type Principle = { title: string; body: string; source: Source };

export const profile = {
  name: "Douglas Alvarino",
  title: "Founding Full-Stack Software Engineer",
  focus: "Backend & Payments",
  location: "Tampa, FL · Remote",
  links: {
    email: "douglitandres@gmail.com",
    linkedin: "https://www.linkedin.com/in/dalvarino",
    github: "https://github.com/AspireVenom",
    site: "https://www.dalvarino.net",
    resume: "/Douglas-Alvarino-Resume.pdf",
  },

  hero: {
    eyebrow: "Founding Full-Stack Engineer · Backend & Payments",
    headline: "I build the payment systems marketplaces run on.",
    subhead:
      "Founding engineer at JamJuice, a live-music booking marketplace, since 2023. One of two engineers, and the lead on Stripe Connect payouts, ACH, and automated billing. The platform has processed $9.7M+ across 24,000+ bookings.",
  },

  receipt: {
    merchant: "JamJuice Inc.",
    period: "2023 – Present",
    role: "Founding Full-Stack Engineer",
    items: [
      { label: "Processed on platform", value: "$9.7M+", source: "public:jamjuice.com" },
      { label: "Bookings", value: "24,000+", source: "public:jamjuice.com" },
      { label: "Vetted talent", value: "1,000+", note: "artists & engineers", source: "public:jamjuice.com" },
      { label: "Merged pull requests", value: "180+", source: "resume:jamjuice#2" },
      {
        label: "Payment-core code I wrote",
        value: "≈ 94%",
        note: "by git blame, Nov 2026",
        source: "repo:jamjuice#blame",
      },
    ] satisfies Metric[],
    total: {
      label: "Charges per recipient",
      value: "≤ 1",
      note: "per booking, by design",
      source: "repo:jamjuice#double-charge",
    } satisfies Metric,
    status: "Open to new roles",
  },

  roles: [
    {
      id: "jamjuice",
      org: "JamJuice Inc.",
      orgBlurb: "Live-music booking & payments marketplace",
      title: "Founding Full-Stack Software Engineer",
      start: "Jan 2023",
      end: "Present",
      location: "Remote",
      headline: {
        text: "One of two engineers on a marketplace that has processed $9.7M+ across 24,000+ bookings.",
        source: "public:jamjuice.com",
      },
      bullets: [
        {
          text: "Lead engineer on payments: Stripe Connect payouts, ACH, automated organization billing, and fee logic.",
          source: "resume:jamjuice#1,3",
        },
        {
          text: "Wrote about 94% of the payment-core code running in production and essentially all of its payment and calendar tests, by git blame.",
          source: "repo:jamjuice#blame",
        },
        {
          text: "Designed the payout engine as a ledger driven by an explicit state machine, with compare-and-set transitions, idempotent Stripe calls, and webhook reconciliation inside database transactions.",
          source: "repo:jamjuice#payout-ledger",
        },
        {
          text: "Built a transactional notification outbox: the receipt record commits with the charge, delivery is deduplicated per channel, and repeat failures dead-letter with an alert.",
          source: "resume:jamjuice#3",
        },
        {
          text: "Primary maintainer of the Inngest background-job layer (billing, payments, notifications, async transaction exports). Built Google Calendar sync for bookings.",
          source: "resume:jamjuice#4",
        },
        {
          text: "Top contributor: 180+ merged PRs, 100+ features and 150+ fixes across the Next.js/TypeScript web app, Expo/React Native mobile app, and Node.js/MongoDB backend.",
          source: "resume:jamjuice#2",
        },
        {
          text: "Own production support and CI/CD: Sentry triage, Stripe investigation, GitHub Actions, Vercel and EAS deploys. Risky money paths ship behind kill switches after a shadow run.",
          source: "resume:jamjuice#5",
        },
      ],
      stack: ["TypeScript", "Next.js", "Expo / React Native", "Node.js", "MongoDB", "Stripe Connect", "Inngest", "Sentry"],
    },
    {
      id: "aspire",
      org: "Aspire Consult LLC",
      orgBlurb: "Solo software consultancy",
      title: "Founder & Lead Software Engineer",
      start: "Jan 2024",
      end: "Aug 2026",
      location: "Tampa, FL / Remote",
      headline: {
        text: "Scoped, built, and shipped production software for clients in regulated cannabis, creator media, and interior design. Owned architecture, code, and deploys on every engagement.",
        source: "resume:aspire#1",
      },
      bullets: [],
      engagements: [
        {
          id: "greengenes",
          client: "Greengenes",
          blurb: "Cannabis genetics",
          bullets: [
            {
              text: "METRC-integrated compliance workflows for state-regulated cannabis transport, with audit-grade record retention.",
              source: "resume:aspire#2",
            },
            {
              text: "Strain-genetics recommendation engine for B2B/B2C dispensary discount platforms, using a RAG pipeline over OpenAI in production.",
              source: "resume:aspire#2",
            },
            {
              text: "Role-based dashboards and data pipelines for operators and regulators to track redemptions.",
              source: "resume:aspire#2",
            },
          ],
          stack: ["METRC", "OpenAI", "RAG", "RBAC"],
        },
        {
          id: "only-followers",
          client: "Only Followers",
          blurb: "Creator subscription platform",
          bullets: [
            {
              text: "Sole engineer through launch on Vercel. Marketplace payments on Stripe Connect: subscriptions, one-time video unlocks, and live donations, each with its own fee path and a per-creator revenue split.",
              source: "repo:onlyfollowers#connect",
            },
            {
              text: "Default-deny entitlements shared by signed S3 URLs, HLS playlists, and video routes. Server-issued LiveKit publish tokens scoped to the creator's own room.",
              source: "resume:aspire#3",
            },
            {
              text: "Built a reconciliation audit that cross-checks every donation, subscription, and purchase against the earnings ledger, with backfill tooling.",
              source: "repo:onlyfollowers#audit",
            },
          ],
          stack: ["Next.js", "TypeScript", "Prisma", "Neon Postgres", "Stripe Connect", "LiveKit"],
        },
        {
          id: "styloop",
          client: "Styloop",
          blurb: "Workflow tool for interior stylists",
          dates: "Jan – Sep 2025",
          bullets: [
            {
              text: "Job intake and staged job workflow for stylists, with Stripe Connect payments on shareable client proposals and signature-verified webhooks.",
              source: "repo:styloop#connect",
            },
          ],
          stack: ["Next.js API", "Prisma", "PostgreSQL", "React", "MUI", "Stripe Connect"],
        },
      ],
      stack: [],
    },
    {
      id: "eos",
      org: "EōS Fitness",
      orgBlurb: "Enterprise internal systems",
      title: "Junior Software Engineer",
      start: "Jan 2022",
      end: "Jan 2023",
      location: "Tampa, FL / Hybrid",
      headline: {
        text: "Automated win-back outreach; client return rate rose 25% over Q1 2022.",
        source: "resume:eos#1",
      },
      bullets: [
        {
          text: "Wrote Python jobs against the GymSales CRM to flag lapsed members and trigger automated SMS and email reminders.",
          source: "resume:eos#1",
        },
        {
          text: "Built Power BI reports for the sales team on retention, lead follow-up, and event attendance by club.",
          source: "resume:eos#2",
        },
        {
          text: "Worked directly with sales staff to turn report findings into outreach, driving 80+ signups in Q1 2022.",
          source: "resume:eos#3",
        },
      ],
      stack: ["Python", "Power BI", "CRM"],
    },
  ] satisfies Role[],

  cases: [
    {
      id: "payout-ledger",
      kicker: "JamJuice · Payments core",
      title: "A payout engine that can't move money twice",
      problem:
        "A two-sided marketplace pays artists by charging venues, often over ACH, which takes days to settle. If payout state can be overwritten, or a fee setting changes after a booking is accepted, an artist gets underpaid or a venue gets billed twice.",
      constraint:
        "Stripe webhooks are delivered at least once and out of order. A scheduled job and a webhook can update the same booking at the same moment. MongoDB only gives you multi-document atomicity inside sessions. And a bank payment that looked failed can legitimately start processing again.",
      decision:
        "Keep money state in its own server-only ledger, driven by an explicit state machine, so every change is a transition the database checks rather than a field anyone can write.",
      details: [
        "A single transition table defines every legal move. The database's compare-and-set filters are derived from that table, so code and queries can't drift apart.",
        "Calls that create charges are idempotent and leased, and recovery after a crash binds to the charge that already exists instead of creating another. When the answer is ambiguous, it fails closed to a human.",
        "Money terms are snapshotted when a booking is accepted, so later edits can't change what was promised.",
        "Webhook reconciliation runs inside database transactions, and one shared rule decides a booking's overall status so independent writers agree.",
        "Rolled out behind a kill switch after a shadow run, with dry-run backfills and regression tests for each edge case.",
      ],
      result:
        "Every money state change is a guarded, tested transition, on a platform that has processed $9.7M+ across 24,000+ bookings.",
      stack: ["TypeScript", "MongoDB transactions", "Stripe Connect", "ACH", "Inngest"],
      sources: ["repo:jamjuice#payout-ledger", "public:jamjuice.com"],
    },
    {
      id: "double-charge",
      kicker: "JamJuice · Money correctness",
      title: "One recipient, one charge, by construction",
      problem:
        "Bookings change after they're accepted. Offers get replaced, and line-ups shift, while an earlier bank payment for the same person may still be settling. Any of that must never turn into a second charge.",
      constraint:
        "When money is in flight, the evidence is spread across several records and Stripe itself. There's no single flag that says \"this person is already being paid,\" and every code path that can create a charge has to agree.",
      decision:
        "Define \"this payout holds or may hold money\" exactly once, and enforce it on every path that can reach Stripe. Anything that fails the check is parked for a human, not charged.",
      details: [
        "One predicate and its matching database query, tested together against a real replica set so the rule and the filter can't diverge.",
        "Guards on every code path that creates a charge, with telemetry when one fires.",
        "Operator tooling to resolve parked payouts: dry-run by default, and tested against two operators racing each other.",
        "Started from a failing end-to-end test, then made the whole class of failure unreachable.",
      ],
      result: "No code path can charge the same recipient twice for a booking. Anything suspicious goes to a person, not a bank account.",
      stack: ["TypeScript", "MongoDB", "Stripe", "End-to-end tests on a replica set"],
      sources: ["repo:jamjuice#double-charge"],
    },
    {
      id: "idempotency-window",
      kicker: "JamJuice · Stripe Connect",
      title: "Retries that outlive Stripe's idempotency window",
      problem:
        "A failed payment has to be retried safely, and only people Stripe can actually pay should be bookable.",
      constraint:
        "Stripe keeps idempotency keys for about 24 hours and replays the cached response, errors included. A daily job retrying with the same key just replays the failure. A new key is only safe if you can prove no charge already exists. Connect accounts are payable only when both payouts and the transfers capability are active.",
      decision:
        "Rotate to a new key only after proving there's no existing charge, and make \"can this person be paid\" one shared answer that tracks Stripe.",
      details: [
        "Key rotation is gated on that proof and fails closed on any API error. Repeated failures park instead of retrying forever.",
        "Readiness is three-valued (ready, not ready, unknown) and shared by every caller instead of re-derived in each.",
        "A Connect account webhook plus a reconciliation job keep readiness in sync with Stripe in both directions.",
      ],
      result: "Failed charges recover on their own, and bookings only go to recipients Stripe will pay.",
      stack: ["Stripe Connect", "Idempotency", "Webhooks", "Inngest"],
      sources: ["repo:jamjuice#idempotency"],
    },
    {
      id: "calendar-sync",
      kicker: "JamJuice · Integrations at scale",
      title: "Calendar sync for whole rosters at once",
      problem:
        "Artists connect Google Calendar and expect every booking to appear, including the hundreds already on their schedule.",
      constraint:
        "One long backfill job runs into workflow step limits, and Google enforces per-user request quotas. Deleted Google events keep their iCal UID, so re-adding them collides. Concurrent writers can race on event sequence numbers.",
      decision:
        "Fan the backfill out to one small job per booking under a rate limit, and treat Google's quirks as part of the protocol rather than as errors.",
      details: [
        "An orchestrator emits one event per booking, throttled per user to stay under Google's quota.",
        "Collisions with deleted events are resolved by restoring the existing event instead of inserting a new one.",
        "Sequence numbers are reserved atomically, proven by a race test.",
      ],
      result: "Large rosters sync without hitting step limits or quotas, and the edge cases have tests that reproduce them.",
      stack: ["Inngest", "Google Calendar API", "OAuth", "MongoDB"],
      sources: ["repo:jamjuice#calendar", "resume:jamjuice#4"],
    },
    {
      id: "outbox",
      kicker: "JamJuice · Reliability",
      title: "A receipt for every charge, even through a crash",
      problem: "Every charge needs a receipt, and a crash between charging and notifying must never lose one.",
      constraint:
        "Background jobs retry and can die partway through. Email and push providers fail independently of Stripe. A send can succeed right before a crash, so delivery has to be deduplicated, not assumed.",
      decision:
        "A transactional outbox: the notification record commits in the same database transaction as the charge record, and a separate sweeper delivers it.",
      details: [
        "One outbox row per transaction, written in the same session as the transaction itself.",
        "Delivery runs per channel with lease-based claims to deduplicate sends.",
        "Rows that keep failing are dead-lettered with an alert instead of looping forever.",
      ],
      result: "A crash can't lose a receipt, and a poison message raises an alert instead of retrying forever.",
      stack: ["MongoDB", "Inngest", "Transactional outbox", "Sentry"],
      sources: ["repo:jamjuice#outbox", "resume:jamjuice#3"],
    },
    {
      id: "paid-access",
      kicker: "Only Followers · Access control",
      title: "Paid content that stays paid",
      problem:
        "A creator platform sells subscriptions, one-time video unlocks, and donations. Every paid asset has to reach exactly the people entitled to it, and every dollar has to land in the right creator's earnings.",
      constraint:
        "Content is served through signed storage URLs and adaptive-bitrate playlists, which can be cached and shared. Each payment type uses a different Stripe primitive, with its own fee path and a per-creator revenue split.",
      decision:
        "One default-deny entitlement check in front of every way to reach a video, and a ledger audit that proves payments and earnings agree.",
      details: [
        "Shared entitlement logic for signed URLs, HLS playlists, and video routes. Anything not explicitly free is treated as premium.",
        "URL caching sits behind the entitlement check, so caching can't leak access.",
        "Destination charges and subscription fees on Stripe Connect, with a configurable per-creator split and deterministic idempotency keys.",
        "An admin audit cross-checks every purchase, subscription, and donation against the earnings tables, with backfill tooling.",
      ],
      result: "Sole engineer through launch, with access control and earnings that can be audited end to end.",
      stack: ["Next.js", "Prisma", "Postgres", "Stripe Connect", "S3", "HLS"],
      sources: ["repo:onlyfollowers#access", "repo:onlyfollowers#audit"],
    },
  ] satisfies CaseStudy[],

  principles: [
    {
      title: "Money moves through a state machine, not a boolean.",
      body: "Every payout state is an explicit, compare-and-set transition reconciled against Stripe, so retries, crashes, and out-of-order webhooks can't move money twice.",
      source: "repo:jamjuice#payout-ledger",
    },
    {
      title: "Reproduce it, then make it impossible.",
      body: "I write the failing test first, then remove the class of bug: one shared predicate, every path guarded, adversarial end-to-end tests on a real replica set.",
      source: "repo:jamjuice#double-charge",
    },
    {
      title: "Ship risky changes like they're live, because they are.",
      body: "Kill switches, shadow runs, dry-run backfills, and audits that prove the books match. I own production after launch: Sentry triage, Stripe investigation, deploys.",
      source: "resume:jamjuice#5",
    },
  ] satisfies Principle[],

  skills: {
    Languages: ["TypeScript", "JavaScript", "Python", "SQL", "Rust", "Java", "HTML/CSS"],
    Backend: ["Node.js", "Next.js (App Router / API routes)", "Express", "FastAPI", "REST APIs", "Prisma", "Mongoose", "Zod"],
    "Frontend & Mobile": ["React", "Next.js", "Expo / React Native", "Tailwind CSS", "MUI"],
    Databases: ["MongoDB", "PostgreSQL (Neon)", "MySQL", "Redis"],
    Payments: ["Stripe Connect", "Stripe Billing & Subscriptions", "ACH", "Dispute handling", "Fee and payout logic"],
    "Infra & DevOps": ["Vercel", "Expo EAS", "GitHub Actions", "Inngest", "Docker", "AWS", "Azure", "CI/CD"],
    Observability: ["Sentry", "Datadog", "Power BI"],
    "AI / ML": ["OpenAI / Azure OpenAI", "RAG pipelines", "Vector embeddings"],
    "Security & Auth": ["NextAuth", "JWT", "OAuth2", "RBAC", "Rate limiting", "METRC compliance"],
    Integrations: ["Google Calendar API", "LiveKit (WebRTC)", "Microsoft Graph API", "Twilio"],
    Testing: ["Vitest", "Jest", "Postman"],
  } as Record<string, string[]>,

  education: {
    school: "University of South Florida",
    degree: "B.S. Cybersecurity, Minor in Mathematics",
    dates: "Aug 2023 – Present",
    location: "Tampa, FL",
  },
} as const;

export type Profile = typeof profile;
