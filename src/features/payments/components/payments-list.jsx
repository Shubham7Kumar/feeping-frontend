"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/features/auth/context/auth-context";
import Link from "next/link";
import { RefreshCw, ReceiptText, Search, X } from "lucide-react";

import { getPayments } from "../payments.api";

// Format decimal-string rupee amounts without floating-point arithmetic.
function formatCurrency(value) {
  if (value === null || value === undefined || value === "") {
    return "₹0.00";
  }

  const match = String(value)
    .trim()
    .match(/^(-?)(\d+)(?:\.(\d{1,2}))?$/);

  if (!match) return `₹${value}`;

  const [, sign, whole, fraction = ""] = match;

  const formattedWhole = BigInt(whole).toLocaleString("en-IN");
  const formattedFraction = fraction.padEnd(2, "0");

  return `${sign === "-" ? "- " : ""}₹${formattedWhole}.${formattedFraction}`;
}

// received_at is a timestamp; display it in the organization's timezone.
function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

function formatPaymentMethod(value) {
  const methods = {
    cash: "Cash",
    upi: "UPI",
    bank_transfer: "Bank Transfer",
  };

  if (!value) return "—";

  return (
    methods[value.toLowerCase()] ||
    value.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase())
  );
}

function PaymentMethodBadge({ method }) {
  const styles = {
    cash: "bg-emerald-50 text-emerald-700",
    upi: "bg-indigo-50 text-indigo-700",
    bank_transfer: "bg-amber-50 text-amber-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        styles[method] || "bg-gray-100 text-gray-600"
      }`}
    >
      {formatPaymentMethod(method)}
    </span>
  );
}

function ReceiptLink({ paymentId }) {
  return (
    <Link
      href={`/dashboard/payments/${encodeURIComponent(paymentId)}/receipt`}
      onClick={(event) => event.stopPropagation()}
      aria-label="View payment receipt"
      className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <ReceiptText size={15} />
      Receipt
    </Link>
  );
}

export default function PaymentsList() {
  const [payments, setPayments] = useState([]);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  // searchInput updates immediately; search is debounced before API calls.
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [paymentMethod, setPaymentMethod] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const { status: authStatus } = useAuth();
  const requestControllerRef = useRef(null);
  // Debounce search to avoid an API request on every keystroke.
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setSearch(searchInput.trim());
    }, 350);

    return () => clearTimeout(timeoutId);
  }, [searchInput]);

  const fetchPayments = useCallback(
    async ({ isRefresh = false } = {}) => {
      if (authStatus !== "authenticated") return;

      // Cancel the previous request before starting another.
      requestControllerRef.current?.abort();

      const controller = new AbortController();
      requestControllerRef.current = controller;

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
        setRefreshing(false);
      }

      setError("");

      try {
        const result = await getPayments({
          page,
          limit: 20,
          search: search || undefined,
          paymentMethod: paymentMethod || undefined,
          from: from || undefined,
          to: to || undefined,
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setPayments(result.payments || []);
          setPagination(result.pagination);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setPayments([]);
          setError(err.message || "Unable to load payment history.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setRefreshing(false);
          requestControllerRef.current = null;
        }
      }
    },
    [authStatus, page, search, paymentMethod, from, to],
  );

   const invalidDateRange = Boolean(from && to && from > to);
  useEffect(() => {
    if (invalidDateRange || authStatus !== "authenticated") {
      return;
    }

    let active = true;

    Promise.resolve().then(() => {
      if (active) {
        fetchPayments();
      }
    });

    return () => {
      active = false;
      requestControllerRef.current?.abort();
    };
  }, [fetchPayments, invalidDateRange, authStatus]);

  function refreshPayments() {
    fetchPayments({ isRefresh: true });
  }

  function clearFilters() {
    setSearchInput("");
    setSearch("");
    setPaymentMethod("");
    setFrom("");
    setTo("");
    setPage(1);
  }

  const hasActiveFilters = searchInput || paymentMethod || from || to;

 

  return (
    <section className="space-y-6">
      {/* Heading */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Payment History</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            View recorded payments and access digital receipts.
          </p>
        </div>

        <button
          type="button"
          onClick={refreshPayments}
          disabled={refreshing || loading}
          aria-label="Refresh payments"
          className="inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium hover:bg-muted disabled:opacity-60"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </header>

      {/* Filters */}
      <section
        aria-label="Payment filters"
        className="space-y-4 rounded-xl border bg-card p-4"
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Search */}
          <div className="sm:col-span-2">
            <label
              htmlFor="payment-search"
              className="mb-1.5 block text-sm font-medium"
            >
              Search payments
            </label>

            <div className="relative">
              <Search
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />

              <input
                id="payment-search"
                type="search"
                value={searchInput}
                onChange={(event) => {
                  setSearchInput(event.target.value);
                  setPage(1);
                }}
                placeholder="Student name or receipt number"
                maxLength={100}
                className="w-full rounded-lg border bg-background py-2.5 pl-9 pr-3 text-sm outline-none focus:border-primary"
              />
            </div>
          </div>

          {/* Payment method */}
          <div>
            <label
              htmlFor="payment-method-filter"
              className="mb-1.5 block text-sm font-medium"
            >
              Payment method
            </label>

            <select
              id="payment-method-filter"
              value={paymentMethod}
              onChange={(event) => {
                setPaymentMethod(event.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
            >
              <option value="">All methods</option>
              <option value="cash">Cash</option>
              <option value="upi">UPI</option>
              <option value="bank_transfer">Bank Transfer</option>
            </select>
          </div>

          {/* From date */}
          <div>
            <label
              htmlFor="payment-from"
              className="mb-1.5 block text-sm font-medium"
            >
              From date
            </label>

            <input
              id="payment-from"
              type="date"
              value={from}
              max={to || undefined}
              onChange={(event) => {
                setFrom(event.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm"
            />
          </div>

          {/* To date */}
          <div>
            <label
              htmlFor="payment-to"
              className="mb-1.5 block text-sm font-medium"
            >
              To date
            </label>

            <input
              id="payment-to"
              type="date"
              value={to}
              min={from || undefined}
              onChange={(event) => {
                setTo(event.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
          <p className="text-xs text-muted-foreground">
            Search by student name or receipt number. Dates use the payment
            received date.
          </p>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              <X size={15} />
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Invalid date range */}
      {invalidDateRange && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          From date cannot be later than To date.
        </div>
      )}

      {/* Result count */}
      <div className="text-sm text-muted-foreground">
        {pagination.total} payments found
      </div>

      {/* Error */}
      {error && !invalidDateRange && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 p-4"
        >
          <p className="text-sm">{error}</p>

          <button
            type="button"
            onClick={refreshPayments}
            className="mt-2 text-sm font-semibold text-primary"
          >
            Try again
          </button>
        </div>
      )}

      {/* Loading */}
      {loading && !invalidDateRange && (
        <div className="rounded-xl border bg-card p-8 text-center text-sm text-muted-foreground">
          Loading payment history...
        </div>
      )}

      {/* Empty */}
      {!loading && !error && !invalidDateRange && payments.length === 0 && (
        <div className="rounded-xl border border-dashed p-10 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-muted">
            <ReceiptText size={22} className="text-muted-foreground" />
          </div>

          <h2 className="mt-4 font-semibold">No payments found</h2>

          <p className="mt-2 text-sm text-muted-foreground">
            {hasActiveFilters
              ? "Try changing your search or filters."
              : "Recorded payments will appear here."}
          </p>
        </div>
      )}

      {/* Desktop table */}
      {!loading && !error && !invalidDateRange && payments.length > 0 && (
        <div className="hidden overflow-x-auto rounded-xl border bg-card md:block">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Receipt number</th>
                <th className="px-4 py-3 font-medium">Student</th>
                <th className="px-4 py-3 font-medium">Fee description</th>
                <th className="px-4 py-3 font-medium">Amount received</th>
                <th className="px-4 py-3 font-medium">Method</th>
                <th className="px-4 py-3 font-medium">Payment date</th>
                <th className="px-4 py-3 font-medium">Receipt</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {payments.map((payment) => (
                <tr
                  key={payment.id}
                  className="transition-colors hover:bg-muted/30"
                >
                  <td className="whitespace-nowrap px-4 py-4 font-mono text-xs font-semibold">
                    {payment.receipt_number || "—"}
                  </td>

                  <td className="px-4 py-4">
                    <p className="font-medium">{payment.student_name || "—"}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {payment.admission_number || "—"}
                    </p>
                  </td>

                  <td className="max-w-52 truncate px-4 py-4">
                    {payment.invoice_description || "—"}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 font-semibold">
                    {formatCurrency(payment.amount)}
                  </td>

                  <td className="px-4 py-4">
                    <PaymentMethodBadge method={payment.payment_method} />
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-muted-foreground">
                    {formatDate(payment.received_at)}
                  </td>

                  <td className="px-4 py-4">
                    <ReceiptLink paymentId={payment.id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Mobile cards */}
      {!loading && !error && !invalidDateRange && payments.length > 0 && (
        <div className="space-y-3 md:hidden">
          {payments.map((payment) => (
            <article
              key={payment.id}
              className="space-y-3 rounded-xl border bg-card p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="break-all font-mono text-xs font-semibold">
                    {payment.receipt_number || "—"}
                  </p>

                  <h2 className="mt-1 truncate font-semibold">
                    {payment.student_name || "—"}
                  </h2>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {payment.admission_number || "—"}
                  </p>
                </div>

                <PaymentMethodBadge method={payment.payment_method} />
              </div>

              <p className="text-sm text-muted-foreground">
                {payment.invoice_description || "—"}
              </p>

              <div className="flex items-end justify-between gap-3 border-t pt-3">
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">
                    Amount received
                  </p>

                  <p className="mt-1 text-lg font-bold">
                    {formatCurrency(payment.amount)}
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatDate(payment.received_at)}
                  </p>
                </div>

                <ReceiptLink paymentId={payment.id} />
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && !error && !invalidDateRange && pagination.totalPages > 1 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages}
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
              className="flex-1 rounded-lg border px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
            >
              Previous
            </button>

            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((current) => current + 1)}
              className="flex-1 rounded-lg border px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
