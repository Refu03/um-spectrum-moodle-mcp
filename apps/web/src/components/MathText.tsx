"use client";

import katex from "katex";
import React from "react";

/**
 * Renders plain text with inline ($...$) and block ($$...$$) LaTeX via KaTeX.
 */
export function MathText({ text, className = "" }: { text: string; className?: string }) {
  const parts = text.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g);

  return (
    <div className={`whitespace-pre-wrap leading-relaxed ${className}`}>
      {parts.map((part, i) => {
        if (part.startsWith("$$") && part.endsWith("$$")) {
          const expr = part.slice(2, -2).trim();
          try {
            const html = katex.renderToString(expr, { displayMode: true, throwOnError: false });
            return (
              <div
                key={i}
                className="my-2 overflow-x-auto"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            );
          } catch {
            return <code key={i}>{part}</code>;
          }
        }
        if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
          const expr = part.slice(1, -1).trim();
          try {
            const html = katex.renderToString(expr, { displayMode: false, throwOnError: false });
            return <span key={i} dangerouslySetInnerHTML={{ __html: html }} />;
          } catch {
            return <code key={i}>{part}</code>;
          }
        }
        return <React.Fragment key={i}>{part}</React.Fragment>;
      })}
    </div>
  );
}
