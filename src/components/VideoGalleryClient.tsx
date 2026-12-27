"use client";

import { useMemo, useState } from "react";
import { Film, Search } from "lucide-react";
import type { VideoWithEvent } from "@/types/database";
import { VideoEmbedCard } from "./VideoEmbedCard";
import { formatDate } from "@/lib/utils";

export function VideoGalleryClient({ videos }: { videos: VideoWithEvent[] }) {
  const [query, setQuery] = useState("");
  const [selectedEvent, setSelectedEvent] = useState("all");
  const [selectedYear, setSelectedYear] = useState("all");

  const eventOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const v of videos) map.set(v.event_id, v.event_title);
    return Array.from(map.entries());
  }, [videos]);

  const yearOptions = useMemo(() => {
    const set = new Set<string>();
    for (const v of videos) {
      const yr = new Date(v.event_date).getFullYear();
      if (!Number.isNaN(yr)) set.add(String(yr));
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [videos]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return videos.filter((v) => {
      if (selectedEvent !== "all" && v.event_id !== selectedEvent) return false;
      if (selectedYear !== "all") {
        const yr = String(new Date(v.event_date).getFullYear());
        if (yr !== selectedYear) return false;
      }
      if (q) {
        const hay = `${v.label} ${v.event_title} ${v.event_category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [videos, query, selectedEvent, selectedYear]);

  return (
    <div>
      <div className="glass-card rounded-2xl p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search videos, reels, or recordings..."
              className="w-full rounded-xl border border-white/10 bg-[#0B0F17] py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500/50 focus:outline-none"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={selectedEvent}
              onChange={(e) => setSelectedEvent(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-slate-100 focus:border-blue-500/50 focus:outline-none"
            >
              <option value="all">All Events</option>
              {eventOptions.map(([id, title]) => (
                <option key={id} value={id}>
                  {title}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-slate-100 focus:border-emerald-500/50 focus:outline-none"
            >
              <option value="all">All Years</option>
              {yearOptions.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-white/10 bg-[#111827]/40 p-12 text-center">
          <Film className="mx-auto h-8 w-8 text-slate-500" />
          <p className="mt-3 text-sm text-slate-300">No videos match your filter.</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((vid) => (
            <VideoEmbedCard
              key={vid.id}
              label={vid.label}
              videoUrl={vid.video_url}
              subtitle={`${vid.event_title} • ${formatDate(vid.event_date)}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

