
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  LayoutDashboard,
  ShieldCheck,
  Users,
} from "lucide-react";

const benefits = [
  "Keep student information organized",
  "Create and manage fee invoices",
  "Record payments and track pending amounts",
  "Generate payment receipts",
];

export default function SolutionSection() {
  return (
    <section
      id="about"
      className="overflow-hidden bg-[#0B1F3A] px-5 py-20 text-white sm:px-8 lg:py-28"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#7BE3BD]">
            Meet FeePing
          </p>

          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            One simple workspace for your fee management.
          </h2>

          <p className="mt-6 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
            FeePing brings your student records, invoices, payments
            and receipts together so you can manage your institute
            without juggling multiple tools.
          </p>

          <div className="mt-9 space-y-4">
            {benefits.map((benefit) => (
              <div key={benefit} className="flex items-start gap-3">
                <CheckCircle2
                  size={21}
                  className="mt-0.5 shrink-0 text-[#7BE3BD]"
                />

                <p className="text-sm leading-6 text-slate-200 sm:text-base">
                  {benefit}
                </p>
              </div>
            ))}
          </div>

          <Link
            href="/register"
            className="mt-10 inline-flex items-center gap-2 rounded-xl bg-[#7BE3BD] px-6 py-3.5 text-sm font-bold text-[#0B1F3A] transition hover:bg-[#9AECCF]"
          >
            Get started with FeePing
            <ArrowRight size={17} />
          </Link>
        </div>

        <div className="relative">
          <div className="absolute -inset-8 rounded-full bg-[#3B4275]/40 blur-3xl" />

          <div className="relative rounded-3xl border border-white/10 bg-white/[0.06] p-5 shadow-2xl shadow-black/20 backdrop-blur sm:p-7">
            <div className="flex items-center justify-between border-b border-white/10 pb-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#3B4275]/50 text-[#7BE3BD]">
                  <GraduationCap size={23} />
                </div>

                <div>
                  <p className="font-semibold text-white">
                    Your institute
                  </p>
                  <p className="text-xs text-slate-400">
                    Fee management workspace
                  </p>
                </div>
              </div>

              <span className="rounded-full border border-[#7BE3BD]/20 bg-[#7BE3BD]/10 px-3 py-1 text-xs text-[#7BE3BD]">
                Organized
              </span>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4">
                <Users className="text-[#7BE3BD]" size={21} />
                <p className="mt-4 text-sm text-slate-400">
                  Students
                </p>
                <p className="mt-1 text-xl font-semibold text-white">
                  Student records
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4">
                <LayoutDashboard className="text-[#7BE3BD]" size={21} />
                <p className="mt-4 text-sm text-slate-400">
                  Fee records
                </p>
                <p className="mt-1 text-xl font-semibold text-white">
                  Invoices
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.05] p-5">
              <div className="flex items-center gap-3">
                <ShieldCheck
                  size={21}
                  className="text-[#7BE3BD]"
                />

                <div>
                  <p className="text-sm font-semibold text-white">
                    Your organization&apos;s workspace
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-400">
                    Your organization&apos;s records stay separated
                    from other organizations.
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-5 text-center text-xs text-slate-500">
              A simpler way to stay organized.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
