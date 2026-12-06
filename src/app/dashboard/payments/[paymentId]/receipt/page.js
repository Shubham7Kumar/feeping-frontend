"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  GraduationCap,
  Hash,
  Printer,
  ReceiptText,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { getPaymentReceipt } from "@/features/payments/payments.api";
import { generateReceiptPDF } from "@/features/payments/utils/generate-receipt-pdf";
import { useAuth } from "@/features/auth/context/auth-context";

// Format decimal-string rupee amounts without floating-point arithmetic.
function formatINR(value) {
  if (value === null || value === undefined || value === "") {
    return "₹0.00";
  }

  const amount = String(value).trim();
  const match = amount.match(/^(-?)(\d+)(?:\.(\d{1,2}))?$/);

  if (!match) return "₹" + amount;

  const [, sign, whole, fraction = ""] = match;
  const formattedWhole = BigInt(whole).toLocaleString("en-IN");
  const formattedFraction = fraction.padEnd(2, "0");

  return `${sign === "-" ? "- " : ""}₹${formattedWhole}.${formattedFraction}`;
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "long",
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

function DetailItem({ icon: Icon, label, value }) {
  return (
    <div className="flex min-w-0 items-start gap-3 py-3">
      <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
        <Icon size={17} strokeWidth={1.8} />
      </div>

      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
          {label}
        </p>
        <p className="mt-1 break-words text-sm font-semibold text-slate-800">
          {value || "—"}
        </p>
      </div>
    </div>
  );
}

export default function PaymentReceiptPage() {
  const params = useParams();
  const paymentId = params.paymentId;

  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const { status: authStatus } = useAuth();

  useEffect(() => {
    if (authStatus !== "authenticated") return;

    const controller = new AbortController();

    async function loadReceipt() {
      if (!paymentId) {
        setError("Invalid payment reference.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const result = await getPaymentReceipt(paymentId, {
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setReceipt(result);
        }
      } catch (err) {
        if (controller.signal.aborted) return;

        setReceipt(null);

        setError(
          err.status === 404
            ? "This receipt could not be found. It may not exist or may not belong to your organization."
            : err.message || "Unable to load this receipt. Please try again.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    Promise.resolve().then(() => {
      if (!controller.signal.aborted) {
        return loadReceipt();
      }
    });

    return () => controller.abort();
  }, [paymentId, retry, authStatus]);

  function handleDownloadPDF() {
    generateReceiptPDF(receipt);
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl p-6">
        <div className="animate-pulse overflow-hidden rounded-3xl border border-slate-200 bg-white">
          <div className="h-28 bg-slate-200" />
          <div className="space-y-5 p-8">
            <div className="h-20 rounded-2xl bg-slate-100" />
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="h-36 rounded-2xl bg-slate-100" />
              <div className="h-36 rounded-2xl bg-slate-100" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !receipt) {
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-5 text-center">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
          <ReceiptText size={30} />
        </div>

        <h1 className="mt-5 text-xl font-bold text-slate-900">
          Receipt unavailable
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          {error || "We could not retrieve this payment receipt."}
        </p>

        <div className="mt-6 flex gap-3">
          <button
            onClick={() => setRetry((current) => current + 1)}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Try again
          </button>

          <Link
            href="/dashboard/payments"
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Back to payments
          </Link>
        </div>
      </div>
    );
  }

  const organizationName = receipt.organization_name || "Your Organization";
  const organizationInitial = organizationName.trim().charAt(0).toUpperCase();
  const amount = formatINR(receipt.amount);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-10">
      {/* Actions are visible on screen but hidden in the printed receipt. */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href="/dashboard/payments"
          className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
        >
          <ArrowLeft size={17} />
          Back to payments
        </Link>

        <button
          onClick={handleDownloadPDF}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:bg-indigo-700 print:hidden"
        >
          <Printer size={17} />
          Download PDF
        </button>
      </div>

      {/* Printable receipt */}
      <article className="receipt-print-card relative isolate overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_20px_70px_-25px_rgba(15,23,42,0.22)]">
        {/* Organization watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden"
        >
          <span className="select-none whitespace-nowrap text-[clamp(3rem,9vw,8rem)] font-black uppercase tracking-[0.12em] text-indigo-950/[0.035] [transform:rotate(-22deg)]">
            {organizationName}
          </span>
        </div>

        {/* Decorative top accent */}
        <div className="relative z-10 h-1.5 bg-gradient-to-r from-indigo-950 via-indigo-600 to-violet-400" />

        <div className="relative z-10 p-5 sm:p-8 lg:p-10">
          {/* Receipt header */}
          <div className="flex flex-col justify-between gap-6 border-b border-slate-100 pb-6 sm:flex-row sm:items-center">
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-950 to-indigo-600 text-2xl font-black text-white shadow-lg shadow-indigo-900/20">
                {organizationInitial}
              </div>

              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-indigo-600">
                  Official Payment Receipt
                </p>
                <h1 className="mt-1 break-words text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl">
                  {organizationName}
                </h1>
                <p className="mt-1 text-xs text-slate-500">
                  Thank you for your payment
                </p>
              </div>
            </div>

            <div className="sm:text-right">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold tracking-wide text-emerald-700">
                <CheckCircle2 size={14} />
                PAYMENT RECEIVED
              </div>

              <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                Receipt Number
              </p>
              <p className="mt-1 break-all font-mono text-base font-bold tracking-wide text-slate-900">
                {receipt.receipt_number || "—"}
              </p>
            </div>
          </div>

          {/* Amount section */}
          <section className="my-6 overflow-hidden rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50 via-white to-violet-50">
            <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:px-7 sm:py-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-500">
                  Amount Received
                </p>

                <p className="mt-2 text-3xl font-black tracking-tight text-indigo-950 sm:text-4xl">
                  {amount}
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  Payment has been recorded successfully.
                </p>
              </div>

              <div className="flex items-center gap-3 self-start rounded-xl border border-emerald-200 bg-white/80 px-4 py-3 sm:self-center">
                <div className="flex size-10 items-center justify-center rounded-full bg-[#7BE3BD]/25 text-[#0B1F3A]">
                  <ShieldCheck size={22} />
                </div>
                <div>
                  <p className="text-xs font-bold text-emerald-800">
                    AMOUNT RECEIVED
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-500">
                    Transaction recorded
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Details: horizontal two-column layout */}
          <div className="grid gap-5 sm:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white/75 p-4 sm:p-5">
              <div className="mb-2 flex items-center gap-2 border-b border-slate-100 pb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B1F3A] text-[#7BE3BD]">
                  <GraduationCap size={19} />
                </div>
                <h2 className="text-xs font-bold uppercase tracking-[0.13em] text-slate-800">
                  Student Details
                </h2>
              </div>

              <DetailItem
                icon={UserRound}
                label="Student Name"
                value={receipt.student_name}
              />
              <DetailItem
                icon={Hash}
                label="Admission Number"
                value={receipt.admission_number}
              />
              <DetailItem
                icon={UserRound}
                label="Parent / Guardian"
                value={receipt.parent_name}
              />
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white/75 p-4 sm:p-5">
              <div className="mb-2 flex items-center gap-2 border-b border-slate-100 pb-3">
                <div className="flex size-8 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                  <CreditCard size={17} />
                </div>
                <h2 className="text-xs font-bold uppercase tracking-[0.13em] text-slate-800">
                  Payment Details
                </h2>
              </div>

              <DetailItem
                icon={ReceiptText}
                label="Fee Description"
                value={receipt.invoice_description}
              />
              <DetailItem
                icon={CreditCard}
                label="Payment Method"
                value={formatPaymentMethod(receipt.payment_method)}
              />
              <DetailItem
                icon={CalendarDays}
                label="Payment Date"
                value={formatDate(receipt.received_at)}
              />
            </section>
          </div>

          {/* Footer */}
          <div className="mt-7 flex flex-col justify-between gap-4 border-t border-dashed border-slate-200 pt-5 sm:flex-row sm:items-end">
            <div className="max-w-md">
              <div className="flex items-center gap-2 text-slate-700">
                <Building2 size={15} />
                <p className="text-xs font-bold">{organizationName}</p>
              </div>
              <p className="mt-2 text-[10px] leading-5 text-slate-400">
                This is a computer-generated receipt and does not require a
                physical signature. Please keep it for your records.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 sm:self-auto">
              <CheckCircle2 size={15} className="text-emerald-600" />
              <span className="text-[10px] font-extrabold tracking-[0.18em] text-emerald-700">
                RECEIVED
              </span>
            </div>
          </div>
        </div>
      </article>

      <p className="mt-4 text-center text-[11px] text-slate-400 print:hidden">
        FeePing · Secure fee management and digital receipts
      </p>
    </main>
  );
}
