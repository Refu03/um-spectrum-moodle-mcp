"use client";

import { useState } from "react";
import { MathText } from "@/components/MathText";
import { ProvenanceBadge } from "@/components/ProvenanceBadge";

export default function MathWorkshopPage() {
  const [latexInput, setLatexInput] = useState("$$\\int_0^1 x^2 e^x \\, dx = e - 2$$");
  const [operation, setOperation] = useState<"evaluate" | "simplify" | "derivative">("derivative");
  const [expr, setExpr] = useState("x^3 * sin(x)");
  const [variable, setVariable] = useState("x");
  const [verifyResult, setVerifyResult] = useState<{
    ok: boolean;
    result?: string;
    disclaimer?: string;
    error?: string;
  } | null>(null);

  const runVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/math/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ operation, expression: expr, variable }),
    });
    setVerifyResult(await res.json());
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Mathematics Workshop</h1>
        <p className="text-xs text-[var(--text-muted)]">
          LaTeX derivation scratchpad + symbolic/numerical verification engine (mathjs)
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* LaTeX Scratchpad */}
        <section className="surface rounded p-4 space-y-3">
          <h2 className="text-sm font-semibold">LaTeX Derivation & Proof Scratchpad</h2>
          <textarea
            rows={5}
            value={latexInput}
            onChange={(e) => setLatexInput(e.target.value)}
            className="w-full p-2.5 font-mono text-xs rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
          />
          <div className="subtle-surface rounded p-3 min-h-[100px]">
            <div className="text-[10px] uppercase tracking-wide text-[var(--text-muted)] mb-1">
              Rendered Preview
            </div>
            <MathText text={latexInput} />
          </div>
        </section>

        {/* Symbolic / Numerical Verification */}
        <section className="surface rounded p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Computational Verification (mathjs)</h2>
            <ProvenanceBadge type="AI INTERPRETATION" />
          </div>
          <form onSubmit={runVerify} className="space-y-2.5 text-xs">
            <div className="flex gap-2">
              <select
                value={operation}
                onChange={(e) => setOperation(e.target.value as "evaluate" | "simplify" | "derivative")}
                className="px-2.5 py-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
              >
                <option value="derivative">Symbolic Derivative</option>
                <option value="simplify">Algebraic Simplify</option>
                <option value="evaluate">Numerical Evaluate</option>
              </select>
              {operation === "derivative" && (
                <input
                  value={variable}
                  onChange={(e) => setVariable(e.target.value)}
                  className="w-16 px-2.5 py-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-page)] font-mono"
                  placeholder="x"
                />
              )}
            </div>
            <input
              value={expr}
              onChange={(e) => setExpr(e.target.value)}
              className="w-full px-3 py-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-page)] font-mono"
              placeholder="e.g. x^3 * sin(x) or det([[1,2],[3,4]])"
            />
            <button
              type="submit"
              className="px-4 py-1.5 rounded bg-[var(--accent)] text-white font-medium"
            >
              Verify Calculation
            </button>
          </form>

          {verifyResult && (
            <div className="subtle-surface rounded p-3 text-xs space-y-1">
              {verifyResult.ok ? (
                <>
                  <div className="font-mono font-semibold text-sm">{verifyResult.result}</div>
                  <p className="text-[11px] text-[var(--text-muted)]">{verifyResult.disclaimer}</p>
                </>
              ) : (
                <div className="text-red-600">{verifyResult.error}</div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
