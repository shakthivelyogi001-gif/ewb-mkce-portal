"use client";

import { useState } from "react";
import { CheckCircle2, Send, Star } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export function FeedbackForm({ eventTitles }: { eventTitles: string[] }) {
  const [eventName, setEventName] = useState(eventTitles[0] ?? "New Event / Project Idea");
  const [rating, setRating] = useState<number>(5);
  const [message, setMessage] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitterName, setSubmitterName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [demoNotice, setDemoNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (message.trim().length < 10) {
      setError("Please share at least 10 characters of feedback or your idea.");
      return;
    }

    setSubmitting(true);
    try {
      if (!isSupabaseConfigured()) {
        setDemoNotice(true);
        setSubmitted(true);
        setMessage("");
        setSubmitterName("");
        return;
      }

      const supabase = createClient();
      if (!supabase) {
        setError("Database client unavailable.");
        return;
      }

      const { error: insertError } = await supabase.from("feedback").insert({
        event_name: eventName,
        rating,
        message: message.trim(),
        is_anonymous: isAnonymous,
        submitter_name: isAnonymous ? null : submitterName.trim() || null,
        status: "unread",
      });

      if (insertError) {
        setError(insertError.message);
        return;
      }

      setSubmitted(true);
      setMessage("");
      setSubmitterName("");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="glass-card rounded-3xl border border-emerald-500/35 p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
        <h2 className="mt-4 font-display text-2xl font-bold text-white">
          Thank You for Sharing!
        </h2>
        <p className="mt-2 text-sm text-slate-300">
          Your feedback helps EWB India — MKCE Chapter design stronger workshops and
          higher-impact community projects.
        </p>
        {demoNotice && (
          <p className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
            Demo mode: Connect your Supabase credentials in <code>.env.local</code> to
            save feedback entries live.
          </p>
        )}
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-6 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white hover:border-emerald-500/40"
        >
          Send More Feedback
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="glass-card space-y-5 rounded-3xl p-6 sm:p-8">
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
          {error}
        </div>
      )}

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-slate-300">
          Event / Topic
        </label>
        <select
          value={eventName}
          onChange={(e) => setEventName(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-4 py-2.5 text-sm text-white focus:border-emerald-500/50 focus:outline-none"
        >
          <option value="New Event / Project Idea">New Event / Project Idea</option>
          <option value="General Chapter Feedback">General Chapter Feedback</option>
          {eventTitles.map((title) => (
            <option key={title} value={title}>
              {title}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-2 block text-xs font-semibold text-slate-300">
          Rating
        </label>
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              className="rounded-lg p-1.5 transition-transform hover:scale-110"
              aria-label={`Rate ${star} stars`}
            >
              <Star
                className={`h-7 w-7 ${
                  star <= rating
                    ? "fill-amber-400 text-amber-400"
                    : "text-slate-600"
                }`}
              />
            </button>
          ))}
          <span className="ml-2 text-xs font-medium text-slate-400">
            {rating} / 5
          </span>
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-slate-300">
          Your Feedback or Project Suggestion *
        </label>
        <textarea
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="What worked well? What workshop or rural project should EWB MKCE run next?"
          className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500/50 focus:outline-none"
          required
        />
      </div>

      <div className="rounded-2xl border border-white/[0.08] bg-[#0B0F17]/60 p-4">
        <label className="flex cursor-pointer items-center justify-between gap-4">
          <div>
            <span className="text-sm font-semibold text-white">Submit Anonymously</span>
            <p className="text-xs text-slate-400">
              Hide your name from office bearers reviewing this entry.
            </p>
          </div>
          <input
            type="checkbox"
            checked={isAnonymous}
            onChange={(e) => setIsAnonymous(e.target.checked)}
            className="h-5 w-5 rounded border-white/20 accent-emerald-500"
          />
        </label>

        {!isAnonymous && (
          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Your Name & Department (Optional)
            </label>
            <input
              value={submitterName}
              onChange={(e) => setSubmitterName(e.target.value)}
              placeholder="e.g., Karthik S (Mechanical)"
              className="w-full rounded-xl border border-white/10 bg-[#111827] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500/50 focus:outline-none"
            />
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-emerald-500 px-6 py-3.5 text-sm font-semibold text-white transition-all hover:opacity-95 disabled:opacity-60"
      >
        <Send className="h-4 w-4" />
        {submitting ? "Sending..." : "Submit Feedback"}
      </button>
    </form>
  );
}

