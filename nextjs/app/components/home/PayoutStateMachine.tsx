"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

/**
 * A simplified, generic illustration of the payout-ledger pattern: explicit
 * states, an allow-list of transitions, and one guarded exception for bank
 * payments that resume. Not production code and not any employer's schema.
 */

type S =
  | "pending"
  | "submitting"
  | "processing"
  | "paid"
  | "refunded"
  | "failed"
  | "canceled"
  | "needs_review";

const FORWARD: Record<S, S[]> = {
  pending: ["submitting", "needs_review"],
  submitting: ["processing", "paid", "failed", "canceled", "needs_review"],
  processing: ["paid", "failed", "canceled", "needs_review"],
  paid: ["refunded", "needs_review"],
  refunded: [],
  failed: [],
  canceled: [],
  needs_review: [],
};

const POS: Record<S, { x: number; y: number }> = {
  pending: { x: 80, y: 170 },
  submitting: { x: 240, y: 170 },
  processing: { x: 400, y: 170 },
  paid: { x: 570, y: 170 },
  refunded: { x: 740, y: 170 },
  needs_review: { x: 400, y: 40 },
  failed: { x: 330, y: 310 },
  canceled: { x: 480, y: 310 },
};

/** Portrait layout for phones: the happy path runs down the left, exits on the right. */
const POS_TALL: Record<S, { x: number; y: number }> = {
  pending: { x: 88, y: 30 },
  submitting: { x: 88, y: 130 },
  processing: { x: 88, y: 240 },
  paid: { x: 88, y: 350 },
  refunded: { x: 88, y: 450 },
  needs_review: { x: 248, y: 130 },
  failed: { x: 248, y: 240 },
  canceled: { x: 248, y: 350 },
};

