import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/AuthCard";
import { RegisterForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = {
  title: "Daftar | Kemini",
  description: "Buat akun Kemini baru.",
};

export default function RegisterPage() {
  return (
    <AuthCard
      title="Buat akun"
      description="Daftar untuk mulai menggunakan Kemini."
    >
      <RegisterForm />
    </AuthCard>
  );
}
