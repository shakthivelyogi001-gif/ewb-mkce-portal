"use client";

import { useState } from "react";
import { Check, Mail, Phone, Trash2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { ApplicationStatus, RecruitmentApplication, UserRole } from "@/types/database";
import { formatDate } from "@/lib/utils";

interface RecruitmentInboxProps {
  applications: RecruitmentApplication[];
  role: UserRole | null;
  onRefresh: () => Promise<void>;
  isDemo: boolean;
  setDemoApplications: React.Dispatch<React.SetStateAction<RecruitmentApplication[]>>;
}

export function RecruitmentInbox({
  applications,
  role,
  onRefresh,
  isDemo,
  setDemoApplications,
}: RecruitmentInboxProps) {
  const [filter, setFilter] = useState<"all" | ApplicationStatus>("all");

  const filtered = applications.filter((a) => filter === "all" || a.status === filter);

  const updateStatus = async (id: string, status: ApplicationStatus) => {
    if (isDemo) {
      setDemoApplications((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status } : a))
      );
      return;
    }
    const supabase = createClient();
    if (!supabase) return;
    await supabase.from("recruitment_applications").update({ status }).eq("id", id);
    await onRefresh();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this application permanently?")) return;
    if (isDemo) {
      setDemoApplications((prev) => prev.filter((a) => a.id !== id));
      return;
    }
    const supabase = createClient();
    if (!supabase) return;
    await supabase.from("recruitment_applications").delete().eq("id", id);
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            Recruitment Inbox
          </h2>
          <p className="text-sm text-slate-400">
            Review, approve, or reject student membership applications.
          </p>
        </div>

        <div className="flex gap-1.5">
          {(["all", "pending", "approved", "rejected"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                filter === s
                  ? "bg-emerald-500 text-slate-950"
                  : "border border-white/10 bg-[#111827] text-slate-300"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center text-sm text-slate-400">
          No applications in this filter.
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((app) => (
            <div key={app.id} className="glass-card rounded-2xl p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-lg font-bold text-white">
                      {app.name}
                    </h3>
                    <span className="font-mono text-xs text-slate-400">
                      {app.reg_no}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                        app.status === "approved"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : app.status === "rejected"
                          ? "bg-red-500/20 text-red-300"
                          : "bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      {app.status}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-3 text-xs text-slate-400">
                    <span>
                      {app.department} • {app.year}
                    </span>
                    <a
                      href={`mailto:${app.email}`}
                      className="inline-flex items-center gap-1 hover:text-emerald-400"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      {app.email}
                    </a>
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5" />
                      {app.phone}
                    </span>
                    <span>Applied {formatDate(app.created_at)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateStatus(app.id, "approved")}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
                  >
                    <Check className="h-3.5 w-3.5" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => updateStatus(app.id, "rejected")}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/15 px-3 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/25"
                  >
                    <X className="h-3.5 w-3.5" /> Reject
                  </button>
                  {role === "super_admin" && (
                    <button
                      type="button"
                      onClick={() => handleDelete(app.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-500/15 hover:text-red-400"
                      title="Delete application"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-4 grid gap-3 border-t border-white/[0.06] pt-3 text-sm sm:grid-cols-2">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Interests
                  </div>
                  <p className="mt-1 text-slate-200">{app.interests}</p>
                </div>
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Why Join EWB
                  </div>
                  <p className="mt-1 text-slate-300">{app.reason}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

