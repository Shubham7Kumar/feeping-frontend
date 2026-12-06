
"use client";

import { useRef, useState } from "react";
import { createPayment } from "../payments.api";

// Convert decimal money strings into paise using BigInt.
// Example: "125.50" -> 12550n
function toPaise(value) {
  const [whole, fraction = ""] = String(value).split(".");
  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, "0"));
}

export default function PaymentForm({
  invoiceId,
  outstandingAmount,
  onCancel,
  onSuccess,
}) {
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Retain the key for retries of the exact same payload.
  const idempotencyRef = useRef({
    fingerprint: null,
    key: null,
  });

  const outstanding = String(outstandingAmount || "0");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const normalizedAmount = amount.trim();

    if (!/^\d{1,10}(\.\d{1,2})?$/.test(normalizedAmount)) {
      setError("Enter a valid amount with up to 2 decimal places.");
      return;
    }

    if (!/[1-9]/.test(normalizedAmount)) {
      setError("Payment amount must be greater than zero.");
      return;
    }

    if (!/^\d{1,10}(\.\d{1,2})?$/.test(outstanding)) {
      setError("Unable to validate the outstanding balance. Refresh the invoice.");
      return;
    }

    if (toPaise(normalizedAmount) > toPaise(outstanding)) {
      setError("Payment cannot exceed the outstanding balance.");
      return;
    }

    const paymentData = {
      invoiceId,
      amount: normalizedAmount,
      paymentMethod,
    };

    const fingerprint = JSON.stringify(paymentData);

    // A changed payload needs a new idempotency key.
    // An unchanged retry reuses its previous key.
    if (idempotencyRef.current.fingerprint !== fingerprint) {
      idempotencyRef.current = {
        fingerprint,
        key: crypto.randomUUID(),
      };
    }

    setSubmitting(true);

    try {
      const result = await createPayment(
        paymentData,
        idempotencyRef.current.key,
      );

      // Clear the key only after confirmed success.
      idempotencyRef.current = {
        fingerprint: null,
        key: null,
      };

      onSuccess(result);
    } catch (err) {
      // Keep the key so retrying the same payload is idempotent.
      setError(err.message || "Unable to record payment.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="payment-amount"
          className="mb-1.5 block text-sm font-medium"
        >
          Payment amount (₹)
        </label>

        <input
          id="payment-amount"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder="e.g. 1500.00"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          disabled={submitting}
          required
          className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-60"
        />

        <p className="mt-1.5 text-xs text-muted-foreground">
          Outstanding balance: ₹{outstanding}
        </p>
      </div>

      <div>
        <label
          htmlFor="payment-method"
          className="mb-1.5 block text-sm font-medium"
        >
          Payment method
        </label>

        <select
          id="payment-method"
          value={paymentMethod}
          onChange={(event) => setPaymentMethod(event.target.value)}
          disabled={submitting}
          className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-60"
        >
          <option value="cash">Cash</option>
          <option value="upi">UPI</option>
          <option value="bank_transfer">Bank Transfer</option>
        </select>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-lg border px-4 py-2.5 text-sm font-medium hover:bg-muted disabled:opacity-60"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Recording..." : "Record payment"}
        </button>
      </div>
    </form>
  );
}
