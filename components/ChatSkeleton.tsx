import React from "react";

interface ChatSkeletonProps {
  isExiting?: boolean;
}

export function ChatSkeleton({ isExiting = false }: ChatSkeletonProps) {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat antarmuka AI Chat"
      className={`fixed inset-0 z-50 flex h-dvh w-full overflow-hidden bg-[var(--bg-app)] transition-all duration-500 ease-out ${
        isExiting
          ? "pointer-events-none scale-[1.015] opacity-0 blur-[2px]"
          : "scale-100 opacity-100 blur-0"
      }`}
    >
      {/* Sidebar Skeleton (Desktop) */}
      <aside className="hidden w-[280px] shrink-0 flex-col justify-between border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] p-3.5 lg:flex">
        <div className="space-y-4">
          {/* Brand + Collapse */}
          <div className="flex items-center justify-between px-1 py-1">
            <div className="flex items-center gap-2.5">
              <div className="skeleton-shimmer h-8 w-8 rounded-xl" />
              <div className="skeleton-shimmer h-5 w-24 rounded-md" />
            </div>
            <div className="skeleton-shimmer h-7 w-7 rounded-lg" />
          </div>

          {/* New Chat Button */}
          <div className="skeleton-shimmer h-10 w-full rounded-xl" />

          {/* Menu Modes Skeleton (Chat, Image, Video, Coding) */}
          <div className="space-y-1.5 pt-1">
            <div className="skeleton-shimmer mx-1 h-3 w-12 rounded" />
            <div className="skeleton-shimmer h-9 w-full rounded-xl" />
            <div className="skeleton-shimmer h-9 w-full rounded-xl opacity-85" />
            <div className="skeleton-shimmer h-9 w-full rounded-xl opacity-80" />
            <div className="skeleton-shimmer h-9 w-full rounded-xl opacity-75" />
          </div>

          {/* Search Input */}
          <div className="skeleton-shimmer h-9 w-full rounded-xl opacity-80" />

          {/* History Group 1 */}
          <div className="space-y-2 pt-2">
            <div className="skeleton-shimmer mx-1 h-3 w-16 rounded" />
            <div className="skeleton-shimmer h-9 w-full rounded-xl" />
            <div className="skeleton-shimmer h-9 w-[92%] rounded-xl opacity-85" />
            <div className="skeleton-shimmer h-9 w-[86%] rounded-xl opacity-75" />
          </div>

          {/* History Group 2 */}
          <div className="space-y-2 pt-2">
            <div className="skeleton-shimmer mx-1 h-3 w-20 rounded" />
            <div className="skeleton-shimmer h-9 w-[95%] rounded-xl opacity-75" />
            <div className="skeleton-shimmer h-9 w-[80%] rounded-xl opacity-60" />
          </div>
        </div>

        {/* User Profile Card Skeleton */}
        <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/50 p-2.5">
          <div className="skeleton-shimmer h-9 w-9 shrink-0 rounded-full" />
          <div className="flex-1 space-y-1.5">
            <div className="skeleton-shimmer h-3.5 w-24 rounded" />
            <div className="skeleton-shimmer h-2.5 w-16 rounded opacity-70" />
          </div>
          <div className="skeleton-shimmer h-7 w-7 rounded-lg" />
        </div>
      </aside>

      {/* Main Content Skeleton */}
      <div className="flex flex-1 flex-col justify-between overflow-hidden">
        {/* Top Header */}
        <header className="flex h-15 shrink-0 items-center justify-between border-b border-[var(--border-subtle)]/60 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="skeleton-shimmer h-9 w-9 rounded-xl lg:hidden" />
            <div className="skeleton-shimmer h-9 w-44 rounded-xl" />
          </div>
          <div className="flex items-center gap-2">
            <div className="skeleton-shimmer hidden h-8 w-24 rounded-full sm:block" />
            <div className="skeleton-shimmer h-9 w-9 rounded-xl" />
            <div className="skeleton-shimmer h-9 w-9 rounded-xl" />
          </div>
        </header>

        {/* Center Hero Skeleton */}
        <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-8">
          {/* Glowing Orb Placeholder */}
          <div className="relative mb-6 flex items-center justify-center">
            <div className="absolute h-24 w-24 rounded-full bg-indigo-500/10 blur-2xl" />
            <div className="skeleton-shimmer h-14 w-14 rounded-2xl" />
          </div>

          {/* Greeting Lines */}
          <div className="mb-8 flex w-full max-w-md flex-col items-center gap-3">
            <div className="skeleton-shimmer h-8 w-72 rounded-xl sm:w-80" />
            <div className="skeleton-shimmer h-4 w-56 rounded-lg opacity-75 sm:w-64" />
          </div>

          {/* 4 Suggestion Cards Grid */}
          <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="flex flex-col gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/50 p-4"
                style={{ opacity: 1 - idx * 0.08 }}
              >
                <div className="flex items-center gap-2.5">
                  <div className="skeleton-shimmer h-8 w-8 rounded-xl" />
                  <div className="skeleton-shimmer h-4 w-32 rounded-md" />
                </div>
                <div className="skeleton-shimmer h-3 w-full rounded" />
                <div className="skeleton-shimmer h-3 w-4/5 rounded opacity-75" />
              </div>
            ))}
          </div>
        </main>

        {/* Bottom Composer Skeleton */}
        <footer className="mx-auto w-full max-w-3xl px-4 pb-5 pt-2">
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 p-3.5 shadow-sm">
            <div className="skeleton-shimmer mb-4 h-6 w-52 rounded-lg opacity-70" />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="skeleton-shimmer h-8 w-8 rounded-full" />
                <div className="skeleton-shimmer h-8 w-24 rounded-full" />
                <div className="skeleton-shimmer hidden h-8 w-20 rounded-full sm:block" />
              </div>
              <div className="flex items-center gap-2">
                <div className="skeleton-shimmer h-9 w-9 rounded-full" />
                <div className="skeleton-shimmer h-9 w-9 rounded-full" />
              </div>
            </div>
          </div>
          <div className="mx-auto mt-2.5 flex justify-center">
            <div className="skeleton-shimmer h-2.5 w-60 rounded opacity-50" />
          </div>
        </footer>
      </div>
    </div>
  );
}

export function MessageLoadingSkeleton() {
  return (
    <div className="animate-message-in flex items-start gap-3.5 py-2">
      <div className="skeleton-shimmer mt-0.5 h-8 w-8 shrink-0 rounded-xl" />
      <div className="flex-1 space-y-2.5 pt-1">
        <div className="skeleton-shimmer h-3.5 w-28 rounded-md" />
        <div className="skeleton-shimmer h-3.5 w-full rounded-md" />
        <div className="skeleton-shimmer h-3.5 w-[90%] rounded-md" />
        <div className="skeleton-shimmer h-3.5 w-[68%] rounded-md opacity-80" />
      </div>
    </div>
  );
}
