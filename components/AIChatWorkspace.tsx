"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { hasActiveSessionAction, getSessionUserAction } from "@/app/auth/actions";
import { ensureAuthenticated } from "@/lib/auth-session-utils";
import {
  AI_MODELS,
  Attachment,
  Conversation,
  ModelId,
  SUGGESTIONS_BY_MODE,
  WORKSPACE_MODES,
  WorkspaceMode,
  createUniqueId,
} from "@/lib/chat-data";
import { sendChatToAPI } from "@/lib/chat-client";
import { ChatComposer } from "./ChatComposer";
import { ChatSidebar } from "./ChatSidebar";
import { ChatSkeleton } from "./ChatSkeleton";
import {
  AIChatLogo,
  ArrowDownIcon,
  CheckIcon,
  ChevronDownIcon,
  MoonIcon,
  PlusIcon,
  SidebarIcon,
  SunIcon,
} from "./Icons";
import { MessageBubble } from "./MessageBubble";

function getFormattedTime() {
  const now = new Date();
  return now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}

const PROVIDER_NAME_MAP: Record<ModelId, string> = {
  omni: "GPT-4o",
  reasoner: "DeepSeek R1",
  coder: "GPT 5",
  creative: "LLAMA 3.3",
};

export function AIChatWorkspace() {
  const router = useRouter();
  const checkGenerationAccess = () =>
    ensureAuthenticated(hasActiveSessionAction, () => router.push("/auth/login"));

  const [isBooting, setIsBooting] = useState(true);
  const [isSkeletonExiting, setIsSkeletonExiting] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [isSidebarDesktop, setIsSidebarDesktop] = useState(true);
  const [isSidebarMobile, setIsSidebarMobile] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [activeMode, setActiveMode] = useState<WorkspaceMode>("chat");
  const [selectedModel, setSelectedModel] = useState<ModelId>("omni");
  const [isModelMenuOpen, setIsModelMenuOpen] = useState(false);
  const [input, setInput] = useState("");
  const [deepThink, setDeepThink] = useState(false);
  const [webSearch, setWebSearch] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [streamingMsgId, setStreamingMsgId] = useState<string | null>(null);
  const [thinkingMsgId, setThinkingMsgId] = useState<string | null>(null);
  const [isTransitioningView, setIsTransitioningView] = useState(false);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const modelMenuRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const streamTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const thinkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bootFadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bootDoneTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeConvId) || null,
    [conversations, activeConvId]
  );

  const currentModel = useMemo(
    () => AI_MODELS.find((m) => m.id === selectedModel) || AI_MODELS[0],
    [selectedModel]
  );

  const currentModeConfig = useMemo(
    () => WORKSPACE_MODES.find((m) => m.id === activeMode) || WORKSPACE_MODES[0],
    [activeMode]
  );

  const currentSuggestions = useMemo(
    () => SUGGESTIONS_BY_MODE[activeMode] || SUGGESTIONS_BY_MODE.chat,
    [activeMode]
  );

  const clearBootTimers = useCallback(() => {
    if (bootFadeTimerRef.current) {
      clearTimeout(bootFadeTimerRef.current);
      bootFadeTimerRef.current = null;
    }
    if (bootDoneTimerRef.current) {
      clearTimeout(bootDoneTimerRef.current);
      bootDoneTimerRef.current = null;
    }
  }, []);

  const scheduleSkeletonExit = useCallback(() => {
    clearBootTimers();
    bootFadeTimerRef.current = setTimeout(() => setIsSkeletonExiting(true), 900);
    bootDoneTimerRef.current = setTimeout(() => {
      setIsBooting(false);
      setIsSkeletonExiting(false);
    }, 1350);
  }, [clearBootTimers]);

  // Boot skeleton
  useEffect(() => {
    scheduleSkeletonExit();
    return clearBootTimers;
  }, [scheduleSkeletonExit, clearBootTimers]);

  // Load riwayat chat dari MongoDB berdasarkan userUuid
  useEffect(() => {
    const loadHistory = async () => {
      const userUuid = await getSessionUserAction();
      if (!userUuid) return;

      try {
        const res = await fetch(`/api/chat/history?userUuid=${encodeURIComponent(userUuid)}`);
        if (!res.ok) return;
        const data = await res.json();
        if (!data.conversations || data.conversations.length === 0) return;

        const loaded: Conversation[] = data.conversations.map((conv: any) => {
          const messages = conv.messages.map((msg: any, i: number) => ({
            id: `${conv.conversationId}-${i}`,
            role: msg.role as "user" | "assistant",
            content: msg.content,
            timestamp: new Date(msg.timestamp).toLocaleTimeString("id-ID", {
              hour: "2-digit",
              minute: "2-digit",
            }),
            modelId: conv.modelId as ModelId,
            providerName: PROVIDER_NAME_MAP[conv.modelId as ModelId] ?? "GPT-4o",
            feedback: null,
          }));

          const updatedAt = new Date(conv.updatedAt);
          const now = new Date();
          const diffDays = Math.floor(
            (now.getTime() - updatedAt.getTime()) / (1000 * 60 * 60 * 24)
          );
          const group: Conversation["group"] =
            diffDays === 0 ? "Hari Ini" : diffDays === 1 ? "Kemarin" : "7 Hari Terakhir";

          const modeMap: Record<string, WorkspaceMode> = {
            omni: "chat",
            reasoner: "chat",
            coder: "coding",
            creative: "image",
          };

          return {
            id: conv.conversationId,
            title: conv.title,
            mode: (modeMap[conv.modelId] ?? "chat") as WorkspaceMode,
            group,
            updatedAt: updatedAt.toLocaleTimeString("id-ID", {
              hour: "2-digit",
              minute: "2-digit",
            }),
            modelId: conv.modelId as ModelId,
            messages,
          };
        });

        setConversations(loaded);
      } catch (err) {
        console.error("Gagal load riwayat chat:", err);
      }
    };
    loadHistory();
  }, []);

  // Dark mode class
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add("dark");
    else root.classList.remove("dark");
  }, [isDark]);

  // Close model dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (modelMenuRef.current && !modelMenuRef.current.contains(e.target as Node)) {
        setIsModelMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const stopGeneration = useCallback(() => {
    if (thinkTimerRef.current) { clearTimeout(thinkTimerRef.current); thinkTimerRef.current = null; }
    if (streamTimerRef.current) { clearInterval(streamTimerRef.current); streamTimerRef.current = null; }
    setThinkingMsgId(null);
    setStreamingMsgId(null);
  }, []);

  const handleNewChat = useCallback(() => {
    stopGeneration();
    setIsTransitioningView(true);
    setTimeout(() => {
      setActiveConvId(null);
      setInput("");
      setAttachments([]);
      setIsTransitioningView(false);
    }, 150);
  }, [stopGeneration]);

  const handleSelectMode = useCallback(
    (mode: WorkspaceMode) => {
      stopGeneration();
      const targetConfig = WORKSPACE_MODES.find((m) => m.id === mode) || WORKSPACE_MODES[0];
      setIsTransitioningView(true);
      setTimeout(() => {
        setActiveMode(mode);
        setActiveConvId(null);
        setSelectedModel(targetConfig.defaultModel);
        setInput("");
        setAttachments([]);
        setIsTransitioningView(false);
      }, 150);
    },
    [stopGeneration]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        handleNewChat();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setIsSidebarDesktop((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleNewChat]);

  const scrollToBottom = useCallback((smooth = true) => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  }, []);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    setShowScrollBottom(el.scrollHeight - el.scrollTop - el.clientHeight > 140);
  };

  useEffect(() => {
    if (!showScrollBottom) scrollToBottom(true);
  }, [activeConversation?.messages, showScrollBottom, scrollToBottom]);

  const startAssistantStreaming = useCallback(
    async (
      targetConvId: string,
      assistantMsgId: string,
      modelUsed: ModelId,
      conversationHistory: { role: "user" | "assistant"; content: string }[],
      userUuid: string,
      conversationTitle: string
    ) => {
      setThinkingMsgId(assistantMsgId);
      setStreamingMsgId(assistantMsgId);

      try {
        const result = await sendChatToAPI({
          messages: conversationHistory,
          modelId: modelUsed,
          userUuid,
          conversationId: targetConvId,
          conversationTitle,
        });

        setThinkingMsgId(null);

        // Simpan providerName ke message
        setConversations((prev) =>
          prev.map((c) => {
            if (c.id !== targetConvId) return c;
            return {
              ...c,
              messages: c.messages.map((m) =>
                m.id === assistantMsgId ? { ...m, providerName: result.providerName } : m
              ),
            };
          })
        );

        // Stream token-by-token
        const words = result.content.split(/(\s+)/);
        let wordIndex = 0;

        streamTimerRef.current = setInterval(() => {
          wordIndex = Math.min(wordIndex + 2, words.length);
          const partialText = words.slice(0, wordIndex).join("");

          setConversations((prev) =>
            prev.map((c) => {
              if (c.id !== targetConvId) return c;
              return {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === assistantMsgId ? { ...m, content: partialText } : m
                ),
              };
            })
          );

          if (wordIndex >= words.length) {
            if (streamTimerRef.current) {
              clearInterval(streamTimerRef.current);
              streamTimerRef.current = null;
            }
            setStreamingMsgId(null);
          }
        }, 26);
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : "Gagal mendapatkan respons dari AI.";
        setThinkingMsgId(null);
        setStreamingMsgId(null);
        setConversations((prev) =>
          prev.map((c) => {
            if (c.id !== targetConvId) return c;
            return {
              ...c,
              messages: c.messages.map((m) =>
                m.id === assistantMsgId ? { ...m, content: `⚠️ **Error:** ${errorMsg}` } : m
              ),
            };
          })
        );
      }
    },
    []
  );

  const handleSendMessage = async (overridePrompt?: string) => {
    const promptText = (overridePrompt ?? input).trim();
    if (!promptText && attachments.length === 0) return;
    if (!(await checkGenerationAccess())) return;

    const userUuid = await getSessionUserAction();
    if (!userUuid) { router.push("/auth/login"); return; }

    stopGeneration();
    setShowScrollBottom(false);

    const timestamp = getFormattedTime();
    const userMsgId = createUniqueId("msg-u");
    const assistantMsgId = createUniqueId("msg-a");
    const currentAttachments = overridePrompt ? [] : [...attachments];

    const userMessage = {
      id: userMsgId,
      role: "user" as const,
      content: promptText || "Tolong analisis lampiran yang saya kirimkan.",
      timestamp,
      attachments: currentAttachments.length > 0 ? currentAttachments : undefined,
    };

    const placeholderAssistant = {
      id: assistantMsgId,
      role: "assistant" as const,
      content: "",
      timestamp,
      modelId: selectedModel,
      usedWebSearch: webSearch,
    };

    let targetConvId = activeConvId;
    let conversationTitle = activeConversation?.title ?? "";

    if (!targetConvId) {
      targetConvId = createUniqueId("conv");
      conversationTitle =
        userMessage.content.length > 40
          ? `${userMessage.content.slice(0, 40)}...`
          : userMessage.content;

      const newConversation: Conversation = {
        id: targetConvId,
        title: conversationTitle,
        mode: activeMode,
        group: "Hari Ini",
        updatedAt: "Baru saja",
        modelId: selectedModel,
        messages: [userMessage, placeholderAssistant],
      };
      setConversations((prev) => [newConversation, ...prev]);
      setActiveConvId(targetConvId);
    } else {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetConvId
            ? { ...c, updatedAt: "Baru saja", modelId: selectedModel, messages: [...c.messages, userMessage, placeholderAssistant] }
            : c
        )
      );
    }

    if (!overridePrompt) { setInput(""); setAttachments([]); }

    const currentConv = conversations.find((c) => c.id === targetConvId);
    const existingMessages = currentConv
      ? currentConv.messages.filter((m) => m.content).map((m) => ({ role: m.role, content: m.content }))
      : [];
    const conversationHistory = [...existingMessages, { role: "user" as const, content: userMessage.content }];

    await startAssistantStreaming(targetConvId, assistantMsgId, selectedModel, conversationHistory, userUuid, conversationTitle);
  };

  const handleRegenerate = async (assistantMsgIndex: number) => {
    if (!activeConversation) return;

    const precedingUser = [...activeConversation.messages.slice(0, assistantMsgIndex)]
      .reverse()
      .find((m) => m.role === "user");
    if (!precedingUser) return;
    if (!(await checkGenerationAccess())) return;

    const userUuid = await getSessionUserAction();
    if (!userUuid) { router.push("/auth/login"); return; }

    stopGeneration();
    const targetMsg = activeConversation.messages[assistantMsgIndex];

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== activeConversation.id) return c;
        return {
          ...c,
          messages: c.messages.map((m) =>
            m.id === targetMsg.id
              ? { ...m, content: "", modelId: selectedModel, thinkingSteps: undefined, thinkingDuration: undefined, timestamp: getFormattedTime() }
              : m
          ),
        };
      })
    );

    const conversationHistory = activeConversation.messages
      .slice(0, assistantMsgIndex)
      .filter((m) => m.content)
      .map((m) => ({ role: m.role, content: m.content }));

    await startAssistantStreaming(activeConversation.id, targetMsg.id, selectedModel, conversationHistory, userUuid, activeConversation.title);
  };

  const handleFeedback = (msgId: string, type: "like" | "dislike") => {
    if (!activeConvId) return;
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== activeConvId) return c;
        return {
          ...c,
          messages: c.messages.map((m) =>
            m.id === msgId ? { ...m, feedback: m.feedback === type ? null : type } : m
          ),
        };
      })
    );
  };

  const handleSelectConversation = (id: string) => {
    if (id === activeConvId) return;
    stopGeneration();
    setIsTransitioningView(true);
    setTimeout(() => {
      const found = conversations.find((c) => c.id === id);
      if (found) { setSelectedModel(found.modelId); setActiveMode(found.mode); }
      setActiveConvId(id);
      setIsTransitioningView(false);
    }, 140);
  };

  const handleDeleteConversation = async (id: string) => {
    const userUuid = await getSessionUserAction();
    if (userUuid) {
      try {
        await fetch(`/api/chat/history?userUuid=${encodeURIComponent(userUuid)}&conversationId=${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
      } catch (err) {
        console.error("Gagal hapus conversation dari MongoDB:", err);
      }
    }
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeConvId === id) handleNewChat();
  };

  const handleAddAttachment = (file: File) => {
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const sizeLabel = sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
    const type: Attachment["type"] = file.type.startsWith("image/")
      ? "image"
      : file.name.match(/\.(ts|tsx|js|jsx|py|css|json)$/i)
      ? "code"
      : "document";
    setAttachments((prev) => [...prev, { id: createUniqueId("att"), name: file.name, type, size: sizeLabel }]);
  };

  return (
    <>
      {isBooting && <ChatSkeleton isExiting={isSkeletonExiting} />}

      <div className="relative flex h-dvh w-full overflow-hidden bg-[var(--bg-app)] text-[var(--text-primary)]">
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -top-40 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-[var(--accent-glow)] blur-[120px]" />
        </div>

        <ChatSidebar
          conversations={conversations}
          activeId={activeConvId}
          activeMode={activeMode}
          isOpenDesktop={isSidebarDesktop}
          isOpenMobile={isSidebarMobile}
          onCloseMobile={() => setIsSidebarMobile(false)}
          onToggleDesktop={() => setIsSidebarDesktop((prev) => !prev)}
          onSelectMode={handleSelectMode}
          onSelectConversation={handleSelectConversation}
          onNewChat={handleNewChat}
          onDeleteConversation={handleDeleteConversation}
        />

        <div className="relative z-10 flex min-w-0 flex-1 flex-col">
          {/* Header */}
          <header className="flex h-15 shrink-0 items-center justify-between border-b border-[var(--border-subtle)]/70 bg-[var(--bg-app)]/75 px-3.5 backdrop-blur-md sm:px-6">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsSidebarMobile(true)}
                aria-label="Buka menu sidebar"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] lg:hidden"
              >
                <SidebarIcon className="h-4 w-4" />
              </button>

              {!isSidebarDesktop && (
                <button
                  type="button"
                  onClick={() => setIsSidebarDesktop(true)}
                  title="Buka sidebar (Ctrl+B)"
                  className="hidden h-9 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] lg:inline-flex"
                >
                  <SidebarIcon className="h-4 w-4" />
                </button>
              )}

              <div ref={modelMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsModelMenuOpen((prev) => !prev)}
                  className="flex items-center gap-2 rounded-xl border border-transparent px-2.5 py-1.5 text-sm font-semibold text-[var(--text-primary)] transition-all hover:border-[var(--border-subtle)] hover:bg-[var(--bg-surface)]"
                >
                  <span className={`h-2.5 w-2.5 rounded-full bg-gradient-to-tr ${currentModel.accentGradient}`} />
                  <span>{currentModel.name}</span>
                  <span className="hidden rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-muted)] sm:inline-block">
                    {currentModel.badge}
                  </span>
                  <ChevronDownIcon className={`h-3.5 w-3.5 text-[var(--text-muted)] transition-transform duration-200 ${isModelMenuOpen ? "rotate-180" : ""}`} />
                </button>

                {isModelMenuOpen && (
                  <div className="animate-pop-in absolute left-0 top-full z-30 mt-2 w-80 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-2 shadow-2xl shadow-black/20 backdrop-blur-xl">
                    <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Pilih Model AI Chat
                    </div>
                    <div className="space-y-1">
                      {AI_MODELS.map((model) => {
                        const isSelected = model.id === selectedModel;
                        return (
                          <button
                            key={model.id}
                            type="button"
                            onClick={() => { setSelectedModel(model.id); setIsModelMenuOpen(false); }}
                            className={`flex w-full items-start gap-3 rounded-xl p-2.5 text-left transition-all ${isSelected ? "bg-indigo-500/10 ring-1 ring-indigo-500/30" : "hover:bg-[var(--bg-surface-hover)]"}`}
                          >
                            <span className={`mt-1 h-3 w-3 shrink-0 rounded-full bg-gradient-to-tr ${model.accentGradient}`} />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-[var(--text-primary)]">{model.name}</span>
                                <span className="rounded-full bg-[var(--bg-sidebar)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">{model.badge}</span>
                              </div>
                              <p className="mt-0.5 text-[11px] leading-snug text-[var(--text-muted)]">{model.description}</p>
                            </div>
                            {isSelected && <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {activeConversation && (
                <button
                  type="button"
                  onClick={handleNewChat}
                  title="Obrolan Baru"
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 px-3 text-xs font-medium text-[var(--text-secondary)] transition-all hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
                >
                  <PlusIcon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Baru</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsDark((prev) => !prev)}
                title={isDark ? "Ubah ke Mode Terang" : "Ubah ke Mode Gelap"}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 text-[var(--text-muted)] transition-all hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
              >
                {isDark ? <SunIcon className="h-4 w-4 text-amber-400" /> : <MoonIcon className="h-4 w-4 text-indigo-500" />}
              </button>
            </div>
          </header>

          {/* Chat Area */}
          <main
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="relative flex-1 overflow-y-auto scroll-smooth"
          >
            <div
              className={`mx-auto flex min-h-full w-full max-w-3xl flex-col px-4 transition-all duration-200 sm:px-6 ${
                isTransitioningView ? "translate-y-1 opacity-0" : "translate-y-0 opacity-100"
              }`}
            >
              {!activeConversation ? (
                <div className="my-auto flex flex-col items-center py-10 text-center">
                  <AIChatLogo className="mb-5 h-12 w-12 rounded-2xl" />
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${currentModeConfig.accentClass}`}>
                    {currentModeConfig.label}
                  </span>
                  <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                    {currentModeConfig.greeting}
                  </h1>
                  <div className="mt-7 grid w-full grid-cols-1 gap-2 text-left sm:grid-cols-2">
                    {currentSuggestions.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSendMessage(item.prompt)}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/60 px-4 py-3 text-left text-sm font-medium text-[var(--text-secondary)] transition-colors hover:border-indigo-500/40 hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] active:scale-[0.99]"
                      >
                        {item.title}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-6 py-6 sm:py-8">
                  {activeConversation.messages.map((msg, idx) => (
                    <MessageBubble
                      key={msg.id}
                      message={msg}
                      isStreaming={streamingMsgId === msg.id}
                      isThinking={thinkingMsgId === msg.id}
                      onRegenerate={msg.role === "assistant" ? () => handleRegenerate(idx) : undefined}
                      onFeedback={handleFeedback}
                    />
                  ))}
                </div>
              )}
            </div>

            {showScrollBottom && activeConversation && (
              <button
                type="button"
                onClick={() => { setShowScrollBottom(false); scrollToBottom(true); }}
                aria-label="Gulir ke pesan terbaru"
                className="animate-pop-in sticky bottom-4 left-1/2 z-20 mx-auto flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-lg backdrop-blur-md transition-transform hover:scale-110"
              >
                <ArrowDownIcon className="h-4 w-4" />
              </button>
            )}
          </main>

          {/* Composer */}
          <ChatComposer
            input={input}
            setInput={setInput}
            placeholder={currentModeConfig.placeholder}
            isGenerating={Boolean(streamingMsgId || thinkingMsgId)}
            deepThink={deepThink}
            setDeepThink={setDeepThink}
            webSearch={webSearch}
            setWebSearch={setWebSearch}
            attachments={attachments}
            onAddAttachment={handleAddAttachment}
            onRemoveAttachment={(id) => setAttachments((prev) => prev.filter((item) => item.id !== id))}
            onSend={() => handleSendMessage()}
            onStop={stopGeneration}
            selectedModel={selectedModel}
            onSelectModel={setSelectedModel}
          />
        </div>
      </div>
    </>
  );
}
