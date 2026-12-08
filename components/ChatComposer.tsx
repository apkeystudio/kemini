"use client";

import React, { useRef, useState } from "react";
import { Attachment, ModelId } from "@/lib/chat-data";
import {
  BrainIcon,
  ChevronDownIcon,
  CloseIcon,
  GlobeIcon,
  MicIcon,
  PaperclipIcon,
  SendIcon,
  StopIcon,
} from "./Icons";

// Provider options sesuai nama di database
const PROVIDERS: { label: string; modelId: ModelId }[] = [
  { label: "GPT-4o", modelId: "omni" },
  { label: "GPT 5", modelId: "coder" },
  { label: "DeepSeek R1", modelId: "reasoner" },
  { label: "LLAMA 3.3", modelId: "creative" },
];

interface ChatComposerProps {
  input: string;
  setInput: React.Dispatch<React.SetStateAction<string>>;
  placeholder?: string;
  isGenerating: boolean;
  deepThink: boolean;
  setDeepThink: React.Dispatch<React.SetStateAction<boolean>>;
  webSearch: boolean;
  setWebSearch: React.Dispatch<React.SetStateAction<boolean>>;
  attachments: Attachment[];
  onAddAttachment: (file: File) => void;
  onRemoveAttachment: (id: string) => void;
  onSend: () => void;
  onStop: () => void;
  selectedModel: ModelId;
  onSelectModel: (modelId: ModelId) => void;
}

