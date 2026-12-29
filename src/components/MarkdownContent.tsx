import React from "react";

/**
 * Renders basic Markdown safely into React elements with zero dangerouslySetInnerHTML.
 * Supports headings (##, ###), bullet lists (- / *), bold (**text**), and paragraphs.
 */
function renderInline(text: string): React.ReactNode[] {
  const segments = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return segments.map((seg, i) => {
    if (seg.startsWith("**") && seg.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-[var(--text-primary)]">
          {seg.slice(2, -2)}
        </strong>
      );
    }
    if (seg.startsWith("`") && seg.endsWith("`")) {
      return (
        <code
          key={i}
          className="rounded bg-[var(--surface-subtle)] px-1.5 py-0.5 font-mono text-[0.9em] text-[var(--text-primary)]"
        >
          {seg.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{seg}</React.Fragment>;
  });
}

export function MarkdownContent({ content }: { content: string }) {
  const blocks = content.replace(/\r\n/g, "\n").split(/\n\n+/);

  return (
    <div className="space-y-5 text-[15px] leading-7 text-[var(--text-secondary)]">
      {blocks.map((block, idx) => {
        const trimmed = block.trim();
        if (!trimmed) return null;

        if (trimmed.startsWith("### ")) {
          return (
            <h3
              key={idx}
              className="pt-2 text-lg font-semibold tracking-tight text-[var(--text-primary)]"
            >
              {trimmed.slice(4)}
            </h3>
          );
        }
        if (trimmed.startsWith("## ")) {
          return (
            <h2
              key={idx}
              className="pt-4 text-xl font-semibold tracking-tight text-[var(--text-primary)]"
            >
              {trimmed.slice(3)}
            </h2>
          );
        }
        if (trimmed.startsWith("# ")) {
          return (
            <h2
              key={idx}
              className="pt-4 text-2xl font-semibold tracking-tight text-[var(--text-primary)]"
            >
              {trimmed.slice(2)}
            </h2>
          );
        }

        const lines = trimmed.split("\n");
        if (lines.every((l) => /^[-*]\s+/.test(l.trim()))) {
          return (
            <ul key={idx} className="list-disc space-y-2 pl-5">
              {lines.map((line, lIdx) => (
                <li key={lIdx}>{renderInline(line.trim().replace(/^[-*]\s+/, ""))}</li>
              ))}
            </ul>
          );
        }

        return <p key={idx}>{renderInline(trimmed.replace(/\n/g, " "))}</p>;
      })}
    </div>
  );
}