type Layout = "wide" | "tall";
const narrowQuery = "(max-width: 640px)";
function useLayout(): Layout {
  return useSyncExternalStore(
    (cb) => {
      const m = matchMedia(narrowQuery);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => (matchMedia(narrowQuery).matches ? "tall" : "wide"),
    () => "wide",
  );
}

const W = 144;
const H = 36;
const TERMINAL = new Set<S>(["refunded", "failed", "canceled", "needs_review"]);

type Verdict = "ok" | "rejected" | "special" | "noop";
type Step = { from: S; to: S; verdict: Verdict; text: string };
type Scenario = { id: string; label: string; steps: Step[] };

const SCENARIOS: Scenario[] = [
  {
    id: "happy",
    label: "Bank payout, start to finish",
    steps: [
      { from: "pending", to: "submitting", verdict: "ok", text: "The worker claims the payout and calls Stripe with an idempotency key." },
      { from: "submitting", to: "processing", verdict: "ok", text: "Stripe accepts the ACH debit. Bank money takes days to settle." },
      { from: "processing", to: "paid", verdict: "ok", text: "The webhook confirms settlement inside a database transaction." },
    ],
  },
  {
    id: "race",
    label: "Job and webhook race",
    steps: [
      { from: "processing", to: "paid", verdict: "ok", text: "The webhook wins: compare-and-set from processing to paid." },
      { from: "processing", to: "paid", verdict: "noop", text: "The scheduled job arrives second. Its filter no longer matches and the row is already there, so it's a no-op, not a second write." },
    ],
  },
  {
    id: "late",
    label: "Stale failure event",
    steps: [
      { from: "processing", to: "paid", verdict: "ok", text: "The payment settles." },
      { from: "paid", to: "failed", verdict: "rejected", text: "An older failure event arrives late. paid → failed isn't on the allow-list, and Stripe shows the money moved, so it's ignored." },
    ],
  },
  {
    id: "crash",
    label: "Crash right after charging",
    steps: [
      { from: "pending", to: "submitting", verdict: "ok", text: "The charge request goes out… then the process dies before saving the result." },
      { from: "submitting", to: "processing", verdict: "special", text: "The next run finds the charge Stripe already created and binds to it instead of charging again." },
      { from: "submitting", to: "needs_review", verdict: "ok", text: "If Stripe's answer is ambiguous, it fails closed to a human." },
    ],
  },
  {
    id: "double",
    label: "Offer replaced mid-payment",
    steps: [
      { from: "processing", to: "processing", verdict: "noop", text: "The first charge for this artist is still settling over ACH." },
      { from: "pending", to: "submitting", verdict: "rejected", text: "The booking changes and a new payout appears for the same person. The guard sees money in flight and refuses to charge." },
      { from: "pending", to: "needs_review", verdict: "ok", text: "Parked with telemetry. A person decides, not the job." },
    ],
  },
  {
    id: "ach-retry",
    label: "Bank payment fails, then resumes",
    steps: [
      { from: "processing", to: "failed", verdict: "ok", text: "A failure event arrives and the payout is marked failed." },
      { from: "failed", to: "processing", verdict: "special", text: "Stripe resumes the same payment. failed is terminal, with one exception: same charge, same binding." },
      { from: "processing", to: "paid", verdict: "ok", text: "It settles. No new charge was ever created." },
    ],
  },
];

const VERDICT: Record<Verdict, { mark: string; label: string }> = {
  ok: { mark: "✓", label: "allowed" },
  special: { mark: "↺", label: "allowed, bound to the same charge" },
  rejected: { mark: "✕", label: "rejected" },
  noop: { mark: "=", label: "no-op" },
};

function edgePath(a: S, b: S, pos: Record<S, { x: number; y: number }>, layout: Layout) {
  const p = pos[a];
  const q = pos[b];
  if (layout === "tall" && a === "submitting" && b === "paid") {
    // arc down the left margin, around processing
    return `M ${p.x - W / 2} ${p.y} C ${p.x - W / 2 - 40} ${p.y + 60}, ${q.x - W / 2 - 40} ${q.y - 60}, ${q.x - W / 2} ${q.y}`;
  }
  if (layout === "tall" && a === "failed" && b === "processing") {
    // dip under the processing → failed arrow so the two don't overlap
    return `M ${p.x - W / 2 + 12} ${p.y + H / 2} C ${p.x - 40} ${p.y + 46}, ${q.x + 40} ${q.y + 46}, ${q.x + W / 2 - 12} ${q.y + H / 2}`;
  }
  if (layout === "wide" && a === "submitting" && b === "paid") {
    // arc over processing
    return `M ${p.x + W / 2 - 10} ${p.y - H / 2} C ${p.x + 120} ${p.y - 95}, ${q.x - 120} ${q.y - 95}, ${q.x - W / 2 + 10} ${q.y - H / 2}`;
  }
  if (layout === "wide" && a === "failed" && b === "processing") {
    return `M ${p.x - 20} ${p.y - H / 2} C ${p.x - 30} ${p.y - 70}, ${q.x - 60} ${q.y + 50}, ${q.x - 30} ${q.y + H / 2}`;
  }
  // clip to box edges: pick exit/entry side by dominant direction
  const dx = q.x - p.x;
  const dy = q.y - p.y;
  let sx = p.x, sy = p.y, ex = q.x, ey = q.y;
  if (Math.abs(dx) * H > Math.abs(dy) * W) {
    sx += Math.sign(dx) * (W / 2);
    ex -= Math.sign(dx) * (W / 2);
    sy += (dy / Math.abs(dx || 1)) * (W / 2);
    ey -= (dy / Math.abs(dx || 1)) * (W / 2);
  } else {
    sy += Math.sign(dy) * (H / 2);
    ey -= Math.sign(dy) * (H / 2);
    sx += (dx / Math.abs(dy || 1)) * (H / 2);
    ex -= (dx / Math.abs(dy || 1)) * (H / 2);
  }
  return `M ${sx} ${sy} L ${ex} ${ey}`;
}

const EDGES: [S, S][] = (Object.keys(FORWARD) as S[]).flatMap((a) => FORWARD[a].map((b) => [a, b] as [S, S]));

export default function PayoutStateMachine() {
  const layout = useLayout();
  const pos = layout === "tall" ? POS_TALL : POS;
  const [selected, setSelected] = useState<S | null>(null);
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [stepIdx, setStepIdx] = useState(-1);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const play = (sc: Scenario) => {
    if (timer.current) clearTimeout(timer.current);
    setSelected(null);
    setScenario(sc);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setStepIdx(sc.steps.length - 1);
      return;
    }
    setStepIdx(0);
    const advance = (i: number) => {
      if (i >= sc.steps.length) return;
      timer.current = setTimeout(() => {
        setStepIdx(i);
        advance(i + 1);
      }, 1500);
    };
    advance(1);
  };

  const active = scenario && stepIdx >= 0 ? scenario.steps[stepIdx] : null;
  const legalFromSelected = useMemo(() => new Set(selected ? FORWARD[selected] : []), [selected]);

  const edgeState = (a: S, b: S) => {
    if (active && active.from === a && active.to === b) return "active";
    if (selected) return a === selected ? "legal" : "dim";
    return "idle";
  };

  const nodeState = (s: S) => {
    if (active) {
      if (s === active.to) return active.verdict === "rejected" ? "rejected" : "target";
      if (s === active.from) return "source";
      return "idle";
    }
    if (selected) {
      if (s === selected) return "selected";
      return legalFromSelected.has(s) ? "reachable" : "unreachable";
    }
    return "idle";
  };

  return (
    <figure className="psm" aria-labelledby="psm-cap">
      <div className="psm-head">
        <figcaption id="psm-cap">
          <span className="mono-label">Interactive · simplified illustration of the pattern</span>
          <span className="psm-title">Pick a state, or play a failure.</span>
        </figcaption>
        <div className="psm-scenarios" role="group" aria-label="Scenarios">
          {SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              className="psm-chip"
              aria-pressed={scenario?.id === sc.id}
              onClick={() => play(sc)}
            >
              {sc.label}
            </button>
          ))}
        </div>
      </div>

      <div className="psm-canvas">
        <svg viewBox={layout === "tall" ? "-30 0 366 490" : "0 0 820 350"} data-layout={layout} role="group" aria-label="Payout states and allowed transitions">
          <defs>
            <marker id="psm-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill="context-stroke" />
            </marker>
          </defs>

          {EDGES.map(([a, b]) => (
            <path key={`${a}-${b}`} d={edgePath(a, b, pos, layout)} className={`psm-edge is-${edgeState(a, b)}`} markerEnd="url(#psm-arrow)" />
          ))}
          {/* escape hatch, drawn dashed */}
          <path
            d={edgePath("failed", "processing", pos, layout)}
            className={`psm-edge psm-hatch is-${active?.from === "failed" && active.to === "processing" ? "active" : selected === "failed" ? "legal" : selected ? "dim" : "idle"}`}
            markerEnd="url(#psm-arrow)"
          />
          {/* rejected attempt, drawn only while active */}
          {active?.verdict === "rejected" && active.from !== active.to ? (
            <path d={edgePath(active.from, active.to, pos, layout)} className="psm-edge is-rejected" />
          ) : null}

          {(Object.keys(pos) as S[]).map((s) => {
            const { x, y } = pos[s];
            const st = nodeState(s);
            return (
              <g
                key={s}
                className={`psm-node is-${st}${TERMINAL.has(s) ? " is-terminal" : ""}`}
                transform={`translate(${x - W / 2}, ${y - H / 2})`}
                tabIndex={0}
                role="button"
                aria-pressed={selected === s}
                aria-label={`${s.replace("_", " ")}. ${FORWARD[s].length ? `Can move to ${FORWARD[s].join(", ").replaceAll("_", " ")}.` : "Terminal state."}`}
                onClick={() => {
                  setScenario(null);
                  setStepIdx(-1);
                  setSelected(selected === s ? null : s);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setScenario(null);
                    setStepIdx(-1);
                    setSelected(selected === s ? null : s);
                  }
                }}
              >
                <rect width={W} height={H} rx={8} />
                {TERMINAL.has(s) ? <rect className="psm-inner" x={3} y={3} width={W - 6} height={H - 6} rx={5} /> : null}
                <text x={W / 2} y={H / 2 + 4.5} textAnchor="middle">
                  {s}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="psm-panel" aria-live="polite">
        {scenario ? (
          <ol className="psm-log">
            {scenario.steps.slice(0, stepIdx + 1).map((st, i) => (
              <li key={i} className={`v-${st.verdict}`}>
                <span className="psm-mark" aria-hidden="true">{VERDICT[st.verdict].mark}</span>
                <span>
                  <code>
                    {st.from === st.to ? st.from : `${st.from} → ${st.to}`}
                  </code>{" "}
                  <span className="psm-verdict">{VERDICT[st.verdict].label}.</span> {st.text}
                </span>
              </li>
            ))}
          </ol>
        ) : selected ? (
          <p>
            <code>{selected}</code>{" "}
            {FORWARD[selected].length ? (
              <>
                can only move to <strong>{FORWARD[selected].join(", ")}</strong>
. Every other write is rejected by a compare-and-set filter derived from the same allow-list.
              </>
            ) : selected === "failed" ? (
              <>is terminal, with one exception: Stripe resuming the <em>same</em> payment may move it back to processing.</>
            ) : (
              <>is terminal. Nothing moves it, so a late or duplicate event can&apos;t reopen money that&apos;s settled.</>
            )}
          </p>
        ) : (
          <p>
            8 states, an allow-list of moves, one guarded exception. Click a state to see where it can go. Everything not drawn is rejected by the
            database, not by good intentions.
          </p>
        )}
      </div>
    </figure>
  );
}
