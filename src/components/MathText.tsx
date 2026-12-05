"use client";

import katex from "katex";
import { Fragment } from "react";

interface MathTextProps {
  text: string;
  className?: string;
}

type Segment =
  | { type: "text"; content: string }
  | { type: "inline-math"; content: string }
  | { type: "display-math"; content: string };

function splitMathSegments(input: string): Segment[] {
  const segments: Segment[] = [];
  const pattern = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;
  let lastIndex = 0;

  for (const match of input.matchAll(pattern)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      segments.push({ type: "text", content: input.slice(lastIndex, idx) });
    }
    const raw = match[0];
    if (raw.startsWith("$$") && raw.endsWith("$$")) {
      segments.push({
        type: "display-math",
        content: raw.slice(2, -2).trim(),
      });
    } else {
      segments.push({
        type: "inline-math",
        content: raw.slice(1, -1).trim(),
      });
    }
    lastIndex = idx + raw.length;
  }

  if (lastIndex < input.length) {
    segments.push({ type: "text", content: input.slice(lastIndex) });
  }

  return segments;
}

function renderFormattedText(text: string) {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-950">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
      return (
        <em key={idx} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    return <Fragment key={idx}>{token}</Fragment>;
  });
}

export function MathText({ text, className = "" }: MathTextProps) {
  const segments = splitMathSegments(text);

  return (
    <span className={className}>
      {segments.map((segment, index) => {
        if (segment.type === "text") {
          return (
            <Fragment key={index}>
              {renderFormattedText(segment.content)}
            </Fragment>
          );
        }

        const html = katex.renderToString(segment.content, {
          displayMode: segment.type === "display-math",
          throwOnError: false,
          strict: false,
        });

        if (segment.type === "display-math") {
          return (
            <span
              key={index}
              className="my-2 block overflow-x-auto"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }

        return (
          <span
            key={index}
            className="inline-block align-baseline"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      })}
    </span>
  );
}
