export const SESSION_COOKIE_NAME = "kemini_session";

export function isSessionActive(expiresAt: Date | null, now: Date): boolean {
  return expiresAt !== null && expiresAt.getTime() > now.getTime();
}

export async function ensureAuthenticated(
  checkSession: () => Promise<boolean>,
  redirectToLogin: () => void
): Promise<boolean> {
  if (await checkSession()) {
    return true;
  }

  redirectToLogin();
  return false;
}