export function ChatComposer({
  input,
  setInput,
  placeholder = "Tanyakan apa saja ke AI Chat...",
  isGenerating,
  deepThink,
  setDeepThink,
  webSearch,
  setWebSearch,
  attachments,
  onAddAttachment,
  onRemoveAttachment,
  onSend,
  onStop,
  selectedModel,
  onSelectModel,
}: ChatComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isListening, setIsListening] = useState(false);
  const [isProviderOpen, setIsProviderOpen] = useState(false);
  const providerRef = useRef<HTMLDivElement>(null);

  // Tutup dropdown saat klik luar
  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (providerRef.current && !providerRef.current.contains(e.target as Node)) {
        setIsProviderOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const adjustHeight = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isGenerating && (input.trim() || attachments.length > 0)) {
        onSend();
        if (textareaRef.current) textareaRef.current.style.height = "auto";
      }
    }
  };

  const handleVoiceToggle = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }
    setIsListening(true);
    setTimeout(() => {
      setIsListening(false);
      setInput((prev) =>
        prev
          ? `${prev} Buatkan contoh arsitektur UI yang responsif`
          : "Buatkan contoh komponen kartu fitur modern menggunakan React dan Tailwind CSS"
      );
      setTimeout(adjustHeight, 30);
    }, 1700);
  };

  const selectedProvider = PROVIDERS.find((p) => p.modelId === selectedModel) ?? PROVIDERS[0];
  const canSend = Boolean(input.trim() || attachments.length > 0);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-4 pt-2 sm:pb-6">
      <div className="relative rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)]/90 p-3 shadow-xl shadow-black/5 backdrop-blur-xl transition-all duration-300 focus-within:border-indigo-500/50 focus-within:ring-4 focus-within:ring-indigo-500/10">
        {/* Attachment Chips */}
        {attachments.length > 0 && (
          <div className="mb-2.5 flex flex-wrap gap-2 px-1">
            {attachments.map((att) => (
              <div
                key={att.id}
                className="animate-pop-in flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sidebar)] px-2.5 py-1.5 text-xs"
              >
                <PaperclipIcon className="h-3.5 w-3.5 text-indigo-400" />
                <span className="max-w-[160px] truncate font-medium text-[var(--text-primary)]">
                  {att.name}
                </span>
                <span className="text-[var(--text-muted)]">{att.size}</span>
                <button
                  type="button"
                  onClick={() => onRemoveAttachment(att.id)}
                  className="rounded-md p-0.5 text-[var(--text-muted)] transition-colors hover:bg-rose-500/15 hover:text-rose-400"
                >
                  <CloseIcon className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          rows={1}
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            adjustHeight();
          }}
          onKeyDown={handleKeyDown}
          placeholder={isListening ? "Mendengarkan suara Anda..." : placeholder}
          className="max-h-[180px] w-full resize-none bg-transparent px-2 py-1 text-[15px] leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
        />

        {/* Toolbar */}
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onAddAttachment(file);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Lampirkan file"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-muted)] transition-all hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] active:scale-95"
            >
              <PaperclipIcon className="h-4 w-4" />
            </button>

            {/* Provider Selector */}
            <div ref={providerRef} className="relative">
              <button
                type="button"
                onClick={() => setIsProviderOpen((prev) => !prev)}
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-indigo-500/40 bg-indigo-500/10 px-3 text-xs font-medium text-indigo-400 transition-all duration-200 hover:bg-indigo-500/20 active:scale-95"
              >
                <span>{selectedProvider.label}</span>
                <ChevronDownIcon
                  className={`h-3 w-3 transition-transform duration-200 ${
                    isProviderOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isProviderOpen && (
                <div className="animate-pop-in absolute bottom-full left-0 z-30 mb-2 w-44 overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-xl shadow-black/20 backdrop-blur-xl">
                  <div className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Pilih Provider
                  </div>
                  {PROVIDERS.map((provider) => {
                    const isActive = provider.modelId === selectedModel;
                    return (
                      <button
                        key={provider.modelId}
                        type="button"
                        onClick={() => {
                          onSelectModel(provider.modelId);
                          setIsProviderOpen(false);
                        }}
                        className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm transition-colors ${
                          isActive
                            ? "bg-indigo-500/15 text-indigo-400"
                            : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        <span className="font-medium">{provider.label}</span>
                        {isActive && (
                          <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setDeepThink((prev) => !prev)}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-all duration-200 active:scale-95 ${
                deepThink
                  ? "border-amber-500/40 bg-amber-500/15 text-amber-500 dark:text-amber-300"
                  : "border-[var(--border-subtle)] text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
              }`}
            >
              <BrainIcon className="h-3.5 w-3.5" />
              <span>Penalaran</span>
            </button>

            <button
              type="button"
              onClick={() => setWebSearch((prev) => !prev)}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-all duration-200 active:scale-95 ${
                webSearch
                  ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-600 dark:text-cyan-300"
                  : "border-[var(--border-subtle)] text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
              }`}
            >
              <GlobeIcon className="h-3.5 w-3.5" />
              <span className="hidden xs:inline sm:inline">Cari Web</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleVoiceToggle}
              title="Input suara"
              className={`inline-flex h-9 items-center justify-center rounded-full px-2.5 transition-all duration-200 ${
                isListening
                  ? "bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30"
                  : "text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
              }`}
            >
              {isListening ? (
                <div className="flex h-4 items-center gap-0.5 px-1">
                  <span className="animate-voice-bar h-3.5 w-0.5 rounded-full bg-rose-400" />
                  <span className="animate-voice-bar h-4 w-0.5 rounded-full bg-rose-400 [animation-delay:0.15s]" />
                  <span className="animate-voice-bar h-2.5 w-0.5 rounded-full bg-rose-400 [animation-delay:0.3s]" />
                  <span className="animate-voice-bar h-4 w-0.5 rounded-full bg-rose-400 [animation-delay:0.2s]" />
                </div>
              ) : (
                <MicIcon className="h-4 w-4" />
              )}
            </button>

            {isGenerating ? (
              <button
                type="button"
                onClick={onStop}
                title="Hentikan generasi"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-500 text-white shadow-md shadow-rose-500/25 transition-all duration-200 hover:scale-105 hover:bg-rose-600 active:scale-95"
              >
                <StopIcon className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={!canSend}
                onClick={() => {
                  onSend();
                  if (textareaRef.current) textareaRef.current.style.height = "auto";
                }}
                title="Kirim pesan (Enter)"
                className={`flex h-9 w-9 items-center justify-center rounded-full transition-all duration-200 ${
                  canSend
                    ? "bg-gradient-to-tr from-indigo-500 via-violet-500 to-cyan-500 text-white shadow-md shadow-indigo-500/30 hover:scale-105 active:scale-95"
                    : "cursor-not-allowed bg-[var(--bg-surface-hover)] text-[var(--text-muted)] opacity-60"
                }`}
              >
                <SendIcon className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      <p className="mt-2 text-center text-[11px] text-[var(--text-muted)]">
        AI Chat dapat membuat kesalahan. Verifikasi informasi penting sebelum digunakan.
      </p>
    </div>
  );
}
