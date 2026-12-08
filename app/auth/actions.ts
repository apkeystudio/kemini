"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AuthEmailConfigurationError } from "@/lib/auth-email-config";
import { createPasswordResetMailer } from "@/lib/auth-email";
import {
  deliverPasswordResetEmail,
  RESET_REQUEST_SUCCESS_MESSAGE,
} from "@/lib/auth-reset-delivery";
import {
  createOpaqueToken,
  hashPassword,
  hashToken,
  validatePassword,
  verifyPassword,
} from "@/lib/auth-crypto";
import {
  validateLoginInput,
  validateRegistrationInput,
  validateResetPasswordInput,
  validateResetRequestInput,
} from "@/lib/auth-validation";
import {
  isSessionActive,
  SESSION_COOKIE_NAME,
} from "@/lib/auth-session-utils";
import { prisma } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma/client";

export type AuthActionState = {
  message?: string;
  fieldErrors?: Record<string, string>;
};

const SESSION_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;
const RESET_TOKEN_LIFETIME_MS = 60 * 60 * 1000;
const INVALID_CREDENTIALS_MESSAGE = "Email/nama pengguna atau kata sandi salah.";
const INVALID_RESET_TOKEN_MESSAGE =
  "Tautan reset kata sandi tidak valid atau sudah kedaluwarsa.";
async function createSession(userUuid: string): Promise<void> {
  const token = createOpaqueToken();
  const expiresAt = new Date(Date.now() + SESSION_LIFETIME_MS);

  await prisma.authSession.create({
    data: {
      userUuid,
      tokenHash: hashToken(token),
      expiresAt,
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function hasActiveSessionAction(): Promise<boolean> {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return false;
  }

  const session = await prisma.authSession.findUnique({
    where: { tokenHash: hashToken(token) },
    select: { expiresAt: true },
  });

  return isSessionActive(session?.expiresAt ?? null, new Date());
}

export async function getSessionUserAction(): Promise<string | null> {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await prisma.authSession.findUnique({
    where: { tokenHash: hashToken(token) },
    select: { expiresAt: true, userUuid: true },
  });

  if (!isSessionActive(session?.expiresAt ?? null, new Date())) return null;

  return session?.userUuid ?? null;
}

export async function registerAction(
  _previousState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const validation = validateRegistrationInput(formData, validatePassword);
  if (!validation.ok) {
    return { fieldErrors: validation.fieldErrors };
  }

  const { fullName, username, email, password } = validation.value;
  let user: { uuid: string };

  try {
    user = await prisma.user.create({
      data: {
        fullName,
        username,
        email,
        password: await hashPassword(password),
        roles: {
          create: {
            role: "Member",
          },
        },
        profile: {
          create: {
            role: "Member",
          },
        },
      },
      select: {
        uuid: true,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return { message: "Email atau nama pengguna sudah digunakan." };
    }

    throw error;
  }

  await createSession(user.uuid);
  redirect("/");
}

export async function loginAction(
  _previousState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const validation = validateLoginInput(formData);
  if (!validation.ok) {
    return { fieldErrors: validation.fieldErrors };
  }

  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { email: validation.value.identifier },
        { username: validation.value.identifier },
      ],
    },
    select: {
      uuid: true,
      password: true,
    },
  });

  if (
    !user ||
    !(await verifyPassword(validation.value.password, user.password))
  ) {
    return { message: INVALID_CREDENTIALS_MESSAGE };
  }

  await createSession(user.uuid);
  redirect("/");
}

export async function requestPasswordResetAction(
  _previousState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const validation = validateResetRequestInput(formData);
  if (!validation.ok) {
    return { fieldErrors: validation.fieldErrors };
  }

  let sendPasswordResetEmail: ReturnType<typeof createPasswordResetMailer>;
  try {
    sendPasswordResetEmail = createPasswordResetMailer();
  } catch (error) {
    if (error instanceof AuthEmailConfigurationError) {
      return { message: error.message };
    }
    throw error;
  }

  const user = await prisma.user.findUnique({
    where: { email: validation.value.email },
    select: {
      uuid: true,
      email: true,
    },
  });

  if (!user) {
    return { message: RESET_REQUEST_SUCCESS_MESSAGE };
  }

  const token = createOpaqueToken();
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + RESET_TOKEN_LIFETIME_MS);

  await prisma.passwordResetToken.upsert({
    where: { userUuid: user.uuid },
    create: {
      userUuid: user.uuid,
      tokenHash,
      expiresAt,
    },
    update: {
      tokenHash,
      expiresAt,
      usedAt: null,
    },
  });

  return deliverPasswordResetEmail({
    send: () => sendPasswordResetEmail(user.email, token),
    invalidate: async () => {
      await prisma.passwordResetToken.deleteMany({
        where: {
          userUuid: user.uuid,
          tokenHash,
        },
      });
    },
  });
}

export async function resetPasswordAction(
  _previousState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const validation = validateResetPasswordInput(formData, validatePassword);
  if (!validation.ok) {
    return { fieldErrors: validation.fieldErrors };
  }

  const tokenHash = hashToken(validation.value.token);
  const resetToken = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    select: {
      id: true,
      userUuid: true,
    },
  });

  if (!resetToken) {
    return { message: INVALID_RESET_TOKEN_MESSAGE };
  }

  const now = new Date();
  const passwordHash = await hashPassword(validation.value.password);
  const updated = await prisma.$transaction(async (transaction) => {
    const claimedToken = await transaction.passwordResetToken.updateMany({
      where: {
        id: resetToken.id,
        userUuid: resetToken.userUuid,
        tokenHash,
        usedAt: null,
        expiresAt: { gt: now },
      },
      data: { usedAt: now },
    });

    if (claimedToken.count !== 1) {
      return false;
    }

    await transaction.user.update({
      where: { uuid: resetToken.userUuid },
      data: { password: passwordHash },
    });
    await transaction.authSession.deleteMany({
      where: { userUuid: resetToken.userUuid },
    });

    return true;
  });

  if (!updated) {
    return { message: INVALID_RESET_TOKEN_MESSAGE };
  }

  redirect("/auth/login?reset=success");
}

export async function logoutAction(): Promise<never> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (token) {
    await prisma.authSession.deleteMany({
      where: { tokenHash: hashToken(token) },
    });
  }

  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
    maxAge: 0,
  });

  redirect("/auth/login");
}
