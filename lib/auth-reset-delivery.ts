export const RESET_REQUEST_SUCCESS_MESSAGE =
  "Jika email terdaftar, tautan untuk mengatur ulang kata sandi akan dikirim.";

type ResetEmailDeliveryOptions = {
  send: () => Promise<void>;
  invalidate: () => Promise<void>;
  reportDeliveryError?: (error: unknown) => void;
};

function reportResetEmailDeliveryError(error: unknown): void {
  const code =
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
      ? error.code
      : "UNKNOWN";

  console.error("Password reset email delivery failed.", { code });
}

export async function deliverPasswordResetEmail({
  send,
  invalidate,
  reportDeliveryError = reportResetEmailDeliveryError,
}: ResetEmailDeliveryOptions): Promise<{ message: string }> {
  try {
    await send();
  } catch (error) {
    reportDeliveryError(error);
    await invalidate();
  }

  return { message: RESET_REQUEST_SUCCESS_MESSAGE };
}
