"use client";

import { useState } from "react";

/** Reveals the resume source behind every number on the receipt. */
export default function AuditToggle({ targetId }: { targetId: string }) {
  const [on, setOn] = useState(false);
  return (
    <button
      type="button"
      className="audit-btn"
      aria-pressed={on}
      aria-controls={targetId}
      onClick={() => {
        const next = !on;
        setOn(next);
        document.getElementById(targetId)?.setAttribute("data-audit", next ? "on" : "off");
      }}
    >
      {on ? "Hide sources" : "Audit these numbers →"}
    </button>
  );
}
