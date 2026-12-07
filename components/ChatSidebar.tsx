"use client";

import React, { useMemo, useState } from "react";
import { Conversation, WORKSPACE_MODES, WorkspaceMode } from "@/lib/chat-data";
import {
  AIChatLogo,
  CloseIcon,
  CodeIcon,
  ImageIcon,
  MessageSquareIcon,
  MoonIcon,
  PlusIcon,
  RefreshIcon,
  SearchIcon,
  SidebarIcon,
  SunIcon,
  TrashIcon,
  VideoIcon,
} from "./Icons";

interface ChatSidebarProps {
  conversations: Conversation[];
  activeId: string | null;
  activeMode: WorkspaceMode;
  isOpenDesktop: boolean;
  isOpenMobile: boolean;
  isDark: boolean;
  onCloseMobile: () => void;
  onToggleDesktop: () => void;
  onSelectMode: (mode: WorkspaceMode) => void;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onDeleteConversation: (id: string) => void;
  onToggleTheme: () => void;
  onReplaySkeleton: () => void;
}

function getModeIcon(mode: WorkspaceMode, className = "h-4 w-4") {
  switch (mode) {
    case "chat":
      return <MessageSquareIcon className={className} />;
    case "image":
      return <ImageIcon className={className} />;
    case "video":
      return <VideoIcon className={className} />;
    case "coding":
      return <CodeIcon className={className} />;
  }
}

