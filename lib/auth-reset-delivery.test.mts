import assert from "node:assert/strict";
import { test } from "node:test";

const loadResetDelivery = () =>
  import(new URL("./auth-reset-delivery.ts", import.meta.url).href);

test("reset email delivery failures keep the account-neutral response", async () => {
  const { deliverPasswordResetEmail, RESET_REQUEST_SUCCESS_MESSAGE } =
    await loadResetDelivery();
  const deliveryError = new Error("SMTP delivery failed");
  let invalidated = false;
  let reportedError: unknown;

  const result = await deliverPasswordResetEmail({
    send: async () => {
      throw deliveryError;
    },
    invalidate: async () => {
      invalidated = true;
    },
    reportDeliveryError: (error: unknown) => {
      reportedError = error;
    },
  });

  assert.deepEqual(result, { message: RESET_REQUEST_SUCCESS_MESSAGE });
  assert.equal(invalidated, true);
  assert.equal(reportedError, deliveryError);
});

test("successful reset email delivery keeps its token and response", async () => {
  const { deliverPasswordResetEmail, RESET_REQUEST_SUCCESS_MESSAGE } =
    await loadResetDelivery();
  let invalidated = false;

  const result = await deliverPasswordResetEmail({
    send: async () => {},
    invalidate: async () => {
      invalidated = true;
    },
    reportDeliveryError: () => {
      assert.fail("successful delivery must not report an error");
    },
  });

  assert.deepEqual(result, { message: RESET_REQUEST_SUCCESS_MESSAGE });
  assert.equal(invalidated, false);
});
