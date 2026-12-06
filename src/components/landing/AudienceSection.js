
import {
  GraduationCap,
  BookOpen,
  Building2,
  Check,
} from "lucide-react";

const audiences = [
  {
    icon: GraduationCap,
    title: "Independent teachers",
    subtitle: "For teaching on your own",
    description:
      "Whether you teach a few students or manage multiple batches, keep student details and fee records organized.",
    benefits: [
      "Manage your student records",
      "Create fee invoices",
      "Record payments and receipts",
    ],
  },
  {
    icon: BookOpen,
    title: "Small coaching businesses",
    subtitle: "For growing teaching setups",
    description:
      "Spend less time maintaining spreadsheets and more time building a better learning experience for your students.",
    benefits: [
      "Organize students and invoices",
      "Track pending fee amounts",
      "Keep payment history accessible",
    ],
    featured: true,
  },
  {
    icon: Building2,
    title: "Medium-sized institutes",
    subtitle: "For organized institute operations",
    description:
      "Bring fee-related records into one workspace and provide authorized team members with appropriate access.",
    benefits: [
      "Maintain organization records",
      "Manage fee invoices and payments",
      "Support owner and admin access",
    ],
  },
];

export default function AudienceSection() {
  return (
    <section
      id="who-its-for"
      className="bg-slate-50 px-5 py-20 sm:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#3B4275]">
            Made for your kind of teaching
          </p>

          <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl lg:text-5xl">
            Small setup or growing institute.
            <span className="block text-slate-500">
              Fee management should feel simple.
            </span>
          </h2>

          <p className="mt-6 text-base leading-8 text-slate-600 sm:text-lg">
            FeePing is designed for people who teach, run coaching
            businesses and manage educational institutes.
          </p>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {audiences.map((audience) => {
            const Icon = audience.icon;

            return (
              <article
                key={audience.title}
                className={`rounded-2xl border p-7 transition duration-300 hover:-translate-y-1 hover:shadow-xl ${
                  audience.featured
                    ? "border-[#3B4275]/30 bg-white shadow-lg shadow-[#3B4275]/10"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="flex h-13 w-13 items-center justify-center rounded-xl bg-[#3B4275]/10 text-[#3B4275]">
                  <Icon size={25} strokeWidth={1.8} />
                </div>

                <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-[#3B4275]">
                  {audience.subtitle}
                </p>

                <h3 className="mt-2 text-xl font-bold text-[#0B1F3A]">
                  {audience.title}
                </h3>

                <p className="mt-4 min-h-20 text-sm leading-7 text-slate-600">
                  {audience.description}
                </p>

                <div className="my-6 h-px bg-slate-100" />

                <ul className="space-y-3">
                  {audience.benefits.map((benefit) => (
                    <li
                      key={benefit}
                      className="flex items-start gap-3 text-sm text-slate-700"
                    >
                      <Check
                        size={17}
                        className="mt-0.5 shrink-0 text-[#3B4275]"
                      />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
