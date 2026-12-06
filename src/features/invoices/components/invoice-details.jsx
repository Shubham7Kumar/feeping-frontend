"use client";

/*
 * INVOICE DETAILS
 * ------------------------------------------------------------------
 * Purpose:
 * Displays complete invoice information for an authenticated user.
 *
 * Responsibilities:
 * 1. Fetch and display invoice details.
 * 2. Display student and financial information.
 * 3. Edit an existing invoice.
 * 4. Cancel an active invoice.
 * 5. Record payments against outstanding invoices.
 * 6. Display payment history and adjustments.
 *
 * Architecture:
 * - Next.js Client Component
 * - Express backend through feature-specific API modules
 * - HTTP-only cookie authentication
 * - Backend derives organizationId from authenticated user
 *
 * MONEY HANDLING:
 * - API amounts are decimal strings.
 * - BigInt is used for monetary comparisons.
 * - Never use JavaScript floating-point arithmetic for money.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  CalendarDays,
  CreditCard,
  FileText,
  Pencil,
  RefreshCw,
  UserRound,
  XCircle,
} from "lucide-react";

import InvoiceForm from "./invoice-form";
import PaymentForm from "@/features/payments/components/payment-form";

import { getInvoiceById, cancelInvoice } from "../invoices.api";

import { useAuth } from "@/features/auth/context/auth-context";

/* ------------------------------------------------------------------
   MONEY HELPERS
   ------------------------------------------------------------------ */

/**
 * Convert a decimal money string into paise.
 *
 * Examples:
 * "100"     -> 10000n
 * "100.5"   -> 10050n
 * "100.00"  -> 10000n
 *
 * BigInt avoids floating-point precision errors.
 */
function toPaise(value) {
  const normalized = String(value ?? "0").trim();

  if (!/^\d{1,10}(\.\d{1,2})?$/.test(normalized)) {
    throw new Error("Invalid monetary value.");
  }

  const [whole, fraction = ""] = normalized.split(".");

  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, "0"));
}

/**
 * Format monetary values for display.
 *
 * Note:
 * Number is used only for display formatting here.
 * Financial calculations use BigInt separately.
 */
function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

/**
 * Check whether an invoice still has an outstanding balance.
 */
