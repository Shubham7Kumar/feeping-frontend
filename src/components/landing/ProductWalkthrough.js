"use client";

import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  FileText,
  Wallet,
  Receipt,
  Search,
  Bell,
  Plus,
  ArrowUpRight,
  MoreHorizontal,
  Clock3,
  CircleAlert,
  GraduationCap,
} from "lucide-react";

const tabs = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "students", label: "Students", icon: Users },
  { id: "invoices", label: "Invoices", icon: FileText },
  { id: "payments", label: "Payments", icon: Wallet },
  { id: "receipts", label: "Receipts", icon: Receipt },
];

const students = [
  { name: "Aarav Sharma", course: "Mathematics", phone: "+91 98XXX 12345" },
  { name: "Priya Singh", course: "Science", phone: "+91 98XXX 23456" },
  { name: "Rahul Kumar", course: "English", phone: "+91 98XXX 34567" },
];

const invoices = [
  {
    id: "INV-2026-014",
    student: "Aarav Sharma",
    amount: "₹2,500",
    status: "Paid",
  },
  {
    id: "INV-2026-015",
    student: "Priya Singh",
    amount: "₹3,000",
    status: "Pending",
  },
  {
    id: "INV-2026-016",
    student: "Rahul Kumar",
    amount: "₹2,000",
    status: "Overdue",
  },
];

const payments = [
  {
    student: "Aarav Sharma",
    date: "05 Dec 2026",
    amount: "₹2,500",
    method: "Manual payment",
  },
  {
    student: "Priya Singh",
    date: "03 Dec 2026",
    amount: "₹1,500",
    method: "Manual payment",
  },
  {
    student: "Rahul Kumar",
    date: "01 Dec 2026",
    amount: "₹2,000",
    method: "Manual payment",
  },
];

const receipts = [
  {
    id: "RCP-2026-014",
    student: "Aarav Sharma",
    date: "05 Dec 2026",
    amount: "₹2,500",
  },
  {
    id: "RCP-2026-013",
    student: "Priya Singh",
    date: "03 Dec 2026",
    amount: "₹1,500",
  },
  {
    id: "RCP-2026-012",
    student: "Rahul Kumar",
    date: "01 Dec 2026",
    amount: "₹2,000",
  },
];

