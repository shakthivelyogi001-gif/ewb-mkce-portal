"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Calendar, MapPin, Radio } from "lucide-react";
import type { EventRecord } from "@/types/database";
import { formatDate, safeUrl } from "@/lib/utils";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

function calcTimeLeft(targetIso: string): TimeLeft {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / 1000 / 60) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    expired: false,
  };
}

export function CountdownTimer({ event }: { event: EventRecord | null }) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    if (!event) return;
    setTimeLeft(calcTimeLeft(event.event_date));
    const timer = window.setInterval(() => {
      setTimeLeft(calcTimeLeft(event.event_date));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [event]);

  if (!event) {
    return (
      <div className="glass-card rounded-2xl p-6 text-center">
        <p className="text-sm font-medium text-slate-300">
          Next flagship event date will be announced soon.
        </p>
        <Link
          href="/events"
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-400 hover:text-emerald-300"
        >
          Browse past activities <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const units = [
    { label: "Days", value: timeLeft ? timeLeft.days : "--" },
    { label: "Hours", value: timeLeft ? timeLeft.hours : "--" },
    { label: "Minutes", value: timeLeft ? timeLeft.minutes : "--" },
    { label: "Seconds", value: timeLeft ? timeLeft.seconds : "--" },
  ];

  return (
    <div className="glass-card glow-emerald relative overflow-hidden rounded-2xl border border-emerald-500/25 p-5 sm:p-6">
      <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-emerald-500/10 blur-3xl" />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/12 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
          <Radio className="h-3.5 w-3.5 animate-pulse" />
          Next Upcoming Event
        </span>
        <span className="rounded-full border border-blue-500/25 bg-blue-500/10 px-2.5 py-0.5 text-[11px] font-medium text-blue-300">
          {event.category}
        </span>
      </div>

      <h3 className="mt-3 font-display text-lg font-bold text-white sm:text-xl">
        <Link href={`/events/${event.id}`} className="hover:text-emerald-300 transition-colors">
          {event.title}
        </Link>
      </h3>

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 text-emerald-400" />
          {formatDate(event.event_date, true)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-blue-400" />
          {event.venue}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-4 gap-2 sm:gap-2.5">
        {units.map((unit) => (
          <div
            key={unit.label}
            className="rounded-xl border border-white/10 bg-[#0B0F17]/90 px-1.5 py-2.5 text-center transition-colors hover:border-emerald-500/30 sm:px-2 sm:py-3"
          >
            <div className="font-display text-xl font-bold tabular-nums text-white sm:text-3xl">
              {typeof unit.value === "number"
                ? String(unit.value).padStart(2, "0")
                : unit.value}
            </div>
            <div className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-slate-400">
              {unit.label}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap gap-2.5">
        {event.registration_url ? (
          <a
            href={safeUrl(event.registration_url)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-all hover:from-emerald-400 hover:to-teal-400"
          >
            Register Now
            <ArrowUpRight className="h-4 w-4" />
          </a>
        ) : (
          <Link
            href={`/events/${event.id}`}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-all hover:from-emerald-400 hover:to-teal-400"
          >
            View Event Details
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        )}
        <Link
          href={`/events/${event.id}`}
          className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-white"
        >
          Details
        </Link>
      </div>
    </div>
  );
}

