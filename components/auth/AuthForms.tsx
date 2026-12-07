"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  loginAction,
  registerAction,
  requestPasswordResetAction,
  resetPasswordAction,
} from "@/app/auth/actions";
import type { AuthActionState } from "@/app/auth/actions";

function Field({
  children,
  error,
  htmlFor,
  label,
}: {
  children: React.ReactNode;
  error?: string;
  htmlFor: string;
  label: string;
}) {
  const errorId = `${htmlFor}-error`;

  return (
    <div className="space-y-2">
      <label htmlFor={htmlFor} className="text-sm font-medium text-slate-200">
        {label}
      </label>
      {children}
      {error ? (
        <p id={errorId} className="text-sm text-rose-300">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function inputClassName(error?: string) {
  return `h-11 w-full rounded-xl border bg-[#0d1017] px-3.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:ring-4 focus:ring-indigo-500/10 ${
    error
      ? "border-rose-400/60 focus:border-rose-400"
      : "border-white/10 focus:border-indigo-400"
  }`;
}

function ActionMessage({ state }: { state: AuthActionState }) {
  return state.message ? (
    <p
      role="status"
      aria-live="polite"
      className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-3 text-sm leading-5 text-slate-300"
    >
      {state.message}
    </p>
  ) : null;
}

function SubmitButton({
  children,
  pending,
}: {
  children: string;
  pending: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-indigo-500 px-4 text-sm font-semibold text-white transition hover:bg-indigo-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/30 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Memproses..." : children}
    </button>
  );
}

export function LoginForm({ resetCompleted = false }: { resetCompleted?: boolean }) {
  const [state, action, pending] = useActionState(loginAction, {});

  return (
    <form action={action} className="space-y-5">
      {resetCompleted ? (
        <p
          role="status"
          className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] px-3.5 py-3 text-sm text-emerald-200"
        >
          Kata sandi berhasil diperbarui. Silakan masuk kembali.
        </p>
      ) : null}
      <Field
        htmlFor="identifier"
        label="Email atau nama pengguna"
        error={state.fieldErrors?.identifier}
      >
        <input
          id="identifier"
          name="identifier"
          type="text"
          autoComplete="username"
          required
          aria-invalid={Boolean(state.fieldErrors?.identifier)}
          aria-describedby={
            state.fieldErrors?.identifier ? "identifier-error" : undefined
          }
          className={inputClassName(state.fieldErrors?.identifier)}
          placeholder="nama@email.com"
        />
      </Field>

      <Field
        htmlFor="login-password"
        label="Kata sandi"
        error={state.fieldErrors?.password}
      >
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={Boolean(state.fieldErrors?.password)}
          aria-describedby={
            state.fieldErrors?.password ? "login-password-error" : undefined
          }
          className={inputClassName(state.fieldErrors?.password)}
          placeholder="Masukkan kata sandi"
        />
      </Field>

      <div className="flex justify-end">
        <Link
          href="/auth/forgot-password"
          className="text-sm text-indigo-300 outline-none transition hover:text-indigo-200 focus-visible:underline"
        >
          Lupa kata sandi?
        </Link>
      </div>

      <ActionMessage state={state} />
      <SubmitButton pending={pending}>Masuk</SubmitButton>

      <p className="text-center text-sm text-slate-400">
        Belum punya akun?{" "}
        <Link
          href="/auth/register"
          className="font-medium text-indigo-300 outline-none transition hover:text-indigo-200 focus-visible:underline"
        >
          Daftar
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, {});

  return (
    <form action={action} className="space-y-4">
      <Field
        htmlFor="fullName"
        label="Nama lengkap"
        error={state.fieldErrors?.fullName}
      >
        <input
          id="fullName"
          name="fullName"
          type="text"
          autoComplete="name"
          maxLength={100}
          required
          aria-invalid={Boolean(state.fieldErrors?.fullName)}
          aria-describedby={state.fieldErrors?.fullName ? "fullName-error" : undefined}
          className={inputClassName(state.fieldErrors?.fullName)}
          placeholder="Nama Anda"
        />
      </Field>

      <Field
        htmlFor="username"
        label="Nama pengguna"
        error={state.fieldErrors?.username}
      >
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          minLength={3}
          maxLength={32}
          pattern="[A-Za-z0-9._-]+"
          required
          aria-invalid={Boolean(state.fieldErrors?.username)}
          aria-describedby={state.fieldErrors?.username ? "username-error" : undefined}
          className={inputClassName(state.fieldErrors?.username)}
          placeholder="nama.pengguna"
        />
      </Field>

      <Field
        htmlFor="register-email"
        label="Email"
        error={state.fieldErrors?.email}
      >
        <input
          id="register-email"
          name="email"
          type="email"
          autoComplete="email"
          maxLength={254}
          required
          aria-invalid={Boolean(state.fieldErrors?.email)}
          aria-describedby={
            state.fieldErrors?.email ? "register-email-error" : undefined
          }
          className={inputClassName(state.fieldErrors?.email)}
          placeholder="nama@email.com"
        />
      </Field>

      <Field
        htmlFor="register-password"
        label="Kata sandi"
        error={state.fieldErrors?.password}
      >
        <input
          id="register-password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={128}
          required
          aria-invalid={Boolean(state.fieldErrors?.password)}
          aria-describedby={
            state.fieldErrors?.password ? "register-password-error" : undefined
          }
          className={inputClassName(state.fieldErrors?.password)}
          placeholder="Minimal 8 karakter"
        />
      </Field>

      <ActionMessage state={state} />
      <SubmitButton pending={pending}>Buat akun</SubmitButton>

      <p className="text-center text-sm text-slate-400">
        Sudah punya akun?{" "}
        <Link
          href="/auth/login"
          className="font-medium text-indigo-300 outline-none transition hover:text-indigo-200 focus-visible:underline"
        >
          Masuk
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(
    requestPasswordResetAction,
    {}
  );

  return (
    <form action={action} className="space-y-5">
      <Field
        htmlFor="recovery-email"
        label="Email akun"
        error={state.fieldErrors?.email}
      >
        <input
          id="recovery-email"
          name="email"
          type="email"
          autoComplete="email"
          maxLength={254}
          required
          aria-invalid={Boolean(state.fieldErrors?.email)}
          aria-describedby={
            state.fieldErrors?.email ? "recovery-email-error" : undefined
          }
          className={inputClassName(state.fieldErrors?.email)}
          placeholder="nama@email.com"
        />
      </Field>

      <ActionMessage state={state} />
      <SubmitButton pending={pending}>Kirim tautan reset</SubmitButton>

      <p className="text-center text-sm">
        <Link
          href="/auth/login"
          className="text-indigo-300 outline-none transition hover:text-indigo-200 focus-visible:underline"
        >
          Kembali ke halaman masuk
        </Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetPasswordAction, {});

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="token" value={token} />

      <Field
        htmlFor="new-password"
        label="Kata sandi baru"
        error={state.fieldErrors?.password}
      >
        <input
          id="new-password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={128}
          required
          aria-invalid={Boolean(state.fieldErrors?.password)}
          aria-describedby={
            state.fieldErrors?.password ? "new-password-error" : undefined
          }
          className={inputClassName(state.fieldErrors?.password)}
          placeholder="Minimal 8 karakter"
        />
      </Field>

      <Field
        htmlFor="confirm-password"
        label="Ulangi kata sandi baru"
        error={state.fieldErrors?.confirmPassword}
      >
        <input
          id="confirm-password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={128}
          required
          aria-invalid={Boolean(state.fieldErrors?.confirmPassword)}
          aria-describedby={
            state.fieldErrors?.confirmPassword
              ? "confirm-password-error"
              : undefined
          }
          className={inputClassName(state.fieldErrors?.confirmPassword)}
          placeholder="Ulangi kata sandi"
        />
      </Field>

      <ActionMessage state={state} />
      <SubmitButton pending={pending}>Simpan kata sandi</SubmitButton>

      <p className="text-center text-sm">
        <Link
          href="/auth/login"
          className="text-indigo-300 outline-none transition hover:text-indigo-200 focus-visible:underline"
        >
          Kembali ke halaman masuk
        </Link>
      </p>
    </form>
  );
}
