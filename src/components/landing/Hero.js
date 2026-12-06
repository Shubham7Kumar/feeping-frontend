import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleDollarSign,
  FileText,
  GraduationCap,
  Users,
  Wallet,
} from "lucide-react";

const previewStudents = [
  {
    initials: "AS",
    name: "Aarav Sharma",
    course: "Mathematics · Batch A",
    amount: "₹2,500",
    status: "Paid",
  },
  {
    initials: "PS",
    name: "Priya Singh",
    course: "Science · Batch B",
    amount: "₹3,000",
    status: "Pending",
  },
  {
    initials: "RK",
    name: "Rahul Kumar",
    course: "Mathematics · Batch A",
    amount: "₹2,500",
    status: "Paid",
  },
];

const overviewCards = [
  {
    label: "Total students",
    value: "128",
    icon: Users,
    color: "bg-blue-50 text-blue-600",
  },
  {
    label: "Fees collected",
    value: "₹84,500",
    icon: CircleDollarSign,
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    label: "Pending fees",
    value: "₹12,000",
    icon: Wallet,
    color: "bg-amber-50 text-amber-600",
  },
];

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-[#f8f9ff]">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -right-40 -top-40 -z-10 h-[550px] w-[550px] rounded-full bg-[#3B4275]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-48 -left-40 -z-10 h-[450px] w-[450px] rounded-full bg-[#7BE3BD]/15 blur-3xl" />

      <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 pb-20 pt-16 sm:px-8 sm:pt-24 lg:grid-cols-[0.92fr_1.08fr] lg:gap-12 lg:px-10 lg:pb-28 lg:pt-28">
        {/* Left: Main message */}
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#3B4275]/15 bg-white px-3.5 py-2 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-[#7BE3BD]" />
            <span className="text-xs font-semibold tracking-wide text-[#3B4275]">
              SIMPLE FEE MANAGEMENT FOR EDUCATORS
            </span>
          </div>

          <h1 className="mt-7 text-[42px] font-extrabold leading-[1.12] tracking-tight text-slate-950 sm:text-5xl lg:text-[62px]">
            Spend less time
            <br />
            managing fees.
            <br />
            <span className="text-[#3B4275]">More time teaching.</span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
            Manage students, track fees, create invoices and record payments —
            all in one simple place. FeePing makes everyday fee management
            easier for independent teachers and coaching institutes.
          </p>

          {/* CTA */}
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-7 py-4 text-sm font-bold text-white shadow-xl shadow-slate-300/50 transition-all hover:-translate-y-1 hover:bg-[#142E4D]"
            >
              Get started with FeePing
              <ArrowRight size={18} />
            </Link>

            <Link
              href="#how-it-works"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-7 py-4 text-sm font-bold text-slate-700 transition-colors hover:border-[#3B4275]/30 hover:text-[#3B4275]"
            >
              See how it works
              <ArrowUpRight size={17} />
            </Link>
          </div>

          {/* Value points */}
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
            {[
              "Easy to get started",
              "Organized student records",
              "One workspace",
            ].map((item) => (
              <div
                key={item}
                className="flex items-center gap-2 text-xs font-medium text-slate-600 sm:text-sm"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#7BE3BD]/25 text-[#0B1F3A]">
                  <Check size={12} strokeWidth={3} />
                </span>
                {item}
              </div>
            ))}
          </div>

          <p className="mt-5 text-xs leading-5 text-slate-400">
            Built for independent educators, growing coaching businesses and
            established institutes.
          </p>
        </div>

        {/* Right: Product preview */}
        <div className="relative mx-auto w-full max-w-[650px] lg:ml-auto">
          {/* Floating invoice card */}
          <div className="absolute -right-2 -top-8 z-20 hidden items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl sm:flex lg:-right-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <FileText size={20} />
            </div>

            <div>
              <p className="text-xs text-slate-400">Payment recorded</p>
              <p className="text-sm font-bold text-slate-900">₹2,500</p>
            </div>

            <span className="ml-2 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700">
              PAID
            </span>
          </div>

          {/* Main application window */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_30px_90px_-30px_rgba(30,41,100,0.25)] sm:rounded-3xl">
            {/* Window top bar */}
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
                  <GraduationCap size={19} />
                </div>

                <div>
                  <p className="text-sm font-bold text-slate-900">FeePing</p>
                  <p className="text-[10px] text-slate-400">Demo workspace</p>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-full bg-slate-50 px-3 py-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-[10px] font-semibold text-slate-600">
                  Product preview
                </span>
              </div>
            </div>

            <div className="p-4 sm:p-6">
              {/* Greeting */}
              <div className="mb-6 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-medium text-indigo-600">
                    YOUR WORKSPACE
                  </p>
                  <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
                    Good morning, Teacher
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Here&apos;s your fee management overview.
                  </p>
                </div>

                <div className="hidden h-10 w-10 items-center justify-center rounded-full bg-indigo-50 text-sm font-bold text-indigo-700 sm:flex">
                  T
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {overviewCards.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="rounded-xl border border-slate-100 bg-white p-3 sm:p-4"
                    >
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-lg ${item.color}`}
                      >
                        <Icon size={16} />
                      </div>

                      <p className="mt-3 text-[9px] leading-4 text-slate-400 sm:text-xs">
                        {item.label}
                      </p>

                      <p className="mt-1 text-sm font-extrabold tracking-tight text-slate-900 sm:text-xl">
                        {item.value}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Student list */}
              <div className="mt-6 overflow-hidden rounded-xl border border-slate-100">
                <div className="flex items-center justify-between border-b border-slate-100 px-3 py-3 sm:px-4">
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 sm:text-sm">
                      Recent fee activity
                    </h3>
                    <p className="mt-1 text-[9px] text-slate-400 sm:text-[11px]">
                      An example of your organized records
                    </p>
                  </div>

                  <span className="text-[10px] font-semibold text-indigo-600">
                    Preview
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {previewStudents.map((student) => (
                    <div
                      key={student.name}
                      className="flex items-center justify-between gap-2 px-3 py-3 sm:px-4"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-[10px] font-bold text-indigo-700">
                          {student.initials}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-[11px] font-semibold text-slate-800 sm:text-xs">
                            {student.name}
                          </p>
                          <p className="mt-1 truncate text-[9px] text-slate-400 sm:text-[10px]">
                            {student.course}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="text-[11px] font-bold text-slate-800 sm:text-xs">
                          {student.amount}
                        </p>

                        <span
                          className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[9px] font-semibold ${
                            student.status === "Paid"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {student.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <p className="mt-4 text-center text-[9px] text-slate-400">
                Illustrative sample data · Not live account information
              </p>
            </div>
          </div>

          {/* Bottom floating message */}
          <div className="absolute -bottom-7 -left-3 z-20 hidden items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl sm:flex lg:-left-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Users size={20} />
            </div>

            <div>
              <p className="text-xs font-bold text-slate-900">
                Your students, organized.
              </p>
              <p className="mt-1 text-[10px] text-slate-400">
                One workspace for everyday work
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
