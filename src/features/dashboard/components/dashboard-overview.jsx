"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

import { getDashboardSummary } from "../dashboard.api";
import CollectionOverview from "./collection-overview";
import RecentPayments from "./recent-payments";
import { useAuth } from "@/features/auth/context/auth-context";

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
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

export default function DashboardOverview() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const { status: authStatus } = useAuth();

  const refreshDashboard = useCallback(() => {
    setRefreshKey((current) => current + 1);
  }, []);

  useEffect(() => {
    if (authStatus !== "authenticated") return;
    const controller = new AbortController();

    async function loadDashboard() {
      setRefreshing(true);

      setError(null);

      try {
        const data = await getDashboardSummary({
          signal: controller.signal,
        });

        setSummary(data);
      } catch (err) {
        if (controller.signal.aborted) return;

        if (err.status === 401) {
          window.location.replace("/login");
          return;
        }

        setError({
          status: err.status || 0,
          message: err.message || "Unable to load dashboard.",
        });
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }

    loadDashboard();

    return () => controller.abort();
  }, [authStatus, refreshKey]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-xl bg-muted"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error && !summary) {
    const isUnauthorized = error.status === 401;

    return (
      <section
        role="alert"
        className="rounded-xl border border-destructive/30 bg-destructive/5 p-5"
      >
        <h2 className="font-semibold">
          {isUnauthorized
            ? "Your session has expired"
            : "Unable to load dashboard"}
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          {isUnauthorized
            ? "Please sign in again to access your workspace."
            : error.message}
        </p>

        {isUnauthorized ? (
          <a
            href="/login"
            className="mt-4 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Go to login
          </a>
        ) : (
          <button
            type="button"
            onClick={refreshDashboard}
            className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Try again
          </button>
        )}
      </section>
    );
  }

  if (!summary) return null;

  return (
    <div className="space-y-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Overview</h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Here&apos;s what&apos;s happening in your workspace.
          </p>
        </div>

        <button
          type="button"
          onClick={refreshDashboard}
          disabled={refreshing}
          aria-label="Refresh dashboard"
          className="inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          <span className="hidden sm:inline">
            {refreshing ? "Refreshing..." : "Refresh"}
          </span>
        </button>
      </header>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3"
        >
          <p className="text-sm text-muted-foreground">
            Refresh failed: {error.message}. Showing previously loaded data.
          </p>

          <button
            type="button"
            onClick={refreshDashboard}
            className="text-sm font-medium text-primary"
          >
            Retry
          </button>
        </div>
      )}

      <section
        aria-label="Dashboard summary"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <SummaryCard
          title="Total Students"
          value={summary.students.total}
          description="All registered students"
        />

        <SummaryCard
          title="Active Students"
          value={summary.students.active}
          description="Currently active students"
        />

        <SummaryCard
          title="Total Collected"
          value={formatCurrency(summary.fees.collected)}
          description="Effective payments received"
        />

        <SummaryCard
          title="Pending Fees"
          value={formatCurrency(summary.fees.pending)}
          description="Outstanding active invoices"
        />
      </section>

      <CollectionOverview data={summary.collectionOverview} />

      <RecentPayments payments={summary.recentPayments} />
    </div>
  );
}