function hasOutstandingBalance(value) {
  try {
    return toPaise(value) > 0n;
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------------
   DATE HELPERS
   ------------------------------------------------------------------ */

/**
 * Format PostgreSQL DATE values.
 *
 * PostgreSQL DATE example: 2026-11-19
 *
 * Parsing date-only values using UTC prevents accidental
 * timezone shifts in the browser.
 */
function formatDate(value) {
  if (!value) return "—";

  const datePart = String(value).slice(0, 10);
  const [year, month, day] = datePart.split("-").map(Number);

  if (!year || !month || !day) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

/**
 * Format timestamp values such as payment.received_at.
 */
function formatDateTime(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/* ------------------------------------------------------------------
   INVOICE STATUS
   ------------------------------------------------------------------ */

/**
 * Determine invoice payment status.
 *
 * cancelled:
 *   Invoice has been cancelled.
 *
 * unpaid:
 *   No effective payment has been received.
 *
 * partially paid:
 *   Effective paid amount is less than invoice amount.
 *
 * paid:
 *   Effective paid amount covers the invoice amount.
 *
 * Backend remains the final authority for financial calculations.
 */
function getPaymentStatus(invoice) {
  if (invoice.lifecycle_status === "cancelled") {
    return "Cancelled";
  }

  try {
    const paid = toPaise(invoice.paid_amount || "0");
    const due = toPaise(invoice.amount_due || "0");

    if (paid <= 0n) return "Unpaid";
    if (paid < due) return "Partially Paid";

    return "Paid";
  } catch {
    return "Unpaid";
  }
}

/* ------------------------------------------------------------------
   REUSABLE UI COMPONENTS
   ------------------------------------------------------------------ */

/**
 * Displays invoice payment status.
 */
function StatusBadge({ status }) {
  const styles = {
    Paid: "bg-green-50 text-green-700",
    Unpaid: "bg-red-50 text-red-700",
    "Partially Paid": "bg-amber-50 text-amber-700",
    Cancelled: "bg-gray-100 text-gray-600",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status}
    </span>
  );
}

/**
 * Displays one financial summary card.
 */
function SummaryCard({ title, value, description }) {
  return (
    <article className="rounded-xl border bg-card p-4 sm:p-5">
      <p className="text-sm text-muted-foreground">{title}</p>

      <p className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">
        {value}
      </p>

      {description && (
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      )}
    </article>
  );
}

/**
 * Displays adjustments associated with a payment.
 */
function AdjustmentList({ adjustments = [] }) {
  if (!adjustments.length) {
    return (
      <p className="mt-2 text-xs text-muted-foreground">
        No adjustments recorded.
      </p>
    );
  }

  return (
    <div className="mt-3 space-y-2 rounded-lg bg-muted/40 p-3">
      <p className="text-xs font-semibold text-muted-foreground">Adjustments</p>

      {adjustments.map((adjustment) => (
        <div
          key={adjustment.id}
          className="flex flex-col gap-1 border-b pb-2 last:border-0 last:pb-0"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium capitalize">
              {adjustment.adjustment_type}
            </span>

            <span className="text-xs font-semibold">
              {formatCurrency(adjustment.amount_delta)}
            </span>
          </div>

          <p className="text-xs text-muted-foreground">{adjustment.reason}</p>

          <p className="text-[11px] text-muted-foreground">
            {formatDateTime(adjustment.created_at)}
          </p>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------
   MAIN INVOICE DETAILS COMPONENT
   ------------------------------------------------------------------ */

export default function InvoiceDetails({ invoiceId }) {
  /* -------------------- COMPONENT STATE -------------------- */

  const [invoice, setInvoice] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [cancelling, setCancelling] = useState(false);

  const [error, setError] = useState("");

  // Controls Edit Invoice modal.
  const [editing, setEditing] = useState(false);

  // Controls Record Payment modal.
  const [recordingPayment, setRecordingPayment] = useState(false);

  // Displays payment success feedback.
  const [paymentNotice, setPaymentNotice] = useState("");

  const { status: authStatus } = useAuth();
  const refreshControllerRef = useRef(null);

  /* -------------------- FETCH INVOICE -------------------- */

  /**
   * Fetch the latest invoice details.
   *
   * AbortController prevents an outdated request from updating
   * component state after the component is unmounted.
   */

  const fetchInvoice = useCallback(
    async ({ isRefresh = false } = {}) => {
      if (authStatus !== "authenticated") return;

      // Cancel any previous invoice request.
      refreshControllerRef.current?.abort();

      const controller = new AbortController();
      refreshControllerRef.current = controller;

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
        setRefreshing(false);
      }

      setError("");

      try {
        const result = await getInvoiceById(invoiceId, {
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setInvoice(result.invoice);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message || "Unable to load invoice details.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setRefreshing(false);
          refreshControllerRef.current = null;
        }
      }
    },
    [invoiceId, authStatus],
  );

  /* -------------------- INITIAL LOAD -------------------- */

  useEffect(() => {
    if (authStatus !== "authenticated") return;

    let active = true;

    // Start after the effect completes to avoid synchronous state updates.
    Promise.resolve().then(() => {
      if (active) {
        fetchInvoice();
      }
    });

    return () => {
      active = false;
      refreshControllerRef.current?.abort();
    };
  }, [fetchInvoice, authStatus]);

  /* -------------------- REFRESH INVOICE -------------------- */

  /**
   * Reload invoice details from the backend.
   *
   * Used after:
   * - Recording a payment
   * - Manual refresh
   * - Recovering from a loading error
   */

  function refresh() {
    fetchInvoice({ isRefresh: true });
  }

  useEffect(() => {
    if (authStatus !== "authenticated") return;

    let active = true;

    Promise.resolve().then(() => {
      if (active) {
        fetchInvoice();
      }
    });

    return () => {
      active = false;
      refreshControllerRef.current?.abort();
    };
  }, [fetchInvoice, authStatus]);

  /* -------------------- CANCEL INVOICE -------------------- */

  async function handleCancel() {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this invoice? This action cannot be undone.",
    );

    if (!confirmed) return;

    setCancelling(true);
    setError("");

    try {
      // POST /invoices/:id/cancel
      // Returns the updated invoice in response.data.
      const updatedInvoice = await cancelInvoice(invoiceId);

      setInvoice((current) => ({
        ...current,
        ...updatedInvoice,
      }));
    } catch (err) {
      setError(err.message || "Unable to cancel invoice.");
    } finally {
      setCancelling(false);
    }
  }

  /* -------------------- UPDATE INVOICE -------------------- */

  /**
   * Called after successful invoice editing.
   *
   * PATCH /invoices/:id returns the updated invoice.
   */
  function handleUpdated(updatedInvoice) {
    setInvoice((current) => ({
      ...current,
      ...updatedInvoice,
    }));

    setEditing(false);
  }

  /* -------------------- RECORD PAYMENT -------------------- */

  /**
   * Called after the payment API confirms success.
   *
   * The payment form returns:
   * {
   *   payment,
   *   alreadyProcessed,
   *   receiptNotificationQueued
   * }
   *
   * We refresh invoice details instead of manually calculating
   * paid/outstanding balances on the frontend.
   */
  function handlePaymentSuccess(result) {
    setRecordingPayment(false);

    setPaymentNotice(
      result.alreadyProcessed
        ? "This payment was already recorded."
        : result.receiptNotificationQueued
          ? "Payment recorded. WhatsApp receipt queued."
          : "Payment recorded successfully.",
    );

    // Backend is the source of truth for financial totals.
    refresh();
  }

  /* -------------------- LOADING STATE -------------------- */

  if (loading) {
    return (
      <div className="rounded-xl border bg-card p-8 text-center text-sm text-muted-foreground">
        Loading invoice details...
      </div>
    );
  }

  /* -------------------- ERROR STATE -------------------- */

  if (error && !invoice) {
    return (
      <section className="space-y-4">
        <Link
          href="/dashboard/invoices"
          className="inline-flex items-center gap-2 text-sm font-medium text-primary"
        >
          <ArrowLeft size={16} />
          Back to invoices
        </Link>

        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-5"
        >
          <p className="text-sm">{error}</p>

          <button
            type="button"
            onClick={refresh}
            className="mt-3 text-sm font-semibold text-primary"
          >
            Try again
          </button>
        </div>
      </section>
    );
  }

  if (!invoice) return null;

  /* -------------------- DERIVED DATA -------------------- */

  const status = getPaymentStatus(invoice);

  const payments = invoice.payments || [];

  const canRecordPayment =
    invoice.lifecycle_status === "active" &&
    hasOutstandingBalance(invoice.outstanding_amount);

  /* ----------------------------------------------------------------
     UI
     ---------------------------------------------------------------- */

  return (
    <section className="space-y-6">
      {/* ============================================================
          HEADER AND INVOICE ACTIONS
          ============================================================ */}

      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Link
            href="/dashboard/invoices"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft size={16} />
            Back to invoices
          </Link>

          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Invoice Details
            </h1>

            <p className="mt-1 text-sm text-muted-foreground">
              View invoice information and payment history.
            </p>
          </div>
        </div>

        {/* All invoice actions stay in one flex container. */}

        <div className="flex flex-wrap items-center gap-2">
          {/* Record Payment */}
          {canRecordPayment && (
            <button
              type="button"
              onClick={() => {
                setPaymentNotice("");
                setRecordingPayment(true);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              <CreditCard size={16} />
              Record Payment
            </button>
          )}

          {/* Edit Invoice */}
          {invoice.lifecycle_status === "active" && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium hover:bg-muted"
            >
              <Pencil size={16} />
              Edit invoice
            </button>
          )}

          {/* Refresh */}
          <button
            type="button"
            onClick={refresh}
            disabled={refreshing}
            aria-label="Refresh invoice"
            className="inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium hover:bg-muted disabled:opacity-60"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>

          {/* Cancel Invoice */}
          {invoice.lifecycle_status === "active" && (
            <button
              type="button"
              onClick={handleCancel}
              disabled={cancelling}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-destructive/30 px-3 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/5 disabled:opacity-60"
            >
              <XCircle size={16} />

              {cancelling ? "Cancelling..." : "Cancel invoice"}
            </button>
          )}
        </div>
      </header>

      {/* ============================================================
          EDIT INVOICE MODAL
          ============================================================ */}

      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setEditing(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-invoice-title"
            className="my-auto w-full max-w-lg rounded-xl border bg-background p-5 shadow-xl sm:p-6"
          >
            <div className="mb-5">
              <h2 id="edit-invoice-title" className="text-lg font-semibold">
                Edit Invoice
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Update invoice description, amount or due date.
              </p>
            </div>

            <InvoiceForm
              mode="edit"
              invoice={invoice}
              hasPaymentHistory={payments.length > 0}
              onCancel={() => setEditing(false)}
              onUpdated={handleUpdated}
            />
          </section>
        </div>
      )}

      {/* ============================================================
          RECORD PAYMENT MODAL

          IMPORTANT:
          This modal must remain outside Payment History.
          Otherwise, it won't render for invoices with zero payments.
          ============================================================ */}

      {recordingPayment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setRecordingPayment(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="record-payment-title"
            className="my-auto w-full max-w-lg rounded-xl border bg-background p-5 shadow-xl sm:p-6"
          >
            <div className="mb-5">
              <h2 id="record-payment-title" className="text-lg font-semibold">
                Record Payment
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Record a payment received for {invoice.student_name}.
              </p>
            </div>

            <PaymentForm
              invoiceId={invoice.id}
              outstandingAmount={invoice.outstanding_amount}
              onCancel={() => setRecordingPayment(false)}
              onSuccess={handlePaymentSuccess}
            />
          </section>
        </div>
      )}

      {/* ============================================================
          ERROR MESSAGE
          ============================================================ */}

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm"
        >
          {error}
        </div>
      )}

      {/* ============================================================
          PAYMENT SUCCESS NOTICE
          ============================================================ */}

      {paymentNotice && (
        <div
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800"
        >
          {paymentNotice}
        </div>
      )}

      {/* ============================================================
          INVOICE IDENTITY
          ============================================================ */}

      <section className="rounded-xl border bg-card p-4 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <FileText size={19} className="text-primary" />

              <h2 className="font-semibold">{invoice.description}</h2>
            </div>

            <p className="mt-2 break-all text-xs text-muted-foreground">
              Invoice ID: {invoice.id}
            </p>
          </div>

          <StatusBadge status={status} />
        </div>

        <div className="mt-6 grid gap-4 border-t pt-5 sm:grid-cols-2">
          {/* Student information */}

          <div className="flex items-start gap-3">
            <UserRound size={18} className="mt-0.5 text-muted-foreground" />

            <div>
              <p className="text-xs text-muted-foreground">Student</p>

              <p className="mt-1 font-semibold">{invoice.student_name}</p>

              <p className="mt-1 text-xs text-muted-foreground">
                Admission No: {invoice.admission_number}
              </p>
            </div>
          </div>

          {/* Due date */}

          <div className="flex items-start gap-3">
            <CalendarDays size={18} className="mt-0.5 text-muted-foreground" />

            <div>
              <p className="text-xs text-muted-foreground">Due date</p>

              <p className="mt-1 font-semibold">
                {formatDate(invoice.due_date)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          FINANCIAL SUMMARY
          ============================================================ */}

      <section
        aria-label="Invoice financial summary"
        className="grid grid-cols-1 gap-3 sm:grid-cols-3"
      >
        <SummaryCard
          title="Total amount"
          value={formatCurrency(invoice.amount_due)}
          description="Original invoice amount"
        />

        <SummaryCard
          title="Total paid"
          value={formatCurrency(invoice.paid_amount)}
          description="After payment adjustments"
        />

        <SummaryCard
          title="Outstanding"
          value={formatCurrency(invoice.outstanding_amount)}
          description="Remaining balance"
        />
      </section>

      {/* ============================================================
          PAYMENT HISTORY
          ============================================================ */}

      <section className="overflow-hidden rounded-xl border bg-card">
        <div className="border-b p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <CreditCard size={19} className="text-primary" />

            <h2 className="font-semibold">Payment History</h2>
          </div>

          <p className="mt-1 text-sm text-muted-foreground">
            {payments.length} payment
            {payments.length === 1 ? "" : "s"} recorded
          </p>
        </div>

        {/* Empty state */}

        {payments.length === 0 ? (
          <div className="p-8 text-center">
            <CreditCard size={28} className="mx-auto text-muted-foreground" />

            <h3 className="mt-3 font-semibold">No payments yet</h3>

            <p className="mt-1 text-sm text-muted-foreground">
              Payments recorded against this invoice will appear here.
            </p>
          </div>
        ) : (
          /* Existing payment records */

          <div className="divide-y">
            {payments.map((payment) => (
              <article key={payment.id} className="p-4 sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  {/* Receipt details */}

                  <div>
                    <p className="font-semibold">{payment.receipt_number}</p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatDateTime(payment.received_at)}
                    </p>

                    <p className="mt-2 text-xs capitalize text-muted-foreground">
                      Method:{" "}
                      {String(payment.payment_method).replaceAll("_", " ")}
                    </p>
                  </div>

                  {/* Payment amounts */}

                  <div className="sm:text-right">
                    <p className="text-sm text-muted-foreground">
                      Original amount
                    </p>

                    <p className="font-semibold">
                      {formatCurrency(payment.amount)}
                    </p>

                    <p className="mt-2 text-xs text-muted-foreground">
                      Effective amount
                    </p>

                    <p className="font-semibold text-primary">
                      {formatCurrency(payment.effective_amount)}
                    </p>
                  </div>
                </div>

                {/* Payment adjustments */}

                <AdjustmentList adjustments={payment.adjustments} />
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