export function ChatSidebar({
  conversations,
  activeId,
  activeMode,
  isOpenDesktop,
  isOpenMobile,
  isDark,
  onCloseMobile,
  onToggleDesktop,
  onSelectMode,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  onToggleTheme,
  onReplaySkeleton,
}: ChatSidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const groupedConversations = useMemo(() => {
    const filtered = conversations.filter((c) =>
      c.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
    );
    const groups: Array<{ label: Conversation["group"]; items: Conversation[] }> = [
      { label: "Hari Ini", items: [] },
      { label: "Kemarin", items: [] },
      { label: "7 Hari Terakhir", items: [] },
    ];
    for (const item of filtered) {
      const target = groups.find((g) => g.label === item.group);
      if (target) target.items.push(item);
    }
    return groups.filter((g) => g.items.length > 0);
  }, [conversations, searchQuery]);

  const sidebarContent = (
    <div className="flex h-full w-[280px] flex-col justify-between bg-[var(--bg-sidebar)] p-3.5 transition-colors duration-300">
      <div className="flex min-h-0 flex-1 flex-col gap-3">
        {/* Top Brand Row */}
        <div className="flex items-center justify-between px-1 py-0.5">
          <button
            type="button"
            onClick={onNewChat}
            className="group flex items-center gap-2.5 text-left"
          >
            <AIChatLogo className="h-8 w-8 transition-transform duration-300 group-hover:scale-105" />
            <div>
              <span className="block text-sm font-bold tracking-tight text-[var(--text-primary)]">
                AI Chat
              </span>
              <span className="block text-[10px] font-medium text-[var(--text-muted)]">
                Workspace Assistant
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={onToggleDesktop}
            title="Tutup sidebar (Ctrl+B)"
            className="hidden rounded-xl p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] lg:inline-flex"
          >
            <SidebarIcon className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            title="Tutup menu"
            className="inline-flex rounded-xl p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] lg:hidden"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        {/* New Chat Button */}
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onCloseMobile();
          }}
          className="group flex w-full items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm font-medium text-[var(--text-primary)] shadow-xs transition-all duration-200 hover:border-indigo-500/40 hover:bg-indigo-500/5 active:scale-[0.985]"
        >
          <span className="flex items-center gap-2.5">
            <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-gradient-to-tr from-indigo-500 to-violet-500 text-white transition-transform duration-300 group-hover:rotate-90">
              <PlusIcon className="h-3.5 w-3.5" />
            </span>
            Obrolan Baru
          </span>
          <kbd className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-sidebar)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
            Ctrl K
          </kbd>
        </button>

        {/* Primary Menu Navigation: Chat, Image, Video, Coding */}
        <nav aria-label="Menu utama AI Chat" className="space-y-1">
          <p className="px-2.5 pb-0.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Menu
          </p>
          {WORKSPACE_MODES.map((item) => {
            const isSelected = activeMode === item.id && activeId === null;
            const isCurrentMode = activeMode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectMode(item.id);
                  onCloseMobile();
                }}
                className={`group flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-medium transition-all duration-200 active:scale-[0.99] ${
                  isSelected
                    ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs ring-1 ring-indigo-500/30"
                    : isCurrentMode
                    ? "bg-[var(--bg-surface)]/65 text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-105 ${
                      isCurrentMode
                        ? item.accentClass
                        : "bg-[var(--bg-surface)]/80 text-[var(--text-muted)] group-hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {getModeIcon(item.id, "h-3.5 w-3.5")}
                  </span>
                  <span className="text-[13px] font-medium">{item.label}</span>
                </span>

                {item.badge && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                      isCurrentMode
                        ? item.accentClass
                        : "bg-[var(--bg-surface)] text-[var(--text-muted)]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Search Input */}
        <div className="relative pt-1">
          <SearchIcon className="pointer-events-none absolute left-3 top-[calc(50%+2px)] h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari riwayat obrolan..."
            className="w-full rounded-xl border border-transparent bg-[var(--bg-surface)]/65 py-2 pl-9 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-all focus:border-indigo-500/40 focus:bg-[var(--bg-surface)] focus:outline-none"
          />
        </div>

        {/* Conversation History */}
        <div className="flex-1 space-y-4 overflow-y-auto pr-1 pt-1">
          {groupedConversations.length === 0 ? (
            <p className="px-2 py-6 text-center text-xs text-[var(--text-muted)]">
              Tidak ada obrolan yang cocok.
            </p>
          ) : (
            groupedConversations.map((group) => (
              <div key={group.label} className="space-y-1">
                <p className="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {group.label}
                </p>
                {group.items.map((conv) => {
                  const isActive = conv.id === activeId;
                  return (
                    <div
                      key={conv.id}
                      className={`group relative flex items-center rounded-xl transition-all duration-200 ${
                        isActive
                          ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs ring-1 ring-[var(--border-subtle)]"
                          : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onSelectConversation(conv.id);
                          onCloseMobile();
                        }}
                        className="flex min-w-0 flex-1 items-center gap-2.5 px-2.5 py-2 text-left text-xs font-medium"
                      >
                        {getModeIcon(
                          conv.mode,
                          `h-3.5 w-3.5 shrink-0 ${
                            isActive ? "text-indigo-400" : "text-[var(--text-muted)]"
                          }`
                        )}
                        <span className="truncate">{conv.title}</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteConversation(conv.id);
                        }}
                        title="Hapus obrolan"
                        className="mr-1.5 rounded-lg p-1 text-[var(--text-muted)] opacity-0 transition-all hover:bg-rose-500/15 hover:text-rose-400 group-hover:opacity-100"
                      >
                        <TrashIcon className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Bottom Controls & User Profile */}
      <div className="mt-3 space-y-2 border-t border-[var(--border-subtle)] pt-3">
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 px-2.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition-all hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
          >
            {isDark ? (
              <>
                <SunIcon className="h-3.5 w-3.5 text-amber-400" />
                <span>Terang</span>
              </>
            ) : (
              <>
                <MoonIcon className="h-3.5 w-3.5 text-indigo-500" />
                <span>Gelap</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onReplaySkeleton();
            }}
            title="Putar ulang animasi skeleton loading"
            className="flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 px-2.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition-all hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
          >
            <RefreshIcon className="h-3.5 w-3.5 text-cyan-400" />
            <span>Skeleton</span>
          </button>
        </div>

        <div className="flex items-center gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 p-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-500 via-purple-500 to-cyan-400 text-xs font-bold text-white">
            U
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
              Pengguna Tamu
            </p>
            <p className="text-[10px] text-[var(--text-muted)]">AI Chat Plus • Aktif</p>
          </div>
          <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-semibold text-indigo-400">
            Pro
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden shrink-0 overflow-hidden border-r border-[var(--border-subtle)] transition-all duration-300 ease-in-out lg:block ${
          isOpenDesktop ? "w-[280px] opacity-100" : "w-0 border-r-0 opacity-0"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      <div
        className={`fixed inset-0 z-40 lg:hidden ${
          isOpenMobile ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <div
          onClick={onCloseMobile}
          className={`fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity duration-300 ${
            isOpenMobile ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          className={`relative z-10 h-full w-[280px] shadow-2xl transition-transform duration-300 ease-out ${
            isOpenMobile ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {sidebarContent}
        </aside>
      </div>
    </>
  );
}
