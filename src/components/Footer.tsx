"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, MapPin, ShieldCheck } from "lucide-react";
import { Logo } from "./Logo";

const EXPLORE_LINKS = [
  { href: "/", label: "Home" },
  { href: "/events", label: "Events" },
  { href: "/videos", label: "Videos" },
  { href: "/team", label: "Team" },
];

const CONNECT_LINKS = [
  { href: "/verify", label: "Verify Certificate" },
  { href: "/join", label: "Join Us" },
  { href: "/feedback", label: "Feedback" },
];

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin") || pathname.startsWith("/login")) {
    return null;
  }

  return (
    <footer className="border-t border-white/10 bg-[#090d14]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Organization Identity & Address */}
          <div className="md:col-span-6">
            <Logo />
            <p className="mt-4 text-sm font-semibold text-slate-200">
              Engineers Without Borders (EWB) India — MKCE Chapter{" "}
              <span className="font-medium text-emerald-400">(AAROH Student Club)</span>
            </p>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-400">
              Empowering interdisciplinary student engineers to design sustainable,
              community-driven solutions across Karur and Tamil Nadu.
            </p>

            <div className="mt-6 space-y-3 text-sm text-slate-300">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span className="leading-relaxed">
                  M. Kumarasamy College of Engineering (Autonomous), Thalavapalayam,
                  Karur – 639 113, Tamil Nadu
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-blue-400" />
                <a
                  href="mailto:ewb.bearer@mkce.ac.in"
                  className="font-medium text-slate-200 transition-colors hover:text-emerald-400"
                >
                  ewb.bearer@mkce.ac.in
                </a>
              </div>
            </div>
          </div>

          {/* Navigation Column 1 */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-300">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex transition-colors duration-150 hover:text-emerald-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation Column 2 */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-300">
              Chapter Services
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              {CONNECT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex transition-colors duration-150 hover:text-emerald-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li className="pt-1">
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#111827]/80 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-all hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-300"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-blue-400" />
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/[0.08] pt-6 text-xs text-slate-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} Engineers Without Borders (EWB) India — MKCE
            Chapter (AAROH Student Club). All rights reserved.
          </p>
          <p className="text-slate-500">
            M. Kumarasamy College of Engineering (Autonomous), Karur
          </p>
        </div>
      </div>
    </footer>
  );
}
