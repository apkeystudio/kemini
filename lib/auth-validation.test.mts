import assert from "node:assert/strict";
import { test } from "node:test";

const loadAuthValidation = () =>
  import(new URL("./auth-validation.ts", import.meta.url).href);
const loadAuthCrypto = () =>
  import(new URL("./auth-crypto.ts", import.meta.url).href);

test("registration validation trims names and normalizes username and email", async () => {
  const { validateRegistrationInput } = await loadAuthValidation();
  const { validatePassword } = await loadAuthCrypto();
  const formData = new FormData();
  formData.set("fullName", " Ada Lovelace ");
  formData.set("username", "Ada_1");
  formData.set("email", " ADA@EXAMPLE.COM ");
  formData.set("password", "valid-password");

  assert.deepEqual(validateRegistrationInput(formData, validatePassword), {
    ok: true,
    value: {
      fullName: "Ada Lovelace",
      username: "ada_1",
      email: "ada@example.com",
      password: "valid-password",
    },
  });
});

test("registration validation returns field errors for invalid input", async () => {
  const { validateRegistrationInput } = await loadAuthValidation();
  const { validatePassword } = await loadAuthCrypto();

  const result = validateRegistrationInput(new FormData(), validatePassword);

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.ok(result.fieldErrors.fullName);
    assert.ok(result.fieldErrors.username);
    assert.ok(result.fieldErrors.email);
    assert.ok(result.fieldErrors.password);
  }
});

test("login validation normalizes the identifier but preserves password whitespace", async () => {
  const { validateLoginInput } = await loadAuthValidation();
  const formData = new FormData();
  formData.set("identifier", " ADA@EXAMPLE.COM ");
  formData.set("password", "  valid-password  ");

  assert.deepEqual(validateLoginInput(formData), {
    ok: true,
    value: {
      identifier: "ada@example.com",
      password: "  valid-password  ",
    },
  });
});

test("password recovery validation rejects invalid emails", async () => {
  const { validateResetRequestInput } = await loadAuthValidation();
  const formData = new FormData();
  formData.set("email", "not-an-email");

  const result = validateResetRequestInput(formData);

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.ok(result.fieldErrors.email);
  }
});

test("reset validation rejects malformed tokens and mismatched passwords", async () => {
  const { validateResetPasswordInput } = await loadAuthValidation();
  const { validatePassword } = await loadAuthCrypto();
  const formData = new FormData();
  formData.set("token", "malformed");
  formData.set("password", "valid-password");
  formData.set("confirmPassword", "different-password");

  const result = validateResetPasswordInput(formData, validatePassword);

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.ok(result.fieldErrors.token);
    assert.ok(result.fieldErrors.confirmPassword);
  }
});
