
import {
  UserPlus,
  Users,
  FileText,
  Wallet,
  Receipt,
  ArrowDown,
} from "lucide-react";

const steps = [
  {
    number: "01",
    icon: UserPlus,
    title: "Create your account",
    description:
      "Sign up and set up your own FeePing workspace for your teaching business or institute.",
  },
  {
    number: "02",
    icon: Users,
    title: "Add your students",
    description:
      "Save student details and keep their information organized in one place.",
  },
  {
    number: "03",
    icon: FileText,
    title: "Create fee invoices",
    description:
      "Create an invoice for a student with the fee amount and due date.",
  },
  {
    number: "04",
    icon: Wallet,
    title: "Record payments",
    description:
      "When you receive a payment, record it and keep track of the remaining balance.",
  },
  {
    number: "05",
    icon: Receipt,
    title: "Generate receipts",
    description:
      "Generate a receipt for recorded payments and maintain a clear payment history.",
  },
];

export default function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="bg-white px-5 py-20 sm:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#3B4275]">
            Simple from the beginning
          </p>

          <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl lg:text-5xl">
            From student details to payment receipts.
            <span className="block text-slate-500">
              Everything has a clear place.
            </span>
          </h2>

          <p className="mt-6 text-base leading-8 text-slate-600 sm:text-lg">
            You don&apos;t need complicated software or technical
            knowledge. Follow a straightforward process to organize
            your fee records.
          </p>
        </div>

        <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <div key={step.number} className="relative">
                <div className="flex items-center justify-between lg:block">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#3B4275]/10 text-[#3B4275]">
                    <Icon size={25} strokeWidth={1.8} />
                  </div>

                  <span className="text-sm font-semibold tracking-widest text-slate-300 lg:mt-5 lg:block">
                    STEP {step.number}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-semibold text-[#0B1F3A]">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {step.description}
                </p>

                {index !== steps.length - 1 && (
                  <div className="absolute -right-5 top-5 hidden text-[#3B4275]/30 lg:block">
                    <ArrowDown
                      size={18}
                      className="-rotate-90"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-14 rounded-2xl border border-[#3B4275]/15 bg-[#3B4275]/5 px-6 py-5 text-center">
          <p className="text-sm leading-7 text-slate-700">
            <span className="font-semibold text-[#0B1F3A]">
              Your workflow, made simpler.
            </span>{" "}
            You stay in control of the fee records and payments you
            manage.
          </p>
        </div>
      </div>
    </section>
  );
}
