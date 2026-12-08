"use client";

import React, { useState } from "react";
import { AI_MODELS, MediaPreview, Message } from "@/lib/chat-data";
import {
  AIChatLogo,
  BrainIcon,
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  GlobeIcon,
  ImageIcon,
  PaperclipIcon,
  PlayIcon,
  RefreshIcon,
  ThumbDownIcon,
  ThumbUpIcon,
  VideoIcon,
} from "./Icons";
import { MarkdownRenderer } from "./MarkdownRenderer";
import { MessageLoadingSkeleton } from "./ChatSkeleton";

interface MessageBubbleProps {
  message: Message;
  isStreaming?: boolean;
  isThinking?: boolean;
  onRegenerate?: () => void;
  onFeedback?: (id: string, type: "like" | "dislike") => void;
}

function MediaPreviewCard({
  media,
  isStreaming,
}: {
  media: MediaPreview;
  isStreaming: boolean;
}) {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div className="animate-message-in my-3 overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-lg">
      <div
        className={`relative flex aspect-video w-full items-center justify-center overflow-hidden bg-gradient-to-br ${media.gradient}`}
      >
        {/* Animated ambient mesh */}
        <div
          className={`absolute -left-10 -top-10 h-44 w-44 rounded-full bg-indigo-400/30 blur-3xl transition-transform duration-1000 ${
            isPlaying || isStreaming ? "translate-x-10 translate-y-6 scale-125" : ""
          }`}
        />
        <div
          className={`absolute -bottom-10 -right-10 h-44 w-44 rounded-full bg-cyan-400/30 blur-3xl transition-transform duration-1000 ${
            isPlaying || isStreaming ? "-translate-x-8 -translate-y-6 scale-125" : ""
          }`}
        />

        {/* Subtle grid overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.14)_1px,transparent_1px)] [background-size:18px_18px] opacity-40" />

        {/* Center Visual Badge / Play Button */}
        <div className="relative z-10 flex flex-col items-center gap-3 px-6 text-center">
          {media.kind === "video" ? (
            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              className="group flex h-14 w-14 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white shadow-xl backdrop-blur-md transition-all duration-300 hover:scale-110 hover:bg-black/65"
              title={isPlaying ? "Jeda pratinjau" : "Putar pratinjau"}
            >
              {isPlaying ? (
                <span className="flex items-center gap-1">
                  <span className="h-4 w-1.5 rounded-full bg-white" />
                  <span className="h-4 w-1.5 rounded-full bg-white" />
                </span>
              ) : (
                <PlayIcon className="ml-0.5 h-5 w-5" />
              )}
            </button>
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/25 bg-black/35 text-white shadow-lg backdrop-blur-md">
              <ImageIcon className="h-6 w-6" />
            </div>
          )}

          <div className="max-w-md rounded-xl border border-white/15 bg-black/35 px-3.5 py-2 text-white backdrop-blur-md">
            <p className="text-xs font-semibold">{media.title}</p>
            <p className="mt-0.5 line-clamp-2 text-[11px] text-white/75">{media.prompt}</p>
          </div>
        </div>

        {/* Top-left & Bottom-right Metadata Pills */}
        <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-md">
          {media.kind === "video" ? (
            <VideoIcon className="h-3 w-3 text-cyan-300" />
          ) : (
            <ImageIcon className="h-3 w-3 text-fuchsia-300" />
          )}
          <span>{media.styleTag}</span>
        </div>

        <div className="absolute bottom-3 right-3 rounded-full border border-white/15 bg-black/45 px-2.5 py-1 font-mono text-[10px] text-white backdrop-blur-md">
          {media.duration ? `${media.duration} • ` : ""}
          {media.aspectRatio}
        </div>

        {media.kind === "video" && isPlaying && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
            <div className="h-full w-2/3 animate-pulse bg-gradient-to-r from-cyan-400 to-indigo-400" />
          </div>
        )}
      </div>
    </div>
  );
}

