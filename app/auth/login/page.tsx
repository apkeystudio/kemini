import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { LoginForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = {
  title: "Masuk | Kemini",
  description: "Masuk ke akun Kemini.",
};

type LoginPageProps = {
  searchParams: Promise<{ reset?: string | string[] }>;
};

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <Suspense
      fallback={
        <AuthCard title="Masuk" description="Memuat halaman masuk...">
          <p role="status" className="text-sm text-slate-400">
            Memuat...
          </p>
        </AuthCard>
      }
    >
      <LoginPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginPageContent({ searchParams }: LoginPageProps) {
  const params = await searchParams;

  return (
    <AuthCard
      title="Selamat datang"
      description="Masuk untuk melanjutkan ke akun Kemini Anda."
    >
      <LoginForm resetCompleted={params.reset === "success"} />
    </AuthCard>
  );
}
