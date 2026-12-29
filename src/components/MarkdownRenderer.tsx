import React from "react";

function renderInlineBold(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-classroom-forestDark">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export default function MarkdownRenderer({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);

  return (
    <div className="space-y-3 text-sm leading-relaxed text-classroom-bodyInk">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;

        if (trimmed.startsWith("### ")) {
          return (
            <h3
              key={i}
              className="font-serif text-xl font-bold text-classroom-forestDark pt-3"
            >
              {trimmed.slice(4)}
            </h3>
          );
        }

        if (trimmed.startsWith("## ")) {
          return (
            <h2
              key={i}
              className="font-serif text-2xl font-bold text-classroom-forestDark pt-4 border-b border-classroom-mintBorder pb-1.5"
            >
              {trimmed.slice(3)}
            </h2>
          );
        }

        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          return (
            <div key={i} className="flex items-start gap-2.5 pl-2">
              <span className="mt-2 h-1.5 w-1.5 rounded-full bg-brass-600 shrink-0" />
              <p>{renderInlineBold(trimmed.slice(2))}</p>
            </div>
          );
        }

        return <p key={i}>{renderInlineBold(trimmed)}</p>;
      })}
    </div>
  );
}
