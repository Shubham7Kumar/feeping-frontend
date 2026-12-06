import Link from "next/link";
import { ArrowUpRight, Menu } from "lucide-react";

import BrandLogo from "@/components/brand/BrandLogo";

const navigation = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Who it's for", href: "#who-its-for" },
  { label: "About", href: "#about" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
        {/* Brand */}
        <BrandLogo
          variant="complete"
          size="lg"
          priority
          className="max-w-[190px] sm:max-w-none"
        />

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-8 lg:flex">
          {navigation.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="text-sm font-medium text-slate-600 transition-colors hover:text-[#3B4275]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/login"
            className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
          >
            Log in
          </Link>

          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-300/40 transition-all hover:-translate-y-0.5 hover:bg-[#142E4D]"
          >
            Get started
            <ArrowUpRight size={16} />
          </Link>
        </div>

        {/* Mobile navigation */}
        <details className="group relative lg:hidden">
          <summary
            aria-label="Open navigation menu"
            className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-xl border border-slate-200 text-slate-700 [&::-webkit-details-marker]:hidden"
          >
            <Menu size={21} />
          </summary>

          <div className="absolute right-0 top-14 w-[min(280px,calc(100vw-40px))] rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
            <nav className="flex flex-col">
              {navigation.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="rounded-lg px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  {item.label}
                </Link>
              ))}

              <div className="my-2 border-t border-slate-100" />

              <Link
                href="/login"
                className="rounded-lg px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Log in
              </Link>

              <Link
                href="/register"
                className="mt-1 rounded-lg bg-[#0B1F3A] px-4 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-[#142E4D]"
              >
                Get started
              </Link>
            </nav>
          </div>
        </details>
      </div>
    </header>
  );
}
