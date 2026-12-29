"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, ShieldCheck, X } from "lucide-react";
import { Logo } from "./Logo";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/events", label: "Events" },
  { href: "/videos", label: "Videos" },
  { href: "/team", label: "Team" },
  { href: "/verify", label: "Verify" },
  { href: "/join", label: "Join" },
  { href: "/feedback", label: "Feedback" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close mobile menu on route change or Escape key
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  // Hide global public navbar on admin & full-screen login portal
  if (pathname.startsWith("/admin") || pathname.startsWith("/login")) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B0F17]/82 backdrop-blur-xl transition-colors supports-[backdrop-filter]:bg-[#0B0F17]/75">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="shrink-0 rounded-xl transition-opacity hover:opacity-90 focus-visible:outline-none"
        >
          <Logo />
        </Link>

        <nav
          className="hidden items-center gap-1 rounded-2xl border border-white/[0.06] bg-[#111827]/55 p-1 md:flex"
          aria-label="Main navigation"
        >
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-xl px-3.5 py-1.5 text-sm font-medium transition-all duration-200",
                  active
                    ? "bg-emerald-500/15 text-emerald-300 shadow-[inset_0_0_0_1px_rgba(16,185,129,0.28)]"
                    : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-3 md:flex">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#111827]/90 px-3.5 py-2 text-xs font-semibold text-slate-100 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500/45 hover:bg-emerald-500/12 hover:text-emerald-300"
          >
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            Admin Portal
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#111827]/90 text-slate-200 transition-colors hover:border-emerald-500/40 hover:text-white md:hidden"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <div
        id="mobile-nav-drawer"
        className={cn(
          "overflow-hidden border-t border-white/10 bg-[#0B0F17]/95 backdrop-blur-xl transition-all duration-200 ease-out md:hidden",
          mobileOpen ? "max-h-[480px] opacity-100" : "max-h-0 border-t-transparent opacity-0 pointer-events-none"
        )}
      >
        <nav className="flex flex-col gap-1 px-4 py-4" aria-label="Mobile navigation">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                  active
                    ? "border border-emerald-500/25 bg-emerald-500/15 text-emerald-300"
                    : "border border-transparent text-slate-200 hover:bg-white/[0.06] hover:text-white"
                )}
              >
                <span>{link.label}</span>
                {active && <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />}
              </Link>
            );
          })}
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-4 py-3 text-sm font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/20"
          >
            <ShieldCheck className="h-4 w-4" />
            Admin Portal
          </Link>
        </nav>
      </div>
    </header>
  );
}
