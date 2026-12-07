// layout.js is a Client Component because it uses authentication hooks and navigation state. Next.js still handles routing and shared layouts; React provides the interactive UI.

"use client";

// WHY: usePathname() needs a Suspense boundary with the current
// Next.js Cache Components / Partial Prefetching configuration.

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { useAuth } from "@/features/auth/context/auth-context";
import { getOrganizationSettings } from "@/features/settings/settings.api";
import { Button } from "@/components/ui/button";

import {
  CreditCard,
  FileText,
  LayoutDashboard,
  Settings,
  Users,
  Wallet,
  Building2,
  LogOut,
} from "lucide-react";
import BrandLogo from "@/components/brand/BrandLogo";

const navigation = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Students", href: "/dashboard/students", icon: Users },
  { label: "Invoices", href: "/dashboard/invoices", icon: FileText },
  {
    label: "Dues",
    href: "/dashboard/dues",
    icon: Wallet,
    roles: ["owner", "admin"],
  },
  { label: "Payments", href: "/dashboard/payments", icon: CreditCard },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

function getInitials(name) {
  return (
    name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "U"
  );
}

function DashboardLayoutContent({ children }) {
  const router = useRouter();
  const pathname = usePathname();

  const { user, status, signOut, refreshSession } = useAuth();

  const [logoutError, setLogoutError] = useState("");
  const [organizationName, setOrganizationName] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [status, router]);

  // Load the authenticated user's organization identity.
  useEffect(() => {
    if (status !== "authenticated") return;

    const controller = new AbortController();

    async function loadOrganization() {
      try {
        const data = await getOrganizationSettings({
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setOrganizationName(data.organization?.name || "");
        }
      } catch {
        // Keep the dashboard usable if organization details cannot load.
      }
    }

    loadOrganization();

    return () => controller.abort();
  }, [status]);

  async function handleLogout() {
    setLogoutError("");

    try {
      await signOut();
      router.replace("/login");
      router.refresh();
    } catch {
      setLogoutError("Logout failed. Please try again.");
    }
  }

  const isOverview = pathname === "/dashboard";
  const ownerName = user?.name || "FeePing User";
  const initials = getInitials(ownerName);

  function renderNavigation(isMobile = false) {
    return navigation
      .filter((item) => !item.roles || item.roles.includes(user?.role))
      .map((item) => {
        const Icon = item.icon;

        const isActive =
          item.href === "/dashboard"
            ? isOverview
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            } ${isMobile ? "shrink-0" : "w-full"}`}
          >
            <Icon size={18} strokeWidth={1.9} />
            {item.label}
          </Link>
        );
      });
  }

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r bg-card md:flex">
        <div className="border-b px-5 py-5">
          <div className="flex flex-col items-start gap-2">
            <BrandLogo
              variant="complete"
              size="lg"
              href="/dashboard"
              className="max-w-full"
            />

            <p className="text-xs font-medium tracking-wide text-muted-foreground">
              Smart fee management
            </p>
          </div>
        </div>

        {/* Organization identity */}
        <div className="border-b p-4">
          <div className="rounded-xl bg-muted/60 p-3">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <Building2 size={14} />
              ORGANIZATION
            </div>

            <p className="mt-2 truncate text-sm font-semibold text-foreground">
              {organizationName || "Your organization"}
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              FeePing workspace
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-4">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Workspace
          </p>

          {renderNavigation()}
        </nav>

        {/* Account section */}
        <div className="border-t p-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
              {initials}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{ownerName}</p>
              <p className="text-xs capitalize text-muted-foreground">
                {user?.role || "Member"}
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            className="mt-4 w-full justify-start gap-2"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            Sign out
          </Button>

          {logoutError && (
            <p role="alert" className="mt-2 text-xs text-destructive">
              {logoutError}
            </p>
          )}

          <p className="mt-4 text-center text-xs text-muted-foreground">
            Powered by FeePing
          </p>
        </div>
      </aside>

      {status === "loading" && (
        <div className="border-b bg-muted/40 px-4 py-2 text-sm text-muted-foreground">
          Checking your session...
        </div>
      )}

      {status === "error" && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 border-b border-destructive/30 bg-destructive/5 px-4 py-3"
        >
          <p className="text-sm text-destructive">
            Unable to verify your session.
          </p>

          <Button
            size="sm"
            variant="outline"
            onClick={() => refreshSession().catch(() => {})}
          >
            Retry
          </Button>
        </div>
      )}

      {/* Main application area */}
      <div className="md:pl-64">
        <header className="sticky top-0 z-20 border-b bg-card/95 shadow-sm backdrop-blur">
          {/* Mobile brand header */}
          <div className="flex min-h-16 items-center justify-between px-4 sm:px-6 md:hidden">
            <BrandLogo variant="complete" size="md" href="/dashboard" />

            <div className="flex items-center gap-2">
              <div className="hidden text-right sm:block">
                <p className="max-w-36 truncate text-sm font-semibold">
                  {ownerName}
                </p>
                <p className="text-xs capitalize text-muted-foreground">
                  {user?.role || "Member"}
                </p>
              </div>

              <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                {initials}
              </div>

              <Button
                variant="ghost"
                size="icon"
                aria-label="Sign out"
                onClick={handleLogout}
              >
                <LogOut size={18} />
              </Button>
            </div>
          </div>

          {/* Workspace header */}
          <div className="flex min-h-16 items-center justify-between gap-4 px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {isOverview ? "Workspace overview" : "FeePing workspace"}
              </p>

              <h1 className="truncate text-base font-semibold tracking-tight sm:text-lg">
                {organizationName || "Your organization"}
              </h1>
            </div>

            <div className="hidden items-center gap-3 md:flex">
              <div className="text-right">
                <p className="text-sm font-semibold">{ownerName}</p>
                <p className="text-xs capitalize text-muted-foreground">
                  {user?.role || "Member"}
                </p>
              </div>

              <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                {initials}
              </div>
            </div>
          </div>
        </header>

        {/* Mobile navigation */}
        <nav className="flex gap-1 overflow-x-auto border-b bg-card px-3 py-2 md:hidden">
          {renderNavigation(true)}
        </nav>

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center">
          <p className="text-sm text-muted-foreground">Loading dashboard...</p>
        </main>
      }
    >
      <DashboardLayoutContent>{children}</DashboardLayoutContent>
    </Suspense>
  );
}
