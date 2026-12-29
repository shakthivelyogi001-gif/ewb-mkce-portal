import type { Metadata } from "next";
import { MessageSquarePlus } from "lucide-react";
import { FeedbackForm } from "@/components/FeedbackForm";
import { getEvents } from "@/lib/data";

export const metadata: Metadata = {
  title: "Feedback & Suggestions",
  description:
    "Rate past EWB India — MKCE Chapter events or submit sustainable community project ideas — with optional anonymous submission.",
};

export const dynamic = "force-dynamic";

export default async function FeedbackPage() {
  const events = await getEvents();
  const titles = events.map((ev) => ev.title);

  return (
    <div className="bg-grid-pattern min-h-[80vh]">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="animate-fade-up mb-10 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
            <MessageSquarePlus className="h-3.5 w-3.5" />
            Feedback & Suggestion Box
          </div>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Share Your Voice
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-300 sm:text-base">
            Rate past chapter events or pitch new sustainability ideas — with full support
            for anonymous submissions.
          </p>
        </div>

        <div className="animate-fade-up-delay-1">
          <FeedbackForm eventTitles={titles} />
        </div>
      </div>
    </div>
  );
}

