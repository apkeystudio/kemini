import "server-only";

import nodemailer from "nodemailer";
import {
  createResetPasswordUrl,
  getAuthEmailSettings,
} from "@/lib/auth-email-config";

export function createPasswordResetMailer() {
  const settings = getAuthEmailSettings(process.env);
  const transporter = nodemailer.createTransport({
    host: settings.host,
    port: settings.port,
    secure: settings.secure,
    auth: {
      user: settings.user,
      pass: settings.password,
    },
  });

  return async (email: string, token: string): Promise<void> => {
    const resetUrl = createResetPasswordUrl(settings.appUrl, token).toString();

    await transporter.sendMail({
      from: settings.from,
      to: email,
      subject: "Atur ulang kata sandi akun Kemini",
      text: [
        "Kami menerima permintaan untuk mengatur ulang kata sandi akun Anda.",
        "",
        `Buka tautan ini untuk melanjutkan: ${resetUrl}`,
        "",
        "Tautan ini hanya berlaku selama satu jam dan hanya dapat digunakan sekali.",
        "Jika Anda tidak meminta pengaturan ulang kata sandi, abaikan email ini.",
      ].join("\n"),
    });
  };
}
