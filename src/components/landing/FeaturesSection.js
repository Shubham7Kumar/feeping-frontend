
import {
  ArrowUpRight,
  FileText,
  Receipt,
  Users,
  Wallet,
  Building2,
} from "lucide-react";

const features = [
  {
    icon: Users,
    number: "01",
    title: "Student management",
    description:
      "Keep student profiles and contact information organized in one place. Find the records you need without searching through notebooks.",
  },
  {
    icon: FileText,
    number: "02",
    title: "Fee invoices",
    description:
      "Create and manage student fee invoices with clear amounts, due dates and payment status.",
  },
  {
    icon: Wallet,
    number: "03",
    title: "Payment tracking",
    description:
      "Record manually received payments and keep track of paid, partially paid and pending fee amounts.",
  },
  {
    icon: Receipt,
    number: "04",
    title: "Digital receipts",
    description:
      "Generate payment receipts so your organization has a clear record of collected fees.",
  },
  {
    icon: Building2,
    number: "05",
    title: "Organization workspace",
    description:
      "Manage your organization's information in its own workspace, with role-based access for authorized users.",
  },
];

export default function FeaturesSection() {
  return (
    <section
      id="features"
      className="bg-slate-50 px-5 py-20 sm:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#3B4275]">
              Everything in one place
            </p>

            <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl lg:text-5xl">
              The tools you need.
              <span className="block text-slate-500">
                Without the complexity.
              </span>
            </h2>
          </div>

          <p className="max-w-md text-base leading-7 text-slate-600">
            Focus on your students and your teaching. FeePing helps
            you keep the administrative side organized.
          </p>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <article
                key={feature.number}
                className="group rounded-2xl border border-slate-200 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-[#3B4275]/25 hover:shadow-xl hover:shadow-slate-200/60"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#3B4275]/10 text-[#3B4275] transition group-hover:bg-[#0B1F3A] group-hover:text-[#7BE3BD]">
                    <Icon size={23} strokeWidth={1.8} />
                  </div>

                  <span className="text-sm font-medium text-slate-300">
                    {feature.number}
                  </span>
                </div>

                <h3 className="mt-7 text-xl font-semibold text-[#0B1F3A]">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {feature.description}
                </p>

                <div className="mt-6 flex items-center gap-2 text-sm font-medium text-[#3B4275]">
                  Built for simplicity
                  <ArrowUpRight
                    size={16}
                    className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
