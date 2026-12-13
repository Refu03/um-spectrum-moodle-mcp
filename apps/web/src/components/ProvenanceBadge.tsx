import React from "react";

export type ProvenanceType =
  | "OFFICIAL SOURCE"
  | "AI INTERPRETATION"
  | "EXTERNAL SOURCE"
  | "UNVERIFIED";

const STYLES: Record<ProvenanceType, string> = {
  "OFFICIAL SOURCE":
    "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
  "AI INTERPRETATION":
    "bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800",
  "EXTERNAL SOURCE":
    "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
  UNVERIFIED:
    "bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800",
};

export function ProvenanceBadge({ type }: { type: ProvenanceType }) {
  return (
    <span
      className={`inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase border rounded ${STYLES[type]}`}
    >
      {type}
    </span>
  );
}
