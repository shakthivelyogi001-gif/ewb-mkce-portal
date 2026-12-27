"use client";

import { CheckCircle2, EyeOff, Star, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { FeedbackEntry, UserRole } from "@/types/database";
import { formatDate } from "@/lib/utils";

interface FeedbackViewerProps {
  feedback: FeedbackEntry[];
  role: UserRole | null;
  onRefresh: () => Promise<void>;
  isDemo: boolean;
  setDemoFeedback: React.Dispatch<React.SetStateAction<FeedbackEntry[]>>;
}

export function FeedbackViewer({
  feedback,
  role,
  onRefresh,
  isDemo,
  setDemoFeedback,
}: FeedbackViewerProps) {
  const markReviewed = async (id: string) => {
    if (isDemo) {
      setDemoFeedback((prev) =>
        prev.map((f) => (f.id === id ? { ...f, status: "reviewed" } : f))
      );
      return;
    }
    const supabase = createClient();
    if (!supabase) return;
    await supabase.from("feedback").update({ status: "reviewed" }).eq("id", id);
    await onRefresh();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this feedback entry?")) return;
    if (isDemo) {
      setDemoFeedback((prev) => prev.filter((f) => f.id !== id));
      return;
    }
    const supabase = createClient();
    if (!supabase) return;
    await supabase.from("feedback").delete().eq("id", id);
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">
          Feedback & Suggestions
        </h2>
        <p className="text-sm text-slate-400">
          Student ratings and community project ideas submitted through the public box.
        </p>
      </div>

      {feedback.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center text-sm text-slate-400">
          No feedback submissions yet.
        </div>
      ) : (
        <div className="grid gap-4">
          {feedback.map((item) => (
            <div
              key={item.id}
              className={`glass-card rounded-2xl p-5 ${
                item.status === "unread" ? "border-blue-500/30" : ""
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-base font-bold text-white">
                      {item.event_name}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        item.status === "unread"
                          ? "bg-blue-500/20 text-blue-300"
                          : "bg-emerald-500/15 text-emerald-300"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                    {item.is_anonymous ? (
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <EyeOff className="h-3.5 w-3.5" /> Anonymous
                      </span>
                    ) : (
                      <span>{item.submitter_name || "Student"}</span>
                    )}
                    {item.rating && (
                      <span className="inline-flex items-center gap-1 text-amber-300">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {item.rating}/5
                      </span>
                    )}
                    <span>{formatDate(item.created_at)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {item.status === "unread" && (
                    <button
                      type="button"
                      onClick={() => markReviewed(item.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Mark Reviewed
                    </button>
                  )}
                  {role === "super_admin" && (
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-500/15 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-200">
                {item.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

