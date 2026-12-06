import { ChevronDown } from "lucide-react";

const questions = [
  {
    question: "Who can use FeePing?",
    answer:
      "FeePing is designed for independent teachers, small coaching businesses and medium-sized educational institutes that want to organize student and fee records.",
  },
  {
    question: "Do I need technical knowledge to use FeePing?",
    answer:
      "No special technical knowledge is required. FeePing is designed around everyday tasks such as adding students, creating invoices, recording payments and generating receipts.",
  },
  {
    question: "Can I manage student fee invoices?",
    answer:
      "Yes. You can create and manage invoices with fee amounts and due dates, then keep track of their payment status.",
  },
  {
    question:
      "Can I record payments received in cash or through other methods?",
    answer:
      "FeePing supports manually recording payments you have received. You can maintain payment records and generate receipts for recorded payments.",
  },
  {
    question: "Can I generate payment receipts?",
    answer:
      "Yes. FeePing can generate digital receipts for recorded payments, helping you maintain a clear payment history.",
  },
  {
    question: "Does FeePing currently send automatic WhatsApp reminders?",
    answer:
      "Automated WhatsApp sending is not enabled in the initial release. The WhatsApp integration is planned as a separate phase, so we do not advertise it as an active feature.",
  },
  {
    question: "Can multiple people access an institute's workspace?",
    answer:
      "FeePing supports owner and admin roles. Access is managed within an organization's workspace.",
  },
];

export default function FAQSection() {
  return (
    <section id="faq" className="bg-white px-5 py-20 sm:px-8 lg:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#3B4275]">
            Frequently asked questions
          </p>

          <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl">
            Have questions?
            <span className="block text-slate-500">Start here.</span>
          </h2>

          <p className="mt-6 max-w-md text-base leading-8 text-slate-600">
            A few things you may want to know before getting started with
            FeePing.
          </p>
        </div>

        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {questions.map((item, index) => (
            <details
              key={item.question}
              className="group py-5"
              open={index === 0}
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-base font-semibold text-[#0B1F3A] marker:hidden">
                <span>{item.question}</span>

                <ChevronDown
                  size={19}
                  className="shrink-0 text-[#3B4275]/60 transition-transform duration-200 group-open:rotate-180"
                />
              </summary>

              <p className="max-w-2xl pt-4 pr-8 text-sm leading-7 text-slate-600">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
