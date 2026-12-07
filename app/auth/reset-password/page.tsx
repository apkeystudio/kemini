import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { ResetPasswordForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = {
  title: "Atur Ulang Kata Sandi | Kemini",
  description: "Buat kata sandi baru untuk akun Kemini.",
  robots: {
    index: false,
    follow: false,
  },
  referrer: "no-referrer",
};

type ResetPasswordPageProps = {
  searchParams: Promise<{ token?: string | string[] }>;
};

export default function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  return (
    <Suspense
      fallback={
        <AuthCard
          title="Atur ulang kata sandi"
          description="Memuat tautan pemulihan..."
        >
          <p role="status" className="text-sm text-slate-400">
            Memuat...
          </p>
        </AuthCard>
      }
    >
      <ResetPasswordPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ResetPasswordPageContent({
  searchParams,
}: ResetPasswordPageProps) {
  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token : "";

  return (
    <AuthCard
      title="Buat kata sandi baru"
      description="Gunakan kata sandi yang kuat untuk melindungi akun Anda."
    >
      <ResetPasswordForm token={token} />
    </AuthCard>
  );
}
