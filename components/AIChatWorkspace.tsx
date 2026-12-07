"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AI_MODELS,
  Attachment,
  Conversation,
  INITIAL_CONVERSATIONS,
  ModelId,
  SUGGESTIONS_BY_MODE,
  WORKSPACE_MODES,
  WorkspaceMode,
  createUniqueId,
  generateMockAIResponse,
} from "@/lib/chat-data";
import { ChatComposer } from "./ChatComposer";
import { ChatSidebar } from "./ChatSidebar";
import { ChatSkeleton } from "./ChatSkeleton";
import {
  AIChatLogo,
  ArrowDownIcon,
  BrainIcon,
  CheckIcon,
  ChevronDownIcon,
  CodeIcon,
  GlobeIcon,
  MoonIcon,
  PlusIcon,
  SidebarIcon,
  SparkleIcon,
  SunIcon,
} from "./Icons";
import { MessageBubble } from "./MessageBubble";

function getFormattedTime() {
  const now = new Date();
  return now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}

export function AIChatWorkspace() {
  // Website Load Skeleton State
  const [isBooting, setIsBooting] = useState(true);
  const [isSkeletonExiting, setIsSkeletonExiting] = useState(false);

  // Theme & Layout State
  const [isDark, setIsDark] = useState(true);
  const [isSidebarDesktop, setIsSidebarDesktop] = useState(true);
  const [isSidebarMobile, setIsSidebarMobile] = useState(false);

  // Chat State
  const [conversations, setConversations] = useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [activeMode, setActiveMode] = useState<WorkspaceMode>("chat");
  const [selectedModel, setSelectedModel] = useState<ModelId>("omni");
  const [isModelMenuOpen, setIsModelMenuOpen] = useState(false);

  // Composer State
  const [input, setInput] = useState("");
  const [deepThink, setDeepThink] = useState(false);
  const [webSearch, setWebSearch] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);

  // Streaming State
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
    bootFadeTimerRef.current = setTimeout(() => {
      setIsSkeletonExiting(true);
    }, 900);
    bootDoneTimerRef.current = setTimeout(() => {
      setIsBooting(false);
      setIsSkeletonExiting(false);
    }, 1350);
  }, [clearBootTimers]);

  // Replay website load skeleton from user action
  const replayBootSkeleton = useCallback(() => {
    setIsBooting(true);
    setIsSkeletonExiting(false);
    scheduleSkeletonExit();
  }, [scheduleSkeletonExit]);

  // Initial mount: skeleton starts visible via initial state, schedule exit
  useEffect(() => {
    scheduleSkeletonExit();
    return clearBootTimers;
  }, [scheduleSkeletonExit, clearBootTimers]);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [isDark]);

  // Close model selector dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modelMenuRef.current && !modelMenuRef.current.contains(event.target as Node)) {
        setIsModelMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Stop any running generation timers
  const stopGeneration = useCallback(() => {
    if (thinkTimerRef.current) {
      clearTimeout(thinkTimerRef.current);
      thinkTimerRef.current = null;
    }
    if (streamTimerRef.current) {
      clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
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

  // Keyboard shortcuts (Ctrl+K for New Chat, Ctrl+B for Sidebar)
  useEffect(() => {
    const handleGlobalKeys = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        handleNewChat();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setIsSidebarDesktop((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleGlobalKeys);
    return () => window.removeEventListener("keydown", handleGlobalKeys);
  }, [handleNewChat]);

  const scrollToBottom = useCallback((smooth = true) => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth ? "smooth" : "auto",
    });
  }, []);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBottom(distanceFromBottom > 140);
  };

  // Auto-scroll when messages update
  useEffect(() => {
    if (!showScrollBottom) {
      scrollToBottom(true);
    }
  }, [activeConversation?.messages, showScrollBottom, scrollToBottom]);

  const startAssistantStreaming = useCallback(
    (
      targetConvId: string,
      assistantMsgId: string,
      promptText: string,
      modelUsed: ModelId,
      modeUsed: WorkspaceMode,
      useThink: boolean,
      useSearch: boolean
    ) => {
      const reply = generateMockAIResponse(promptText, modelUsed, {
        deepThink: useThink,
        webSearch: useSearch,
        mode: modeUsed,
      });

      const needsThinkingDelay = Boolean(reply.thinkingSteps && reply.thinkingSteps.length > 0);
      if (needsThinkingDelay) {
        setThinkingMsgId(assistantMsgId);
      }
      setStreamingMsgId(assistantMsgId);

      const beginTokenStream = () => {
        setThinkingMsgId(null);

        // Attach thinking metadata & media preview first
        setConversations((prev) =>
          prev.map((c) => {
            if (c.id !== targetConvId) return c;
            return {
              ...c,
              messages: c.messages.map((m) =>
                m.id === assistantMsgId
                  ? {
                      ...m,
                      thinkingSteps: reply.thinkingSteps,
                      thinkingDuration: reply.thinkingDuration,
                      mediaPreview: reply.mediaPreview,
                    }
                  : m
              ),
            };
          })
        );

        const words = reply.content.split(/(\s+)/);
        let wordIndex = 0;

        streamTimerRef.current = setInterval(() => {
          const step = 2; // stream 2 tokens per tick for snappy natural cadence
          wordIndex = Math.min(wordIndex + step, words.length);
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
      };

      if (needsThinkingDelay) {
        thinkTimerRef.current = setTimeout(beginTokenStream, 850);
      } else {
        thinkTimerRef.current = setTimeout(beginTokenStream, 220);
      }
    },
    []
  );

  const handleSendMessage = (overridePrompt?: string) => {
    const promptText = (overridePrompt ?? input).trim();
    if (!promptText && attachments.length === 0) return;

    stopGeneration();
    setShowScrollBottom(false);

    const timestamp = getFormattedTime();
    const userMsgId = createUniqueId("msg-u");
    const assistantMsgId = createUniqueId("msg-a");
    const currentAttachments = overridePrompt ? [] : [...attachments];
    const shouldThink = deepThink || Boolean(currentModel.thinkingByDefault);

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
    const modeForConv = activeConversation?.mode || activeMode;

    if (!targetConvId) {
      targetConvId = createUniqueId("conv");
      const generatedTitle =
        userMessage.content.length > 40
          ? `${userMessage.content.slice(0, 40)}...`
          : userMessage.content;

      const newConversation: Conversation = {
        id: targetConvId,
        title: generatedTitle,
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
            ? {
                ...c,
                updatedAt: "Baru saja",
                modelId: selectedModel,
                messages: [...c.messages, userMessage, placeholderAssistant],
              }
            : c
        )
      );
    }

    if (!overridePrompt) {
      setInput("");
      setAttachments([]);
    }

    startAssistantStreaming(
      targetConvId,
      assistantMsgId,
      userMessage.content,
      selectedModel,
      modeForConv,
      shouldThink,
      webSearch
    );
  };

  const handleRegenerate = (assistantMsgIndex: number) => {
    if (!activeConversation) return;
    stopGeneration();

    // Find preceding user message
    const precedingUser = [...activeConversation.messages.slice(0, assistantMsgIndex)]
      .reverse()
      .find((m) => m.role === "user");

    if (!precedingUser) return;

    const targetMsg = activeConversation.messages[assistantMsgIndex];
    const shouldThink = deepThink || Boolean(currentModel.thinkingByDefault);

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== activeConversation.id) return c;
        return {
          ...c,
          messages: c.messages.map((m) =>
            m.id === targetMsg.id
              ? {
                  ...m,
                  content: "",
                  modelId: selectedModel,
                  thinkingSteps: undefined,
                  thinkingDuration: undefined,
                  timestamp: getFormattedTime(),
                }
              : m
          ),
        };
      })
    );

    startAssistantStreaming(
      activeConversation.id,
      targetMsg.id,
      precedingUser.content,
      selectedModel,
      activeConversation.mode,
      shouldThink,
      webSearch
    );
  };

  const handleFeedback = (msgId: string, type: "like" | "dislike") => {
    if (!activeConvId) return;
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== activeConvId) return c;
        return {
          ...c,
          messages: c.messages.map((m) =>
            m.id === msgId
              ? { ...m, feedback: m.feedback === type ? null : type }
              : m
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
      if (found) {
        setSelectedModel(found.modelId);
        setActiveMode(found.mode);
      }
      setActiveConvId(id);
      setIsTransitioningView(false);
    }, 140);
  };

  const handleDeleteConversation = (id: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeConvId === id) {
      handleNewChat();
    }
  };

  const handleAddAttachment = (file: File) => {
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const sizeLabel = sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
    const type: Attachment["type"] = file.type.startsWith("image/")
      ? "image"
      : file.name.match(/\.(ts|tsx|js|jsx|py|css|json)$/i)
      ? "code"
      : "document";

    setAttachments((prev) => [
      ...prev,
      {
        id: createUniqueId("att"),
        name: file.name,
        type,
        size: sizeLabel,
      },
    ]);
  };

  const getSuggestionIcon = (
    category: (typeof SUGGESTIONS_BY_MODE)["chat"][number]["category"]
  ) => {
    switch (category) {
      case "coding":
        return <CodeIcon className="h-4 w-4" />;
      case "analysis":
        return <BrainIcon className="h-4 w-4" />;
      case "creative":
        return <SparkleIcon className="h-4 w-4" />;
      case "concept":
        return <GlobeIcon className="h-4 w-4" />;
    }
  };

  return (
    <>
      {isBooting && <ChatSkeleton isExiting={isSkeletonExiting} />}

      <div className="relative flex h-dvh w-full overflow-hidden bg-[var(--bg-app)] text-[var(--text-primary)]">
        {/* Ambient Subtle Background Glow */}
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -top-40 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-[var(--accent-glow)] blur-[120px]" />
        </div>

        {/* Left Sidebar */}
        <ChatSidebar
          conversations={conversations}
          activeId={activeConvId}
          activeMode={activeMode}
          isOpenDesktop={isSidebarDesktop}
          isOpenMobile={isSidebarMobile}
          isDark={isDark}
          onCloseMobile={() => setIsSidebarMobile(false)}
          onToggleDesktop={() => setIsSidebarDesktop((prev) => !prev)}
          onSelectMode={handleSelectMode}
          onSelectConversation={handleSelectConversation}
          onNewChat={handleNewChat}
          onDeleteConversation={handleDeleteConversation}
          onToggleTheme={() => setIsDark((prev) => !prev)}
          onReplaySkeleton={replayBootSkeleton}
        />

        {/* Main Workspace */}
        <div className="relative z-10 flex min-w-0 flex-1 flex-col">
          {/* Header */}
          <header className="flex h-15 shrink-0 items-center justify-between border-b border-[var(--border-subtle)]/70 bg-[var(--bg-app)]/75 px-3.5 backdrop-blur-md sm:px-6">
            <div className="flex items-center gap-2">
              {/* Mobile Menu Button */}
              <button
                type="button"
                onClick={() => setIsSidebarMobile(true)}
                aria-label="Buka menu sidebar"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] lg:hidden"
              >
                <SidebarIcon className="h-4 w-4" />
              </button>

              {/* Desktop Sidebar Re-open Button */}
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

              {/* Model Selector Dropdown */}
              <div ref={modelMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsModelMenuOpen((prev) => !prev)}
                  className="flex items-center gap-2 rounded-xl border border-transparent px-2.5 py-1.5 text-sm font-semibold text-[var(--text-primary)] transition-all hover:border-[var(--border-subtle)] hover:bg-[var(--bg-surface)]"
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full bg-gradient-to-tr ${currentModel.accentGradient}`}
                  />
                  <span>{currentModel.name}</span>
                  <span className="hidden rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-muted)] sm:inline-block">
                    {currentModel.badge}
                  </span>
                  <ChevronDownIcon
                    className={`h-3.5 w-3.5 text-[var(--text-muted)] transition-transform duration-200 ${
                      isModelMenuOpen ? "rotate-180" : ""
                    }`}
                  />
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
                            onClick={() => {
                              setSelectedModel(model.id);
                              setIsModelMenuOpen(false);
                            }}
                            className={`flex w-full items-start gap-3 rounded-xl p-2.5 text-left transition-all ${
                              isSelected
                                ? "bg-indigo-500/10 ring-1 ring-indigo-500/30"
                                : "hover:bg-[var(--bg-surface-hover)]"
                            }`}
                          >
                            <span
                              className={`mt-1 h-3 w-3 shrink-0 rounded-full bg-gradient-to-tr ${model.accentGradient}`}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-[var(--text-primary)]">
                                  {model.name}
                                </span>
                                <span className="rounded-full bg-[var(--bg-sidebar)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                                  {model.badge}
                                </span>
                              </div>
                              <p className="mt-0.5 text-[11px] leading-snug text-[var(--text-muted)]">
                                {model.description}
                              </p>
                            </div>
                            {isSelected && (
                              <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Header Controls */}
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
                {isDark ? (
                  <SunIcon className="h-4 w-4 text-amber-400" />
                ) : (
                  <MoonIcon className="h-4 w-4 text-indigo-500" />
                )}
              </button>
            </div>
          </header>

          {/* Main Scrollable Chat Area */}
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
                /* Welcome / Empty State */
                <div className="my-auto flex flex-col items-center py-10 text-center">
                  <div className="animate-fade-up relative mb-6">
                    <div className="absolute -inset-4 rounded-full bg-gradient-to-tr from-indigo-500/30 via-violet-500/20 to-cyan-400/30 blur-2xl" />
                    <AIChatLogo className="animate-orb-float relative h-16 w-16 rounded-2xl" />
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${currentModeConfig.accentClass}`}
                  >
                    {currentModeConfig.label}
                  </span>

                  <h1 className="animate-fade-up mt-3 bg-gradient-to-r from-[var(--text-primary)] via-indigo-400 to-cyan-400 bg-clip-text text-3xl font-bold tracking-tight text-transparent [animation-delay:80ms] sm:text-4xl">
                    {currentModeConfig.greeting}
                  </h1>
                  <p className="animate-fade-up mt-3 max-w-lg text-sm leading-relaxed text-[var(--text-muted)] [animation-delay:160ms] sm:text-base">
                    {currentModeConfig.description}
                  </p>

                  {/* Capability Pills */}
                  <div className="animate-fade-up mt-5 flex flex-wrap items-center justify-center gap-2 [animation-delay:220ms]">
                    <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 px-3 py-1 text-xs text-[var(--text-secondary)]">
                      ⚡ Streaming Real-time
                    </span>
                    <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 px-3 py-1 text-xs text-[var(--text-secondary)]">
                      🧠 Mode Penalaran Bertahap
                    </span>
                    <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 px-3 py-1 text-xs text-[var(--text-secondary)]">
                      💻 Blok Kode Interaktif
                    </span>
                  </div>

                  {/* Suggestion Grid */}
                  <div className="animate-fade-up mt-8 grid w-full grid-cols-1 gap-3 text-left [animation-delay:280ms] sm:grid-cols-2">
                    {currentSuggestions.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSendMessage(item.prompt)}
                        className="group relative flex flex-col gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/75 p-4 text-left transition-all duration-300 hover:-translate-y-1 hover:border-indigo-500/40 hover:bg-[var(--bg-surface)] hover:shadow-lg hover:shadow-indigo-500/10 active:scale-[0.99]"
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`flex h-8 w-8 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-110 ${item.accent}`}
                          >
                            {getSuggestionIcon(item.category)}
                          </span>
                          <span className="text-sm font-semibold text-[var(--text-primary)]">
                            {item.title}
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                          {item.subtitle}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                /* Active Conversation Thread */
                <div className="flex flex-col gap-6 py-6 sm:py-8">
                  {activeConversation.messages.map((msg, idx) => (
                    <MessageBubble
                      key={msg.id}
                      message={msg}
                      isStreaming={streamingMsgId === msg.id}
                      isThinking={thinkingMsgId === msg.id}
                      onRegenerate={
                        msg.role === "assistant" ? () => handleRegenerate(idx) : undefined
                      }
                      onFeedback={handleFeedback}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Scroll To Bottom Floating Button */}
            {showScrollBottom && activeConversation && (
              <button
                type="button"
                onClick={() => {
                  setShowScrollBottom(false);
                  scrollToBottom(true);
                }}
                aria-label="Gulir ke pesan terbaru"
                className="animate-pop-in sticky bottom-4 left-1/2 z-20 mx-auto flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-lg backdrop-blur-md transition-transform hover:scale-110"
              >
                <ArrowDownIcon className="h-4 w-4" />
              </button>
            )}
          </main>

          {/* Bottom Composer */}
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
            onRemoveAttachment={(id) =>
              setAttachments((prev) => prev.filter((item) => item.id !== id))
            }
            onSend={() => handleSendMessage()}
            onStop={stopGeneration}
          />
        </div>
      </div>
    </>
  );
}
