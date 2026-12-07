import { Buffer } from "node:buffer";

export type AuthValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; fieldErrors: Record<string, string> };

export type RegistrationInput = {
  fullName: string;
  username: string;
  email: string;
  password: string;
};

export type LoginInput = {
  identifier: string;
  password: string;
};

export type ResetPasswordInput = {
  token: string;
  password: string;
};

type PasswordValidator = (password: string) => string | null;

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function isValidEmail(email: string): boolean {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validateRegistrationInput(
  formData: FormData,
  validatePassword: PasswordValidator
): AuthValidationResult<RegistrationInput> {
  const fullName = readString(formData, "fullName").trim();
  const username = readString(formData, "username").trim().toLowerCase();
  const email = normalizeEmail(readString(formData, "email"));
  const password = readString(formData, "password");
  const fieldErrors: Record<string, string> = {};
  const fullNameLength = Array.from(fullName).length;

  if (fullNameLength < 2 || fullNameLength > 100) {
    fieldErrors.fullName = "Nama harus terdiri dari 2 hingga 100 karakter.";
  }

  if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
    fieldErrors.username =
      "Nama pengguna harus terdiri dari 3 hingga 32 karakter: huruf, angka, titik, garis bawah, atau tanda hubung.";
  }

  if (!isValidEmail(email)) {
    fieldErrors.email = "Masukkan alamat email yang valid.";
  }

  const passwordError = validatePassword(password);
  if (passwordError) {
    fieldErrors.password = passwordError;
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }

  return { ok: true, value: { fullName, username, email, password } };
}

export function validateLoginInput(
  formData: FormData
): AuthValidationResult<LoginInput> {
  const identifier = readString(formData, "identifier").trim().toLowerCase();
  const password = readString(formData, "password");
  const fieldErrors: Record<string, string> = {};

  if (!identifier || identifier.length > 254) {
    fieldErrors.identifier = "Masukkan email atau nama pengguna.";
  }

  if (!password || Buffer.byteLength(password, "utf8") > 1024) {
    fieldErrors.password = "Masukkan kata sandi yang valid.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }

  return { ok: true, value: { identifier, password } };
}

export function validateResetRequestInput(
  formData: FormData
): AuthValidationResult<{ email: string }> {
  const email = normalizeEmail(readString(formData, "email"));

  if (!isValidEmail(email)) {
    return {
      ok: false,
      fieldErrors: { email: "Masukkan alamat email yang valid." },
    };
  }

  return { ok: true, value: { email } };
}

export function validateResetPasswordInput(
  formData: FormData,
  validatePassword: PasswordValidator
): AuthValidationResult<ResetPasswordInput> {
  const token = readString(formData, "token");
  const password = readString(formData, "password");
  const confirmPassword = readString(formData, "confirmPassword");
  const fieldErrors: Record<string, string> = {};

  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) {
    fieldErrors.token = "Tautan reset kata sandi tidak valid atau sudah kedaluwarsa.";
  }

  const passwordError = validatePassword(password);
  if (passwordError) {
    fieldErrors.password = passwordError;
  }

  if (password !== confirmPassword) {
    fieldErrors.confirmPassword = "Konfirmasi kata sandi tidak cocok.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }

  return { ok: true, value: { token, password } };
}
