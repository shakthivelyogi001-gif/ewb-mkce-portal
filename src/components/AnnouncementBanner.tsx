"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Sparkles, X } from "lucide-react";
import type { AnnouncementSetting } from "@/types/database";

export function AnnouncementBanner({ announcement }: { announcement: AnnouncementSetting }) {
  const pathname = usePathname();
  const [dismissed, setDismissed] = useState(false);

  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/login") ||
    !announcement.enabled ||
    !announcement.text ||
    dismissed
  ) {
    return null;
  }

  const isExternal = /^https?:\/\//.test(announcement.link_url || "");

  return (
    <div className="relative z-50 border-b border-emerald-500/20 bg-gradient-to-r from-emerald-950/80 via-[#0d1624] to-blue-950/80 text-xs sm:text-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
        <div className="flex min-w-0 flex-1 items-center justify-center gap-2.5 text-center sm:text-left">
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
            <Sparkles className="h-3 w-3" />
            {announcement.badge || "UPDATE"}
          </span>
          <p className="truncate text-slate-200">{announcement.text}</p>
          {announcement.link_url && announcement.link_label && (
            isExternal ? (
              <a
                href={announcement.link_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 font-medium text-emerald-400 transition-colors hover:text-emerald-300"
              >
                {announcement.link_label}
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            ) : (
              <Link
                href={announcement.link_url}
                className="inline-flex shrink-0 items-center gap-1 font-medium text-emerald-400 transition-colors hover:text-emerald-300"
              >
                {announcement.link_label}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )
          )}
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="rounded-md p-1 text-slate-400 transition-colors hover:bg-white/5 hover:text-slate-100"
          aria-label="Dismiss announcement"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

