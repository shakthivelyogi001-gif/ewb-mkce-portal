"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Calendar, Film, MapPin, Search, Trophy } from "lucide-react";
import type { EventCategory, EventRecord, EventStatus } from "@/types/database";
import { formatDate } from "@/lib/utils";

const CATEGORIES: Array<"All" | EventCategory> = [
  "All",
  "Workshop",
  "Hackathon",
  "Community Service",
  "Seminar",
  "Technical",
];

const STATUSES: Array<"all" | EventStatus> = ["all", "upcoming", "completed"];

export function EventsExplorer({ events }: { events: EventRecord[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | EventStatus>("all");
  const [category, setCategory] = useState<"All" | EventCategory>("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter((ev) => {
      if (status !== "all" && ev.status !== status) return false;
      if (category !== "All" && ev.category !== category) return false;
      if (q) {
        const hay = `${ev.title} ${ev.venue} ${ev.description} ${ev.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [events, query, status, category]);

  return (
    <div>
      {/* Filters Bar */}
      <div className="glass-card rounded-2xl p-4 sm:p-5">
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search events by title, venue, or keyword..."
              className="w-full rounded-xl border border-white/10 bg-[#0B0F17] py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500/50 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 lg:col-span-3">
            {STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatus(s)}
                className={`rounded-xl px-3 py-2 text-xs font-semibold capitalize transition-colors ${
                  status === s
                    ? "bg-emerald-500 text-slate-950"
                    : "border border-white/10 bg-[#0B0F17] text-slate-300 hover:text-white"
                }`}
              >
                {s === "all" ? "All Status" : s}
              </button>
            ))}
          </div>

          <div className="lg:col-span-4">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as "All" | EventCategory)}
              className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-slate-100 focus:border-blue-500/50 focus:outline-none"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "All" ? "All Categories" : cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <p className="mt-5 text-xs text-slate-400">
        Showing <strong className="text-slate-200">{filtered.length}</strong> of{" "}
        {events.length} events
      </p>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-white/10 bg-[#111827]/40 p-12 text-center">
          <p className="text-sm font-medium text-slate-300">
            No events match your current filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setStatus("all");
              setCategory("All");
            }}
            className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-300"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-5 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((event) => {
            const videoCount = event.event_videos?.length ?? 0;
            const prizeCount = event.event_prizes?.length ?? 0;

            return (
              <Link
                key={event.id}
                href={`/events/${event.id}`}
                className="glass-card group flex flex-col overflow-hidden rounded-2xl transition-all duration-200 hover:-translate-y-1 hover:border-emerald-500/40 hover:shadow-xl hover:shadow-emerald-950/25"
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
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider backdrop-blur-md ${
                        event.status === "upcoming"
                          ? "border border-emerald-400/40 bg-emerald-500/20 text-emerald-300"
                          : "border border-blue-400/30 bg-blue-500/20 text-blue-200"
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
                  <h2 className="font-display text-lg font-bold text-white transition-colors group-hover:text-emerald-300">
                    {event.title}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-sm text-slate-400">
                    {event.description}
                  </p>

                  <div className="mt-auto space-y-1.5 pt-4 text-xs text-slate-400">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                      <span>{formatDate(event.event_date, true)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-blue-400" />
                      <span className="truncate">{event.venue}</span>
                    </div>
                  </div>

                  {(videoCount > 0 || prizeCount > 0) && (
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-white/[0.06] pt-3 text-[11px]">
                      {videoCount > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-0.5 text-slate-300">
                          <Film className="h-3 w-3 text-emerald-400" />
                          {videoCount} Video{videoCount > 1 ? "s" : ""}
                        </span>
                      )}
                      {prizeCount > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-0.5 text-slate-300">
                          <Trophy className="h-3 w-3 text-amber-400" />
                          {prizeCount} Winner{prizeCount > 1 ? "s" : ""}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

