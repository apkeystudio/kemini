import assert from "node:assert/strict";
import { test } from "node:test";

const loadSessionUtils = () =>
  import(new URL("./auth-session-utils.ts", import.meta.url).href);

test("a session is active only when its expiry is after now", async () => {
  const { isSessionActive } = await loadSessionUtils();
  const now = new Date("2026-01-01T00:00:00.000Z");

  assert.equal(isSessionActive(new Date("2026-01-01T00:00:01.000Z"), now), true);
  assert.equal(isSessionActive(new Date("2026-01-01T00:00:00.000Z"), now), false);
  assert.equal(isSessionActive(new Date("2025-12-31T23:59:59.000Z"), now), false);
  assert.equal(isSessionActive(null, now), false);
});

test("an unauthenticated request redirects to login", async () => {
  const { ensureAuthenticated } = await loadSessionUtils();
  let redirected = false;

  const allowed = await ensureAuthenticated(
    async () => false,
    () => {
      redirected = true;
    }
  );

  assert.equal(allowed, false);
  assert.equal(redirected, true);
});

test("an authenticated request continues without redirecting", async () => {
  const { ensureAuthenticated } = await loadSessionUtils();
  let redirected = false;

  const allowed = await ensureAuthenticated(
    async () => true,
    () => {
      redirected = true;
    }
  );

  assert.equal(allowed, true);
  assert.equal(redirected, false);
});

test("session lookup failures propagate instead of redirecting", async () => {
  const { ensureAuthenticated } = await loadSessionUtils();
  const databaseError = new Error("session lookup failed");
  let redirected = false;

  await assert.rejects(
    ensureAuthenticated(
      async () => {
        throw databaseError;
      },
      () => {
        redirected = true;
      }
    ),
    databaseError
  );

  assert.equal(redirected, false);
});
