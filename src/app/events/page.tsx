import type { Metadata } from "next";
import { CalendarRange } from "lucide-react";
import { EventsExplorer } from "@/components/EventsExplorer";
import { getEvents } from "@/lib/data";

export const metadata: Metadata = {
  title: "Events & Activities",
  description:
    "Explore upcoming hackathons, workshops, seminars, and completed community engineering drives conducted by EWB India — MKCE Chapter.",
};

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const events = await getEvents();

  return (
    <div className="bg-grid-pattern min-h-[80vh]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="animate-fade-up mb-10 max-w-3xl">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
            <CalendarRange className="h-3.5 w-3.5" />
            Club Activities & Events Hub
          </div>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Events, Workshops & Field Drives
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-300 sm:text-base">
            Browse upcoming hackathons, hands-on engineering workshops, and completed
            community impact projects with photo galleries, video recordings, brochures,
            and QR codes.
          </p>
        </div>

        <div className="animate-fade-up-delay-1">
          <EventsExplorer events={events} />
        </div>
      </div>
    </div>
  );
}

