"use client";

import katex from "katex";
import React from "react";

function renderMathSegment(text: string, keyPrefix: string): React.ReactNode[] {
  const tokens = text.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g);
  return tokens.map((part, i) => {
    if (part.startsWith("$$") && part.endsWith("$$") && part.length > 4) {
      const expr = part.slice(2, -2).trim();
      const html = katex.renderToString(expr, { displayMode: true, throwOnError: false });
      return (
        <div
          key={`${keyPrefix}-dm-${i}`}
          className="my-3 overflow-x-auto"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    }
    if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
      const expr = part.slice(1, -1).trim();
      const html = katex.renderToString(expr, { displayMode: false, throwOnError: false });
      return <span key={`${keyPrefix}-im-${i}`} dangerouslySetInnerHTML={{ __html: html }} />;
    }
    // Single-asterisk italics inside plain text only
    const italicParts = part.split(/(\*[^*\n]+\*)/g);
    return (
      <React.Fragment key={`${keyPrefix}-tx-${i}`}>
        {italicParts.map((ip, ii) =>
          ip.startsWith("*") && ip.endsWith("*") && ip.length > 2 ? (
            <em key={`${keyPrefix}-it-${i}-${ii}`} className="italic text-[var(--text-primary)]">
              {ip.slice(1, -1)}
            </em>
          ) : (
            <React.Fragment key={`${keyPrefix}-pl-${i}-${ii}`}>{ip}</React.Fragment>
          ),
        )}
      </React.Fragment>
    );
  });
}

/**
 * Renders **bold** (including bold wrapping inline math like **$x^2$**),
 * *italic*, inline ($...$), and display ($$...$$) KaTeX math cleanly.
 */
export function RichMathText({
  text,
  className = "",
  inline = false,
}: {
  text: string;
  className?: string;
  inline?: boolean;
}) {
  const boldSegments = text.split(/(\*\*[\s\S]+?\*\*)/g);

  const content = boldSegments.map((seg, bi) => {
    if (seg.startsWith("**") && seg.endsWith("**") && seg.length > 4) {
      return (
        <strong key={`b-${bi}`} className="font-semibold text-[var(--text-primary)]">
          {renderMathSegment(seg.slice(2, -2), `b-${bi}`)}
        </strong>
      );
    }
    return <React.Fragment key={`r-${bi}`}>{renderMathSegment(seg, `r-${bi}`)}</React.Fragment>;
  });

  if (inline) {
    return <span className={className}>{content}</span>;
  }
  return <div className={className}>{content}</div>;
}

export function DisplayFormula({ tex, className = "" }: { tex: string; className?: string }) {
  const html = katex.renderToString(tex, { displayMode: true, throwOnError: false });
  return <div className={`overflow-x-auto ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}
