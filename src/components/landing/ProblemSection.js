
import {
  ClipboardList,
  Clock3,
  FileSpreadsheet,
  MessageCircle,
} from "lucide-react";

const problems = [
  {
    icon: FileSpreadsheet,
    title: "Records scattered everywhere",
    description:
      "Student details, fee records and payment information often end up in notebooks, spreadsheets and different files.",
  },
  {
    icon: Clock3,
    title: "Too much time tracking payments",
    description:
      "Remembering who has paid, who is pending and which fees are overdue can become a daily task.",
  },
  {
    icon: ClipboardList,
    title: "Manual invoices and receipts",
    description:
      "Creating payment records and finding old receipts manually makes routine administration harder.",
  },
  {
    icon: MessageCircle,
    title: "Following up is difficult",
    description:
      "Keeping track of pending payments and remembering whom to contact can be difficult without organized records.",
  },
];

export default function ProblemSection() {
  return (
    <section className="bg-white px-5 py-20 sm:px-8 lg:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#3B4275]">
            The everyday challenge
          </p>

          <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl lg:text-5xl">
            Teaching is your job.
            <span className="block text-slate-500">
              Managing fee records shouldn&apos;t take over your day.
            </span>
          </h2>

          <p className="mt-6 text-base leading-8 text-slate-600 sm:text-lg">
            When student records, invoices and payments are managed
            manually, even a small coaching setup can become difficult
            to organize.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {problems.map((problem) => {
            const Icon = problem.icon;

            return (
              <article
                key={problem.title}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 transition duration-300 hover:-translate-y-1 hover:border-[#3B4275]/25 hover:bg-white hover:shadow-xl hover:shadow-slate-200/50"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#3B4275]/10 text-[#3B4275]">
                  <Icon size={23} strokeWidth={1.8} />
                </div>

                <h3 className="mt-6 text-lg font-semibold text-[#0B1F3A]">
                  {problem.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {problem.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
