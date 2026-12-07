import assert from "node:assert/strict";
import { test } from "node:test";

const loadAuthCrypto = () =>
  import(new URL("./auth-crypto.ts", import.meta.url).href);

test("password hashes use unique salts and verify only the original password", async () => {
  const { hashPassword, verifyPassword } = await loadAuthCrypto();
  const password = "correct horse battery";
  const firstHash = await hashPassword(password);
  const secondHash = await hashPassword(password);

  assert.notEqual(firstHash, secondHash);
  assert.equal(await verifyPassword(password, firstHash), true);
  assert.equal(await verifyPassword("different password", firstHash), false);
});

test("password verification rejects malformed stored hashes", async () => {
  const { verifyPassword } = await loadAuthCrypto();

  assert.equal(await verifyPassword("password", "not-a-hash"), false);
});

test("opaque tokens are random URL-safe strings with stable SHA-256 digests", async () => {
  const { createOpaqueToken, hashToken } = await loadAuthCrypto();
  const firstToken = createOpaqueToken();
  const secondToken = createOpaqueToken();

  assert.notEqual(firstToken, secondToken);
  assert.match(firstToken, /^[A-Za-z0-9_-]{43}$/);
  assert.match(hashToken(firstToken), /^[a-f0-9]{64}$/);
  assert.equal(hashToken(firstToken), hashToken(firstToken));
});

test("password validation enforces the supported length range", async () => {
  const { validatePassword } = await loadAuthCrypto();

  assert.notEqual(validatePassword("short"), null);
  assert.equal(validatePassword("valid-password"), null);
  assert.notEqual(validatePassword("a".repeat(129)), null);
});
