
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  GraduationCap,
} from "lucide-react";

const points = [
  "Organize student records",
  "Manage invoices and payments",
  "Generate digital receipts",
];

export default function FinalCTASection() {
  return (
    <section className="px-5 py-16 sm:px-8 lg:py-24">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-[#0B1F3A] px-6 py-14 text-white shadow-2xl shadow-slate-300/40 sm:px-12 lg:px-16 lg:py-20">
        {/* Subtle brand decoration */}
        <div className="absolute -right-24 -top-28 h-80 w-80 rounded-full bg-[#3B4275]/40 blur-3xl" />
        <div className="absolute -bottom-36 left-1/3 h-80 w-80 rounded-full bg-[#7BE3BD]/10 blur-3xl" />

        <div className="relative grid items-center gap-12 lg:grid-cols-[1fr_auto]">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white">
              <GraduationCap size={15} className="text-[#7BE3BD]" />
              A simpler way to manage fees
            </div>

            <h2 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              Spend more time teaching.
              <span className="block text-[#7BE3BD]">
                Let FeePing organize the fee records.
              </span>
            </h2>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-300">
              Bring your student records, invoices, payments and
              receipts together in one straightforward workspace.
            </p>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
              {points.map((point) => (
                <div
                  key={point}
                  className="flex items-center gap-2 text-sm text-slate-200"
                >
                  <CheckCircle2
                    size={16}
                    className="shrink-0 text-[#7BE3BD]"
                  />
                  {point}
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7BE3BD] px-6 py-3.5 text-sm font-bold text-[#0B1F3A] transition hover:bg-[#9AECCF]"
            >
              Create your account
              <ArrowRight size={17} />
            </Link>

            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-xl border border-white/30 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Already have an account? Log in
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