function Status({ value }) {
  const styles = {
    Paid: "bg-emerald-50 text-emerald-700",
    Pending: "bg-amber-50 text-amber-700",
    Overdue: "bg-rose-50 text-rose-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        styles[value] || "bg-slate-100 text-slate-600"
      }`}
    >
      {value}
    </span>
  );
}

function PreviewHeading({ title, description, action }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h4 className="text-lg font-semibold text-slate-900">{title}</h4>
        <p className="mt-1 text-xs text-slate-500">{description}</p>
      </div>

      {action && (
        <span className="inline-flex w-fit items-center gap-2 rounded-lg bg-[#0B1F3A] px-3 py-2 text-xs font-medium text-white">
          <Plus size={14} />
          {action}
        </span>
      )}
    </div>
  );
}

function OverviewPreview() {
  const metrics = [
    {
      label: "Total students",
      value: "128",
      icon: Users,
      change: "Student records",
    },
    {
      label: "Fees collected",
      value: "₹84,500",
      icon: ArrowUpRight,
      change: "Recorded payments",
    },
    {
      label: "Pending fees",
      value: "₹12,000",
      icon: Clock3,
      change: "Awaiting payment",
    },
  ];

  return (
    <div className="space-y-5">
      <PreviewHeading
        title="Overview"
        description="A quick look at your fee management workspace."
      />

      <div className="grid gap-3 sm:grid-cols-3">
        {metrics.map((metric) => {
          const Icon = metric.icon;

          return (
            <div
              key={metric.label}
              className="rounded-xl border border-slate-200 bg-white p-4"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-500">{metric.label}</p>
                <Icon size={17} className="text-[#3B4275]" />
              </div>
              <p className="mt-3 text-xl font-bold tracking-tight text-slate-900">
                {metric.value}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">{metric.change}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <h5 className="text-sm font-semibold text-slate-800">
            Recent activity
          </h5>
          <span className="text-xs text-slate-400">Sample records</span>
        </div>

        <div className="mt-4 space-y-4">
          {payments.slice(0, 2).map((payment) => (
            <div
              key={payment.student}
              className="flex items-center justify-between gap-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#3B4275]/10 text-xs font-semibold text-[#3B4275]">
                  {payment.student
                    .split(" ")
                    .map((part) => part[0])
                    .join("")}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-800">
                    {payment.student}
                  </p>
                  <p className="text-xs text-slate-400">{payment.date}</p>
                </div>
              </div>
              <p className="shrink-0 text-sm font-semibold text-slate-800">
                {payment.amount}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StudentsPreview() {
  return (
    <div className="space-y-5">
      <PreviewHeading
        title="Students"
        description="Keep student information organized and easy to find."
        action="Add student"
      />

      <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-400">
        <Search size={16} />
        Search student records...
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="grid grid-cols-[1.3fr_1fr] gap-3 border-b border-slate-100 bg-slate-50 px-4 py-3 text-xs font-medium text-slate-500 sm:grid-cols-[1.3fr_1fr_1fr]">
          <span>Student</span>
          <span>Course</span>
          <span className="hidden sm:block">Contact</span>
        </div>

        {students.map((student) => (
          <div
            key={student.name}
            className="grid grid-cols-[1.3fr_1fr] items-center gap-3 border-b border-slate-100 px-4 py-4 last:border-0 sm:grid-cols-[1.3fr_1fr_1fr]"
          >
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#3B4275]/10 text-xs font-semibold text-[#3B4275]">
                {student.name
                  .split(" ")
                  .map((part) => part[0])
                  .join("")}
              </div>
              <span className="truncate text-xs font-medium text-slate-800">
                {student.name}
              </span>
            </div>
            <span className="truncate text-xs text-slate-600">
              {student.course}
            </span>
            <span className="hidden text-xs text-slate-500 sm:block">
              {student.phone}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function InvoicesPreview() {
  return (
    <div className="space-y-5">
      <PreviewHeading
        title="Invoices"
        description="Create fee invoices and see their payment status."
        action="Create invoice"
      />

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="grid grid-cols-[1fr_auto] gap-3 border-b border-slate-100 bg-slate-50 px-4 py-3 text-xs font-medium text-slate-500 sm:grid-cols-[1fr_1fr_auto]">
          <span>Invoice / Student</span>
          <span className="hidden sm:block">Amount</span>
          <span>Status</span>
        </div>

        {invoices.map((invoice) => (
          <div
            key={invoice.id}
            className="grid grid-cols-[1fr_auto] items-center gap-3 border-b border-slate-100 px-4 py-4 last:border-0 sm:grid-cols-[1fr_1fr_auto]"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800">
                {invoice.id}
              </p>
              <p className="mt-1 truncate text-xs text-slate-500">
                {invoice.student}
              </p>
            </div>
            <span className="hidden text-xs font-medium text-slate-700 sm:block">
              {invoice.amount}
            </span>
            <Status value={invoice.status} />
          </div>
        ))}
      </div>
    </div>
  );
}

function PaymentsPreview() {
  return (
    <div className="space-y-5">
      <PreviewHeading
        title="Payments"
        description="Record received payments and keep a payment history."
      />

      <div className="rounded-xl border border-[#3B4275]/20 bg-[#3B4275]/5 p-4">
        <p className="text-xs text-[#3B4275]">
          Illustrative recorded payments
        </p>
        <p className="mt-2 text-2xl font-bold text-slate-900">₹6,000</p>
        <p className="mt-1 text-xs text-slate-500">Sample data only</p>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {payments.map((payment) => (
          <div
            key={payment.student}
            className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 last:border-0"
          >
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-800">
                {payment.student}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {payment.date} · {payment.method}
              </p>
            </div>
            <p className="shrink-0 text-xs font-semibold text-slate-800">
              {payment.amount}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ReceiptsPreview() {
  return (
    <div className="space-y-5">
      <PreviewHeading
        title="Receipts"
        description="Keep a clear record of payments received."
      />

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {receipts.map((receipt) => (
          <div
            key={receipt.id}
            className="flex flex-col gap-3 border-b border-slate-100 p-4 last:border-0 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#7BE3BD]/20 text-[#0B1F3A]">
                <Receipt size={19} />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-800">
                  {receipt.id}
                </p>
                <p className="mt-1 truncate text-xs text-slate-500">
                  {receipt.student} · {receipt.date}
                </p>
              </div>
            </div>
            <p className="text-sm font-semibold text-slate-800">
              {receipt.amount}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

const previewScreens = {
  overview: OverviewPreview,
  students: StudentsPreview,
  invoices: InvoicesPreview,
  payments: PaymentsPreview,
  receipts: ReceiptsPreview,
};

export default function ProductWalkthrough() {
  const [activeTab, setActiveTab] = useState("overview");
  const ActiveScreen = previewScreens[activeTab];

  return (
    <section
      id="product-preview"
      className="overflow-hidden bg-[#0B1F3A] px-5 py-20 text-white sm:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#7BE3BD]">
            Take a closer look
          </p>

          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            A clearer way to manage your fees.
            <span className="block text-slate-300">
              Explore the FeePing workspace.
            </span>
          </h2>

          <p className="mt-6 text-base leading-8 text-slate-300 sm:text-lg">
            Explore how student records, invoices, payments and receipts fit
            together in one simple workspace.
          </p>
        </div>

        <div className="mt-12 overflow-hidden rounded-2xl border border-white/10 bg-slate-100 shadow-2xl shadow-black/30">
          <div className="flex flex-col gap-4 border-b border-slate-200 bg-white px-4 py-4 sm:px-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B1F3A] text-[#7BE3BD]">
                  <GraduationCap size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">FeePing</p>
                  <p className="text-[11px] text-slate-500">Product preview</p>
                </div>
              </div>

              <span className="rounded-full border border-[#3B4275]/20 bg-[#3B4275]/10 px-3 py-1 text-[10px] font-semibold text-[#3B4275] sm:text-xs">
                SAMPLE WORKSPACE
              </span>
            </div>

            <div className="flex gap-1 overflow-x-auto border-t border-slate-100 pt-3">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    aria-pressed={isActive}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2.5 text-xs font-medium transition ${
                      isActive
                        ? "bg-[#0B1F3A] text-[#7BE3BD] shadow-sm"
                        : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <Icon size={15} />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid min-h-[390px] md:grid-cols-[190px_1fr]">
            <aside className="hidden border-r border-slate-200 bg-white p-5 md:block">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Workspace
              </p>

              <div className="mt-4 space-y-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      aria-pressed={isActive}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-medium transition ${
                        isActive
                          ? "bg-[#3B4275]/10 text-[#3B4275]"
                          : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                      }`}
                    >
                      <Icon size={16} />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-10 rounded-xl bg-slate-50 p-3">
                <p className="text-xs font-semibold text-slate-700">
                  Demo organization
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Sample Coaching Centre
                </p>
              </div>
            </aside>

            <div className="min-w-0 p-4 sm:p-6 lg:p-8">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Sample dashboard
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Illustrative information · Not live account data
                  </p>
                </div>

                <div className="flex items-center gap-2 text-slate-400">
                  <Bell size={16} />
                  <MoreHorizontal size={18} />
                </div>
              </div>

              <ActiveScreen />

              <div className="mt-6 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-[11px] leading-5 text-amber-800">
                <CircleAlert size={15} className="mt-0.5 shrink-0" />
                This is an interactive product demonstration using sample
                information. It does not connect to a real account.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
