import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/AuthCard";
import { ForgotPasswordForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = {
  title: "Lupa Kata Sandi | Kemini",
  description: "Minta tautan untuk mengatur ulang kata sandi Kemini.",
};

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Lupa kata sandi?"
      description="Masukkan email akun Anda. Jika terdaftar, kami akan mengirim tautan untuk mengatur ulang kata sandi."
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
