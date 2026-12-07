import assert from "node:assert/strict";
import { test } from "node:test";

const loadEmailConfig = () =>
  import(new URL("./auth-email-config.ts", import.meta.url).href);

test("SMTP settings require every secret and a valid application URL", async () => {
  const { getAuthEmailSettings, AuthEmailConfigurationError } =
    await loadEmailConfig();

  assert.throws(
    () => getAuthEmailSettings({}),
    AuthEmailConfigurationError
  );
  assert.throws(
    () =>
      getAuthEmailSettings({
        APP_URL: "javascript:alert(1)",
        SMTP_HOST: "smtp.example.com",
        SMTP_PORT: "587",
        SMTP_USER: "mailer",
        SMTP_PASSWORD: "password",
        SMTP_FROM: "Kemini <no-reply@example.com>",
      }),
    AuthEmailConfigurationError
  );
});

test("SMTP settings normalize the application origin and secure port", async () => {
  const { getAuthEmailSettings } = await loadEmailConfig();

  assert.deepEqual(
    getAuthEmailSettings({
      APP_URL: "https://kemini.example.com/",
      SMTP_HOST: "smtp.example.com",
      SMTP_PORT: "465",
      SMTP_USER: "mailer",
      SMTP_PASSWORD: "password",
      SMTP_FROM: "Kemini <no-reply@example.com>",
      NODE_ENV: "production",
    }),
    {
      appUrl: "https://kemini.example.com",
      from: "Kemini <no-reply@example.com>",
      host: "smtp.example.com",
      password: "password",
      port: 465,
      secure: true,
      user: "mailer",
    }
  );
});

test("reset links stay on the configured origin", async () => {
  const { createResetPasswordUrl } = await loadEmailConfig();
  const resetUrl = createResetPasswordUrl(
    "https://kemini.example.com",
    "a".repeat(43)
  );

  assert.equal(resetUrl.origin, "https://kemini.example.com");
  assert.equal(resetUrl.pathname, "/auth/reset-password");
  assert.equal(resetUrl.searchParams.get("token"), "a".repeat(43));
});
