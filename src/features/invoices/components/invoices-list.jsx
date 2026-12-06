"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Plus } from "lucide-react";

import { getInvoices } from "../invoices.api";
import InvoiceForm from "./invoice-form";
import { useAuth } from "@/features/auth/context/auth-context";
import Link from "next/link";
import { useRouter } from "next/navigation";

function formatCurrency(value) {
  // Intl formatting is only for display. Never use Number for financial calculations.
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

function formatDate(date) {
  if (!date) return "—";

  // due_date is YYYY-MM-DD, so avoid UTC timezone conversion.
  const [year, month, day] = date.split("-").map(Number);

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

function getPaymentStatus(invoice) {
  if (invoice.lifecycle_status === "cancelled") return "Cancelled";

  // Convert decimal strings into integer paise using BigInt.
  const paid = BigInt(
    String(invoice.paid_amount || "0")
      .replace(".", "")
      .padEnd(3, "0"),
  );

  const due = BigInt(
    String(invoice.amount_due || "0")
      .replace(".", "")
      .padEnd(3, "0"),
  );

  if (paid <= 0n) return "Unpaid";
  if (paid < due) return "Partially Paid";

  return "Paid";
}

function StatusBadge({ status }) {
  const styles = {
    Paid: "bg-green-50 text-green-700",
    Unpaid: "bg-red-50 text-red-700",
    "Partially Paid": "bg-amber-50 text-amber-700",
    Cancelled: "bg-gray-100 text-gray-600",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status}
    </span>
  );
}

function SummaryCard({ title, value, description }) {
  return (
    <article className="rounded-xl border bg-card p-4 sm:p-5">
      <p className="text-sm font-medium text-muted-foreground">{title}</p>
      <p className="mt-2 text-2xl font-bold tracking-tight">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{description}</p>
    </article>
  );
}

export default function InvoicesList() {
  const [invoices, setInvoices] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  const [status, setStatus] = useState("");
  const [dueFrom, setDueFrom] = useState("");
  const [dueTo, setDueTo] = useState("");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const router = useRouter();
  const { status: authStatus } = useAuth();

  const fetchInvoices = useCallback(
    async (signal) => {
      setLoading(true);
      setError("");

      try {
        const result = await getInvoices({
          page,
          limit: 20,
          status: status || undefined,
          dueFrom: dueFrom || undefined,
          dueTo: dueTo || undefined,
          signal,
        });

        setInvoices(result.invoices);
        setPagination(result.pagination);
      } catch (err) {
        if (signal.aborted) return;

        setError(err.message || "Unable to load invoices.");
      } finally {
        if (!signal.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [page, status, dueFrom, dueTo],
  );

  useEffect(() => {
    if (authStatus !== "authenticated") return;

    const controller = new AbortController();
    let active = true;

    Promise.resolve().then(() => {
      if (active) {
        fetchInvoices(controller.signal);
      }
    });

    return () => {
      active = false;
      controller.abort();
    };
  }, [fetchInvoices, refreshKey, authStatus]);

  function refreshInvoices() {
    setRefreshing(true);
    setRefreshKey((current) => current + 1);
  }

  function handleStatusChange(value) {
    setStatus(value);
    setPage(1);
  }

  const activeInvoices = invoices.filter(
    (invoice) => invoice.lifecycle_status === "active",
  );

  const paidCount = activeInvoices.filter(
    (invoice) => getPaymentStatus(invoice) === "Paid",
  ).length;

  const partialCount = activeInvoices.filter(
    (invoice) => getPaymentStatus(invoice) === "Partially Paid",
  ).length;

  const unpaidCount = activeInvoices.filter(
    (invoice) => getPaymentStatus(invoice) === "Unpaid",
  ).length;

  return (
    <section className="space-y-6">
      {/* Heading */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Invoices</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage student fee invoices and outstanding balances.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={refreshInvoices}
            disabled={refreshing}
            aria-label="Refresh invoices"
            className="inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium hover:bg-muted disabled:opacity-60"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => setShowCreateForm(true)}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 sm:flex-none"
          >
            <Plus size={18} />
            Create Invoice
          </button>
        </div>
      </header>

      {/* Summary cards */}
      <section
        aria-label="Invoice summary"
        className="grid grid-cols-2 gap-3 xl:grid-cols-4"
      >
        <SummaryCard
          title="Total Invoices"
          value={pagination.total}
          description="Matching all filters"
        />

        <SummaryCard
          title="Paid"
          value={paidCount}
          description="On this page"
        />

        <SummaryCard
          title="Partially Paid"
          value={partialCount}
          description="On this page"
        />

        <SummaryCard
          title="Unpaid"
          value={unpaidCount}
          description="On this page"
        />
      </section>

      {/* Filters */}
      <section className="grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-3">
        <div>
          <label className="mb-1.5 block text-sm font-medium">
            Invoice status
          </label>

          <select
            value={status}
            onChange={(event) => handleStatusChange(event.target.value)}
            className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
          >
            <option value="">All invoices</option>
            <option value="active">Active</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium">Due from</label>

          <input
            type="date"
            value={dueFrom}
            onChange={(event) => {
              setDueFrom(event.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium">Due to</label>

          <input
            type="date"
            value={dueTo}
            min={dueFrom || undefined}
            onChange={(event) => {
              setDueTo(event.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm"
          />
        </div>
      </section>

      <div className="text-sm text-muted-foreground">
        {pagination.total} invoices found
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 p-4"
        >
          <p className="text-sm">{error}</p>
          <button
            type="button"
            onClick={refreshInvoices}
            className="mt-2 text-sm font-semibold text-primary"
          >
            Try again
          </button>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="rounded-xl border bg-card p-8 text-center text-sm text-muted-foreground">
          Loading invoices...
        </div>
      )}

      {/* Empty */}
      {!loading && !error && invoices.length === 0 && (
        <div className="rounded-xl border border-dashed p-10 text-center">
          <h2 className="font-semibold">No invoices found</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Try changing your filters or create a new invoice.
          </p>
        </div>
      )}

      {/* Desktop table */}
      {!loading && !error && invoices.length > 0 && (
        <div className="hidden overflow-x-auto rounded-xl border bg-card md:block">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Student</th>
                <th className="px-4 py-3 font-medium">Description</th>
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Paid</th>
                <th className="px-4 py-3 font-medium">Outstanding</th>
                <th className="px-4 py-3 font-medium">Due date</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {invoices.map((invoice) => (
                <tr
                  key={invoice.id}
                  onClick={() =>
                    router.push(`/dashboard/invoices/${invoice.id}`)
                  }
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      router.push(`/dashboard/invoices/${invoice.id}`);
                    }
                  }}
                  tabIndex={0}
                  role="link"
                  aria-label={`View invoice for ${invoice.student_name}`}
                  className="cursor-pointer transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                >
                  <td className="px-4 py-4">
                    <p className="font-medium">{invoice.student_name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {invoice.admission_number}
                    </p>
                  </td>

                  <td className="max-w-52 truncate px-4 py-4">
                    {invoice.description}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 font-medium">
                    {formatCurrency(invoice.amount_due)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    {formatCurrency(invoice.paid_amount)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    {formatCurrency(invoice.outstanding_amount)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    {formatDate(invoice.due_date)}
                  </td>

                  <td className="px-4 py-4">
                    <StatusBadge status={getPaymentStatus(invoice)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Mobile cards */}
      {!loading && !error && invoices.length > 0 && (
        <div className="space-y-3 md:hidden">
          {invoices.map((invoice) => (
            <article
              key={invoice.id}
              onClick={() => router.push(`/dashboard/invoices/${invoice.id}`)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  router.push(`/dashboard/invoices/${invoice.id}`);
                }
              }}
              tabIndex={0}
              role="link"
              aria-label={`View invoice for ${invoice.student_name}`}
              className="cursor-pointer space-y-3 rounded-xl border bg-card p-4 transition hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate font-semibold">
                    {invoice.student_name}
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {invoice.admission_number}
                  </p>
                </div>

                <StatusBadge status={getPaymentStatus(invoice)} />
              </div>

              <p className="text-sm text-muted-foreground">
                {invoice.description}
              </p>

              <div className="grid grid-cols-2 gap-3 border-t pt-3">
                <div>
                  <p className="text-xs text-muted-foreground">Amount due</p>
                  <p className="mt-1 text-sm font-semibold">
                    {formatCurrency(invoice.amount_due)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">Paid</p>
                  <p className="mt-1 text-sm font-semibold">
                    {formatCurrency(invoice.paid_amount)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">Outstanding</p>
                  <p className="mt-1 text-sm font-semibold">
                    {formatCurrency(invoice.outstanding_amount)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">Due date</p>
                  <p className="mt-1 text-sm font-semibold">
                    {formatDate(invoice.due_date)}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && !error && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages}
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {showCreateForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setShowCreateForm(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-invoice-title"
            className="my-auto w-full max-w-lg rounded-2xl border bg-card p-5 shadow-xl sm:p-6"
          >
            <div className="mb-5">
              <h2 id="create-invoice-title" className="text-xl font-bold">
                Create Invoice
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Create a fee invoice for an active student.
              </p>
            </div>

            <InvoiceForm
              onCancel={() => setShowCreateForm(false)}
              onCreated={() => {
                setShowCreateForm(false);
                setPage(1);
                setStatus("");
                setDueFrom("");
                setDueTo("");
                setRefreshKey((current) => current + 1);
              }}
            />
          </div>
        </div>
      )}
    </section>
  );
}
