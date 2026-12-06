"use client";

import { Banknote, CreditCard, Smartphone, Wallet } from "lucide-react";

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

function formatDate(value, timeZone = "Asia/Kolkata") {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }

  return new Intl.DateTimeFormat("en-IN", {
    timeZone,
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

function getPaymentIcon(method) {
  switch (method?.toLowerCase()) {
    case "upi":
      return Smartphone;
    case "cash":
      return Banknote;
    case "card":
      return CreditCard;
    default:
      return Wallet;
  }
}

function PaymentMethod({ method }) {
  const normalizedMethod = method?.toLowerCase();

  return (
    <span className="inline-flex items-center gap-2 text-sm capitalize text-muted-foreground">
      {normalizedMethod === "upi" ? (
        <Smartphone size={15} />
      ) : normalizedMethod === "cash" ? (
        <Banknote size={15} />
      ) : normalizedMethod === "card" ? (
        <CreditCard size={15} />
      ) : (
        <Wallet size={15} />
      )}
      {method}
    </span>
  );
}

export default function RecentPayments({ payments = [] }) {
  return (
    <section className="overflow-hidden rounded-xl border bg-card">
      <div className="flex items-center justify-between border-b p-4 sm:p-6">
        <div>
          <h2 className="text-base font-semibold">Recent Payments</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Latest fee payments received
          </p>
        </div>

        <span className="text-xs text-muted-foreground">
          Last 5 transactions
        </span>
      </div>

      {payments.length === 0 ? (
        <div className="px-4 py-12 text-center sm:px-6">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted">
            <Wallet className="size-5 text-muted-foreground" />
          </div>

          <h3 className="mt-4 text-sm font-semibold">No payments yet</h3>

          <p className="mt-1 text-sm text-muted-foreground">
            Recorded fee payments will appear here.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop transaction table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/40 text-xs text-muted-foreground">
                <tr>
                  <th className="px-6 py-3 font-medium">Receipt</th>
                  <th className="px-6 py-3 font-medium">Student</th>
                  <th className="px-6 py-3 font-medium">Description</th>
                  <th className="px-6 py-3 font-medium">Method</th>
                  <th className="px-6 py-3 text-right font-medium">Amount</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {payments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-muted/30">
                    <td className="whitespace-nowrap px-6 py-4 font-medium">
                      {payment.receipt_number}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4">
                      {payment.student_name}
                    </td>

                    <td className="max-w-48 truncate px-6 py-4 text-muted-foreground">
                      {payment.invoice_description}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4">
                      <PaymentMethod method={payment.payment_method} />
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-right font-semibold tabular-nums">
                      {formatCurrency(payment.amount)}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-muted-foreground">
                      {formatDate(
                        payment.received_at,
                        payment.organization_timezone,
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile payment cards */}
          <div className="divide-y md:hidden">
            {payments.map((payment) => (
              <article key={payment.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {payment.student_name}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {payment.receipt_number}
                    </p>
                  </div>

                  <p className="shrink-0 text-sm font-bold tabular-nums">
                    {formatCurrency(payment.amount)}
                  </p>
                </div>

                <p className="truncate text-xs text-muted-foreground">
                  {payment.invoice_description}
                </p>

                <div className="flex items-center justify-between gap-2">
                  <PaymentMethod method={payment.payment_method} />

                  <span className="text-xs text-muted-foreground">
                    {formatDate(
                      payment.received_at,
                      payment.organization_timezone,
                    )}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
