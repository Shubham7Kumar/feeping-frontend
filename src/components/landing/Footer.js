
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import BrandLogo from "@/components/brand/BrandLogo";

const productLinks = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Product preview", href: "#product-preview" },
  { label: "FAQs", href: "#faq" },
];

const accountLinks = [
  { label: "Create account", href: "/register" },
  { label: "Log in", href: "/login" },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white px-5 pb-8 pt-14 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 border-b border-slate-200 pb-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <BrandLogo
              variant="complete"
              size="xl"
            />

            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-600">
              Simple fee management for independent teachers and coaching
              institutes. Keep student records, invoices, payments and receipts
              organized.
            </p>

            <p className="mt-5 text-xs font-medium text-slate-400">
              Less administration. More time for teaching.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-950">
              Explore FeePing
            </h3>

            <ul className="mt-5 space-y-4">
              {productLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-600 transition hover:text-[#3B4275]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-950">
              Your account
            </h3>

            <ul className="mt-5 space-y-4">
              {accountLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center gap-1 text-sm text-slate-600 transition hover:text-[#3B4275]"
                  >
                    {link.label}
                    <ArrowUpRight size={13} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-7 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 FeePing. All rights reserved.</p>

          <Link
            href="#top"
            className="font-medium transition hover:text-[#3B4275]"
          >
            Back to top ↑
          </Link>
        </div>
      </div>
    </footer>
  );
}
