import Link from "next/link";
import type { ReactNode } from "react";

type AuthCardProps = {
  children: ReactNode;
  description: string;
  title: string;
};

export function AuthCard({ children, description, title }: AuthCardProps) {
  return (
    <section
      aria-labelledby="auth-title"
      className="w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-[var(--bg-surface)] shadow-2xl shadow-black/30"
    >
      <div className="p-7 sm:p-9">
        <Link
          href="/"
          className="inline-flex items-center gap-3 rounded-lg text-sm font-semibold text-slate-100 outline-none transition hover:text-white focus-visible:ring-2 focus-visible:ring-indigo-400"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-indigo-500 text-base font-bold text-white">
            K
          </span>
          <span>Kemini</span>
        </Link>

        <div className="mt-8">
          <h1
            id="auth-title"
            className="text-2xl font-semibold tracking-tight text-white"
          >
            {title}
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-400">{description}</p>
        </div>

        <div className="mt-7">{children}</div>
      </div>
    </section>
  );
}
