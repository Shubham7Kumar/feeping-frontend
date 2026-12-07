"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/features/auth/context/auth-context";
import { getDues } from "../dues.api";

function formatCurrency(value) {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "—";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(value) {
  if (!value) return "—";

  const [year, month, day] = String(value).split("-").map(Number);

  if (!year || !month || !day) return "—";

  const date = new Date(Date.UTC(year, month - 1, day));

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function getStatusLabel(status) {
  const labels = {
    overdue: "Overdue",
    due_today: "Due today",
    upcoming: "Upcoming",
  };

  return labels[status] || status;
}

function StatusBadge({ status }) {
  const styles = {
    overdue: "bg-destructive/10 text-destructive",
    due_today: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
    upcoming: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${
        styles[status] || "bg-muted text-muted-foreground"
      }`}
    >
      {getStatusLabel(status)}
    </span>
  );
}

function SummaryCard({ label, amount, count, description }) {
  return (
    <div className="rounded-xl border bg-card p-4 sm:p-5">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>

      <p className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">
        {formatCurrency(amount)}
      </p>

      <p className="mt-1 text-xs text-muted-foreground">
        {count} {description}
      </p>
    </div>
  );
}

function EmptyState({ hasFilters }) {
  return (
    <div className="rounded-xl border bg-card px-5 py-12 text-center">
      <h3 className="font-semibold">No dues found</h3>

      <p className="mt-2 text-sm text-muted-foreground">
        {hasFilters
          ? "Try changing your search or status filter."
          : "There are currently no outstanding invoices."}
      </p>
    </div>
  );
}

export default function DuesList() {
  const router = useRouter();
  const { status: authStatus } = useAuth();

  const [dues, setDues] = useState([]);
  const [summary, setSummary] = useState(null);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchDues = useCallback(
    async (signal) => {
      if (signal?.aborted) return;

      setLoading(true);
      setError("");

      try {
        const result = await getDues({
          page,
          limit: 20,
          status,
          search,
          signal,
        });

        if (signal?.aborted) return;

        setDues(result.dues || []);
        setSummary(result.summary || null);
        setPagination(
          result.pagination || {
            page: 1,
            limit: 20,
            total: 0,
            totalPages: 0,
          },
        );
      } catch (err) {
        if (signal?.aborted || err.name === "AbortError") return;

        setError(err.message || "Unable to load dues.");
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [page, search, status],
  );

  useEffect(() => {
    if (authStatus !== "authenticated") return;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      fetchDues(controller.signal);
    }, 0);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [authStatus, fetchDues, refreshKey]);

  function handleSearchChange(event) {
    setSearch(event.target.value);
    setPage(1);
  }

  function handleStatusChange(event) {
    setStatus(event.target.value);
    setPage(1);
  }

  function openInvoice(invoiceId) {
    router.push(`/dashboard/invoices/${invoiceId}`);
  }

  function handleRowKeyDown(event, invoiceId) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openInvoice(invoiceId);
    }
  }

  function refreshDues() {
    setRefreshKey((current) => current + 1);
  }

  const totalPages = Math.max(1, pagination.totalPages || 1);
  const hasFilters = Boolean(search.trim()) || status !== "all";

  if (authStatus !== "authenticated") {
    return (
      <div className="rounded-xl border bg-card p-8 text-center text-sm text-muted-foreground">
        Loading dues...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dues</h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Track outstanding invoices and payment deadlines.
          </p>
        </div>

        <button
          type="button"
          onClick={refreshDues}
          disabled={loading}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border bg-background px-4 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Summary cards */}
      {summary && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            label="Total outstanding"
            amount={summary.total_outstanding}
            count={summary.total_count || 0}
            description="invoices"
          />

          <SummaryCard
            label="Overdue"
            amount={summary.overdue_amount}
            count={summary.overdue_count || 0}
            description="overdue invoices"
          />

          <SummaryCard
            label="Due today"
            amount={summary.due_today_amount}
            count={summary.due_today_count || 0}
            description="invoices due today"
          />

          <SummaryCard
            label="Upcoming"
            amount={summary.upcoming_amount}
            count={summary.upcoming_count || 0}
            description="upcoming invoices"
          />
        </div>
      )}

      {/* Search and filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={search}
          onChange={handleSearchChange}
          maxLength={100}
          placeholder="Search student, admission number or invoice..."
          className="h-10 min-w-0 flex-1 rounded-lg border bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
        />

        <select
          value={status}
          onChange={handleStatusChange}
          className="h-10 rounded-lg border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 sm:w-48"
          aria-label="Filter dues by status"
        >
          <option value="all">All dues</option>
          <option value="overdue">Overdue</option>
          <option value="due_today">Due today</option>
          <option value="upcoming">Upcoming</option>
        </select>
      </div>

      {/* Error state */}
      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-destructive">{error}</p>

          <button
            type="button"
            onClick={refreshDues}
            className="text-sm font-medium text-destructive underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div className="rounded-xl border bg-card p-8 text-center text-sm text-muted-foreground">
          Loading dues...
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && dues.length === 0 && (
        <EmptyState hasFilters={hasFilters} />
      )}

      {/* Desktop table */}
      {!loading && !error && dues.length > 0 && (
        <>
          <div className="hidden overflow-hidden rounded-xl border bg-card md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-medium">Student</th>
                    <th className="px-4 py-3 font-medium">Invoice</th>
                    <th className="px-4 py-3 text-right font-medium">
                      Amount due
                    </th>
                    <th className="px-4 py-3 text-right font-medium">Paid</th>
                    <th className="px-4 py-3 text-right font-medium">
                      Outstanding
                    </th>
                    <th className="px-4 py-3 font-medium">Due date</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {dues.map((item) => (
                    <tr
                      key={item.invoice_id}
                      role="link"
                      tabIndex={0}
                      onClick={() => openInvoice(item.invoice_id)}
                      onKeyDown={(event) =>
                        handleRowKeyDown(event, item.invoice_id)
                      }
                      className="cursor-pointer transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                      aria-label={`Open invoice for ${item.student_name}`}
                    >
                      <td className="px-4 py-4">
                        <p className="font-medium">{item.student_name}</p>

                        <p className="mt-1 text-xs text-muted-foreground">
                          {item.admission_number || "No admission number"}
                        </p>
                      </td>

                      <td className="max-w-52 px-4 py-4">
                        <p className="truncate">{item.description}</p>
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-right tabular-nums">
                        {formatCurrency(item.amount_due)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-right tabular-nums">
                        {formatCurrency(item.paid_amount)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-right font-semibold tabular-nums">
                        {formatCurrency(item.outstanding_amount)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4">
                        {formatDate(item.due_date)}
                      </td>

                      <td className="px-4 py-4">
                        <StatusBadge status={item.due_status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {dues.map((item) => (
              <button
                key={item.invoice_id}
                type="button"
                onClick={() => openInvoice(item.invoice_id)}
                className="w-full rounded-xl border bg-card p-4 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">
                      {item.student_name}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {item.admission_number || "No admission number"}
                    </p>
                  </div>

                  <StatusBadge status={item.due_status} />
                </div>

                <p className="mt-3 truncate text-sm text-muted-foreground">
                  {item.description}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Outstanding</p>
                    <p className="mt-1 font-semibold tabular-nums">
                      {formatCurrency(item.outstanding_amount)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">Due date</p>
                    <p className="mt-1 font-medium">
                      {formatDate(item.due_date)}
                    </p>
                  </div>
                </div>

                <div className="mt-3 border-t pt-3 text-xs text-muted-foreground">
                  Paid: {formatCurrency(item.paid_amount)}
                  <span className="mx-2">·</span>
                  Invoice: {formatCurrency(item.amount_due)}
                </div>
              </button>
            ))}
          </div>

          {/* Pagination */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              Showing {dues.length} of {pagination.total} dues
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || loading}
                className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <span className="px-2 text-sm text-muted-foreground">
                Page {page} of {totalPages}
              </span>

              <button
                type="button"
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={page >= totalPages || loading}
                className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
