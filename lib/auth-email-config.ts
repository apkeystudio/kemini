export class AuthEmailConfigurationError extends Error {
  constructor() {
    super(
      "Fitur pemulihan kata sandi belum dikonfigurasi. Hubungi administrator."
    );
    this.name = "AuthEmailConfigurationError";
  }
}

export type AuthEmailSettings = {
  appUrl: string;
  from: string;
  host: string;
  password: string;
  port: number;
  secure: boolean;
  user: string;
};

export function getAuthEmailSettings(
  environment: NodeJS.ProcessEnv
): AuthEmailSettings {
  const appUrlValue = environment.APP_URL?.trim();
  const host = environment.SMTP_HOST?.trim();
  const port = Number(environment.SMTP_PORT);
  const user = environment.SMTP_USER?.trim();
  const password = environment.SMTP_PASSWORD;
  const from = environment.SMTP_FROM?.trim();

  if (
    !appUrlValue ||
    !host ||
    /\s/.test(host) ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65_535 ||
    !user ||
    !password ||
    !from
  ) {
    throw new AuthEmailConfigurationError();
  }

  let appUrl: URL;
  try {
    appUrl = new URL(appUrlValue);
  } catch {
    throw new AuthEmailConfigurationError();
  }

  if (
    (appUrl.protocol !== "http:" && appUrl.protocol !== "https:") ||
    appUrl.username ||
    appUrl.password ||
    appUrl.search ||
    appUrl.hash ||
    (environment.NODE_ENV === "production" && appUrl.protocol !== "https:")
  ) {
    throw new AuthEmailConfigurationError();
  }

  return {
    appUrl: appUrl.origin,
    from,
    host,
    password,
    port,
    secure: port === 465,
    user,
  };
}

export function createResetPasswordUrl(appUrl: string, token: string): URL {
  const resetUrl = new URL("/auth/reset-password", appUrl);
  resetUrl.searchParams.set("token", token);
  return resetUrl;
}
