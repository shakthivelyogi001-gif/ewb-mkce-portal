"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Calendar, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import type { EventRecord } from "@/types/database";
import { formatDate } from "@/lib/utils";

export function FeaturedEventsCarousel({ events }: { events: EventRecord[] }) {
  const [startIdx, setStartIdx] = useState(0);

  if (!events.length) {
    return (
      <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center text-sm text-slate-400">
        Events will appear here once published from the Admin Panel.
      </div>
    );
  }

  const maxStart = Math.max(0, events.length - 3);
  const canScroll = events.length > 3;

  const visibleEvents = canScroll ? events.slice(startIdx, startIdx + 3) : events;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Featured & Recent Events
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Hackathons, field drives, technical workshops, and community builds at MKCE.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {canScroll && (
            <>
              <button
                type="button"
                onClick={() => setStartIdx((prev) => Math.max(0, prev - 1))}
                disabled={startIdx === 0}
                className="rounded-xl border border-white/10 bg-[#111827] p-2 text-slate-200 transition-colors hover:border-emerald-500/40 disabled:opacity-40"
                aria-label="Previous events"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setStartIdx((prev) => Math.min(maxStart, prev + 1))}
                disabled={startIdx >= maxStart}
                className="rounded-xl border border-white/10 bg-[#111827] p-2 text-slate-200 transition-colors hover:border-emerald-500/40 disabled:opacity-40"
                aria-label="Next events"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}
          <Link
            href="/events"
            className="hidden items-center gap-1.5 rounded-xl border border-white/10 bg-[#111827] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-emerald-500/40 hover:text-emerald-300 sm:inline-flex"
          >
            All Events
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {visibleEvents.map((event) => (
          <Link
            key={event.id}
            href={`/events/${event.id}`}
            className="glass-card group flex flex-col overflow-hidden rounded-2xl transition-all hover:-translate-y-1 hover:border-emerald-500/35"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0f172a]">
              {event.poster_url ? (
                <img
                  src={event.poster_url}
                  alt={event.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-950/60 to-blue-950/60 text-xs font-semibold uppercase tracking-widest text-slate-400">
                  EWB MKCE Event
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#111827] via-transparent to-transparent" />
              <div className="absolute left-3 top-3 flex gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                    event.status === "upcoming"
                      ? "border border-emerald-400/40 bg-emerald-500/20 text-emerald-300 backdrop-blur-md"
                      : "border border-blue-400/30 bg-blue-500/20 text-blue-200 backdrop-blur-md"
                  }`}
                >
                  {event.status}
                </span>
                <span className="rounded-full border border-white/15 bg-black/40 px-2.5 py-0.5 text-[10px] font-medium text-slate-200 backdrop-blur-md">
                  {event.category}
                </span>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-5">
              <h3 className="font-display text-lg font-bold text-white transition-colors group-hover:text-emerald-300">
                {event.title}
              </h3>
              <p className="mt-2 line-clamp-2 text-sm text-slate-400">
                {event.description}
              </p>

              <div className="mt-auto space-y-1.5 pt-4 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                  <span>{formatDate(event.event_date)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-blue-400" />
                  <span className="truncate">{event.venue}</span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