export function MessageBubble({
  message,
  isStreaming = false,
  isThinking = false,
  onRegenerate,
  onFeedback,
}: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const [showThinking, setShowThinking] = useState(isThinking);

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  if (message.role === "user") {
    return (
      <div className="animate-message-in flex w-full justify-end">
        <div className="group flex max-w-[85%] flex-col items-end gap-1.5 sm:max-w-[75%]">
          {message.attachments && message.attachments.length > 0 && (
            <div className="flex flex-wrap justify-end gap-1.5">
              {message.attachments.map((att) => (
                <span
                  key={att.id}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-secondary)] shadow-xs"
                >
                  <PaperclipIcon className="h-3.5 w-3.5 text-indigo-400" />
                  <span className="max-w-[160px] truncate font-medium">{att.name}</span>
                  <span className="text-[var(--text-muted)]">{att.size}</span>
                </span>
              ))}
            </div>
          )}

          <div className="rounded-3xl rounded-tr-lg border border-[var(--border-subtle)] bg-[var(--bg-user-bubble)] px-4.5 py-3 text-[15px] leading-relaxed text-[var(--text-primary)] shadow-xs transition-colors">
            <p className="whitespace-pre-wrap">{message.content}</p>
          </div>

          <div className="flex items-center gap-2 px-1 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            <span className="text-[11px] text-[var(--text-muted)]">{message.timestamp}</span>
            <button
              type="button"
              onClick={handleCopyMessage}
              title="Salin pesan"
              className="rounded-md p-1 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
            >
              {copied ? (
                <CheckIcon className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <CopyIcon className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const model = AI_MODELS.find((m) => m.id === message.modelId) || AI_MODELS[0];

  if (isThinking && !message.content) {
    return (
      <div className="animate-message-in space-y-3">
        <div className="flex items-center gap-3">
          <AIChatLogo className="h-8 w-8" animated />
          <div className="flex items-center gap-2.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-medium text-indigo-400">
            <BrainIcon className="h-3.5 w-3.5 animate-pulse" />
            <span>{model.shortName} sedang menganalisis</span>
            <span className="flex items-center gap-1 pl-0.5">
              <span className="animate-dot-1 h-1.5 w-1.5 rounded-full bg-indigo-400" />
              <span className="animate-dot-2 h-1.5 w-1.5 rounded-full bg-indigo-400" />
              <span className="animate-dot-3 h-1.5 w-1.5 rounded-full bg-indigo-400" />
            </span>
          </div>
        </div>
        <MessageLoadingSkeleton />
      </div>
    );
  }

  return (
    <div className="animate-message-in group flex w-full items-start gap-3.5">
      <div className="relative mt-0.5 shrink-0">
        {isStreaming && (
          <div className="absolute -inset-1 rounded-xl bg-gradient-to-tr from-indigo-500/40 to-cyan-400/40 blur-md animate-pulse" />
        )}
        <AIChatLogo className="relative h-8 w-8" animated={isStreaming} />
      </div>

      <div className="min-w-0 flex-1 space-y-2.5">
        {/* Assistant message header */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-[var(--text-primary)]">
            {model.name}
          </span>
          {message.providerName && (
            <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
              {message.providerName}
            </span>
          )}
          {message.usedWebSearch && (
            <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-medium text-cyan-400">
              <GlobeIcon className="h-3 w-3" />
              Web
            </span>
          )}
          <span className="text-[11px] text-[var(--text-muted)]">{message.timestamp}</span>
        </div>

        {/* Collapsible Thinking Process */}
        {message.thinkingSteps && message.thinkingSteps.length > 0 && (
          <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 transition-all duration-300">
            <button
              type="button"
              onClick={() => setShowThinking((prev) => !prev)}
              className="flex w-full items-center justify-between px-3.5 py-2 text-left text-xs font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
            >
              <span className="flex items-center gap-2">
                <BrainIcon className="h-3.5 w-3.5 text-amber-400" />
                <span>
                  Proses Berpikir{" "}
                  {message.thinkingDuration ? `(${message.thinkingDuration} dtk)` : ""}
                </span>
              </span>
              <ChevronDownIcon
                className={`h-3.5 w-3.5 transition-transform duration-300 ${
                  showThinking ? "rotate-180" : ""
                }`}
              />
            </button>
            <div
              className={`grid transition-all duration-300 ease-out ${
                showThinking ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <ul className="space-y-1.5 border-t border-[var(--border-subtle)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text-muted)]">
                  {message.thinkingSteps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400/70" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Media Preview Card (Image / Video Mode) */}
        {message.mediaPreview && (
          <MediaPreviewCard media={message.mediaPreview} isStreaming={isStreaming} />
        )}

        {/* Markdown Body */}
        <MarkdownRenderer content={message.content} isStreaming={isStreaming} />

        {/* Message Actions */}
        {!isStreaming && (
          <div className="flex items-center gap-1 pt-1 opacity-85 transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100">
            <button
              type="button"
              onClick={handleCopyMessage}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
            >
              {copied ? (
                <>
                  <CheckIcon className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Disalin</span>
                </>
              ) : (
                <>
                  <CopyIcon className="h-3.5 w-3.5" />
                  <span>Salin</span>
                </>
              )}
            </button>

            {onRegenerate && (
              <button
                type="button"
                onClick={onRegenerate}
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
              >
                <RefreshIcon className="h-3.5 w-3.5" />
                <span>Ulangi</span>
              </button>
            )}

            {onFeedback && (
              <div className="ml-1 flex items-center gap-0.5 border-l border-[var(--border-subtle)] pl-1.5">
                <button
                  type="button"
                  onClick={() => onFeedback(message.id, "like")}
                  title="Respons membantu"
                  className={`rounded-lg p-1.5 transition-colors ${
                    message.feedback === "like"
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <ThumbUpIcon className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onFeedback(message.id, "dislike")}
                  title="Perlu diperbaiki"
                  className={`rounded-lg p-1.5 transition-colors ${
                    message.feedback === "dislike"
                      ? "bg-rose-500/15 text-rose-400"
                      : "text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <ThumbDownIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
