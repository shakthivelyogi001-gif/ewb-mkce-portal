"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, MapPin, Shield } from "lucide-react";
import { Logo } from "./Logo";

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="border-t border-white/[0.08] bg-[#090d14]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
              Engineers Without Borders (EWB) India — M. Kumarasamy College of
              Engineering (MKCE) Student Chapter. Engineering sustainable,
              community-driven solutions across Karur and Tamil Nadu.
            </p>
            <div className="mt-5 flex flex-col gap-2 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                <span>Thalavapalayam, Karur — 639113, Tamil Nadu, India</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-blue-400" />
                <a
                  href="mailto:ewb@mkce.ac.in"
                  className="transition-colors hover:text-slate-200"
                >
                  ewb@mkce.ac.in
                </a>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <Link href="/events" className="hover:text-emerald-400 transition-colors">
                  Events & Activities
                </Link>
              </li>
              <li>
                <Link href="/videos" className="hover:text-emerald-400 transition-colors">
                  Video Gallery
                </Link>
              </li>
              <li>
                <Link href="/team" className="hover:text-emerald-400 transition-colors">
                  Office Bearers
                </Link>
              </li>
              <li>
                <Link href="/verify" className="hover:text-emerald-400 transition-colors">
                  Verify Certificate
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Get Involved
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <Link href="/join" className="hover:text-emerald-400 transition-colors">
                  Join EWB MKCE
                </Link>
              </li>
              <li>
                <Link href="/feedback" className="hover:text-emerald-400 transition-colors">
                  Feedback & Ideas
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 hover:text-blue-400 transition-colors"
                >
                  <Shield className="h-3.5 w-3.5" />
                  Office Bearer Login
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/[0.06] pt-6 text-xs text-slate-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} EWB India — MKCE Student Chapter. All rights reserved.
          </p>
          <p>Built with Next.js, Tailwind CSS & Supabase</p>
        </div>
      </div>
    </footer>
  );
}

