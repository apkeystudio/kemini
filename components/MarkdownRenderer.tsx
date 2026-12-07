"use client";

import React, { useState } from "react";
import { CheckIcon, CopyIcon } from "./Icons";

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="my-3.5 overflow-hidden rounded-2xl border border-white/10 bg-[var(--bg-code)] text-slate-200 shadow-lg">
      <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-4 py-2 text-xs">
        <span className="font-mono font-medium uppercase tracking-wider text-slate-400">
          {language || "code"}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          {copied ? (
            <>
              <CheckIcon className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-emerald-400">Tersalin</span>
            </>
          ) : (
            <>
              <CopyIcon className="h-3.5 w-3.5" />
              <span>Salin</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-slate-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function renderInline(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[var(--text-primary)]">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
      return (
        <em key={idx} className="italic text-[var(--text-secondary)]">
          {token.slice(1, -1)}
        </em>
      );
    }
    if (token.startsWith("`") && token.endsWith("`") && token.length > 2) {
      return (
        <code
          key={idx}
          className="rounded-md border border-[var(--border-subtle)] bg-indigo-500/10 px-1.5 py-0.5 font-mono text-[0.86em] text-indigo-600 dark:text-indigo-300"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

export function MarkdownRenderer({
  content,
  isStreaming = false,
}: {
  content: string;
  isStreaming?: boolean;
}) {
  // Split content into code blocks vs regular markdown segments (handles unclosed fences during streaming)
  const segments: Array<{ type: "text" | "code"; content: string; language?: string }> = [];
  const fenceRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)(?:```|$)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = fenceRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: "text",
        content: content.slice(lastIndex, match.index),
      });
    }
    segments.push({
      type: "code",
      language: match[1] || "text",
      content: match[2].replace(/\n$/, ""),
    });
    lastIndex = fenceRegex.lastIndex;
  }

  if (lastIndex < content.length) {
    segments.push({
      type: "text",
      content: content.slice(lastIndex),
    });
  }

  return (
    <div className="space-y-2.5 text-[15px] leading-7 text-[var(--text-secondary)]">
      {segments.map((seg, segIdx) => {
        if (seg.type === "code") {
          return (
            <CodeBlock
              key={`code-${segIdx}`}
              language={seg.language || "code"}
              code={seg.content}
            />
          );
        }

        const lines = seg.content.split("\n");
        const elements: React.ReactNode[] = [];
        let listBuffer: { ordered: boolean; items: string[] } | null = null;

        const flushList = (keyPrefix: string) => {
          if (!listBuffer) return;
          if (listBuffer.ordered) {
            elements.push(
              <ol key={keyPrefix} className="my-2 list-decimal space-y-1.5 pl-5">
                {listBuffer.items.map((item, i) => (
                  <li key={i} className="pl-1">
                    {renderInline(item)}
                  </li>
                ))}
              </ol>
            );
          } else {
            elements.push(
              <ul key={keyPrefix} className="my-2 list-disc space-y-1.5 pl-5 marker:text-indigo-400">
                {listBuffer.items.map((item, i) => (
                  <li key={i} className="pl-1">
                    {renderInline(item)}
                  </li>
                ))}
              </ul>
            );
          }
          listBuffer = null;
        };

        lines.forEach((rawLine, lineIdx) => {
          const line = rawLine.trimEnd();
          const key = `seg-${segIdx}-line-${lineIdx}`;

          if (!line.trim()) {
            flushList(`${key}-flush`);
            return;
          }

          // Headings
          if (line.startsWith("### ")) {
            flushList(`${key}-flush`);
            elements.push(
              <h3 key={key} className="pt-2 text-base font-semibold text-[var(--text-primary)]">
                {renderInline(line.slice(4))}
              </h3>
            );
            return;
          }
          if (line.startsWith("## ")) {
            flushList(`${key}-flush`);
            elements.push(
              <h2 key={key} className="pt-2.5 text-lg font-semibold text-[var(--text-primary)]">
                {renderInline(line.slice(3))}
              </h2>
            );
            return;
          }

          // Blockquote
          if (line.startsWith("> ")) {
            flushList(`${key}-flush`);
            elements.push(
              <blockquote
                key={key}
                className="my-2 border-l-2 border-indigo-400/70 bg-indigo-500/5 px-3.5 py-2 text-sm text-[var(--text-secondary)] rounded-r-xl"
              >
                {renderInline(line.slice(2))}
              </blockquote>
            );
            return;
          }

          // Unordered list
          const ulMatch = line.match(/^[-*]\s+(.*)$/);
          if (ulMatch) {
            if (!listBuffer || listBuffer.ordered) {
              flushList(`${key}-flush`);
              listBuffer = { ordered: false, items: [] };
            }
            listBuffer.items.push(ulMatch[1]);
            return;
          }

          // Ordered list
          const olMatch = line.match(/^\d+\.\s+(.*)$/);
          if (olMatch) {
            if (!listBuffer || !listBuffer.ordered) {
              flushList(`${key}-flush`);
              listBuffer = { ordered: true, items: [] };
            }
            listBuffer.items.push(olMatch[1]);
            return;
          }

          flushList(`${key}-flush`);
          const isLastSegmentAndLine =
            isStreaming && segIdx === segments.length - 1 && lineIdx === lines.length - 1;

          elements.push(
            <p key={key}>
              {renderInline(line)}
              {isLastSegmentAndLine && (
                <span className="animate-stream-cursor ml-1 inline-block h-4 w-1.5 translate-y-0.5 rounded-full bg-indigo-400 align-middle" />
              )}
            </p>
          );
        });

        flushList(`seg-${segIdx}-end`);
        return <React.Fragment key={`text-${segIdx}`}>{elements}</React.Fragment>;
      })}
      {isStreaming && segments.length === 0 && (
        <span className="animate-stream-cursor inline-block h-4 w-1.5 rounded-full bg-indigo-400" />
      )}
    </div>
  );
}
