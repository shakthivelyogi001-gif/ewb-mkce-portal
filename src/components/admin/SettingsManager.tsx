"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { SiteSettingsBundle } from "@/types/database";

interface SettingsManagerProps {
  settings: SiteSettingsBundle;
  onRefresh: () => Promise<void>;
  isDemo: boolean;
  setDemoSettings: React.Dispatch<React.SetStateAction<SiteSettingsBundle>>;
}

export function SettingsManager({
  settings,
  onRefresh,
  isDemo,
  setDemoSettings,
}: SettingsManagerProps) {
  const [impact, setImpact] = useState(settings.impact_stats);
  const [announcement, setAnnouncement] = useState(settings.announcement);
  const [publicBudget, setPublicBudget] = useState(settings.public_budget);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    setErr(null);

    try {
      if (isDemo) {
        setDemoSettings({
          impact_stats: impact,
          announcement,
          public_budget: publicBudget,
        });
        setMsg("Site settings updated (Demo Mode).");
        return;
      }

      const supabase = createClient();
      if (!supabase) return;

      const updates: Array<{ key: string; value: Record<string, unknown> }> = [
        { key: "impact_stats", value: impact as unknown as Record<string, unknown> },
        { key: "announcement", value: announcement as unknown as Record<string, unknown> },
        { key: "public_budget", value: publicBudget as unknown as Record<string, unknown> },
      ];

      for (const u of updates) {
        const { error } = await supabase
          .from("site_settings")
          .upsert(u, { onConflict: "key" });
        if (error) {
          setErr(error.message);
          return;
        }
      }

      setMsg("Live site settings saved successfully.");
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Site Settings</h2>
          <p className="text-sm text-slate-400">
            Update animated Impact Counter metrics, announcement banner, and budget
            transparency live.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save All Settings"}
        </button>
      </div>

      {msg && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-200">
          {msg}
        </div>
      )}
      {err && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
          {err}
        </div>
      )}

      {/* Impact Stats */}
      <div className="glass-card rounded-2xl p-6">
        <h3 className="font-display text-lg font-bold text-white">
          Social Impact Counters
        </h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { key: "students_impacted", label: "Students Impacted" },
            { key: "events_conducted", label: "Events Conducted" },
            { key: "community_projects", label: "Community Projects" },
            { key: "villages_reached", label: "Villages Reached" },
          ].map((field) => (
            <div key={field.key}>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                {field.label}
              </label>
              <input
                type="number"
                min={0}
                value={impact[field.key as keyof typeof impact]}
                onChange={(e) =>
                  setImpact((prev) => ({
                    ...prev,
                    [field.key]: Number(e.target.value) || 0,
                  }))
                }
                className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Announcement Banner */}
      <div className="glass-card space-y-4 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-white">
            Top Announcement Banner
          </h3>
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-300">
            <input
              type="checkbox"
              checked={announcement.enabled}
              onChange={(e) =>
                setAnnouncement((prev) => ({ ...prev, enabled: e.target.checked }))
              }
              className="h-4 w-4 accent-emerald-500"
            />
            Enabled
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">
              Badge Text
            </label>
            <input
              value={announcement.badge}
              onChange={(e) =>
                setAnnouncement((prev) => ({ ...prev, badge: e.target.value }))
              }
              className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">
              Link Label
            </label>
            <input
              value={announcement.link_label}
              onChange={(e) =>
                setAnnouncement((prev) => ({ ...prev, link_label: e.target.value }))
              }
              className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">
              Link URL
            </label>
            <input
              value={announcement.link_url}
              onChange={(e) =>
                setAnnouncement((prev) => ({ ...prev, link_url: e.target.value }))
              }
              className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="mb-1 block text-xs font-semibold text-slate-300">
              Announcement Message
            </label>
            <input
              value={announcement.text}
              onChange={(e) =>
                setAnnouncement((prev) => ({ ...prev, text: e.target.value }))
              }
              className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2 text-sm text-white"
            />
          </div>
        </div>
      </div>

      {/* Public Budget Toggle */}
      <div className="glass-card space-y-3 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg font-bold text-white">
              Public Budget Transparency
            </h3>
            <p className="text-xs text-slate-400">
              Shows aggregated income/expense totals on the Home Page without exposing
              private bill receipts.
            </p>
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-300">
            <input
              type="checkbox"
              checked={publicBudget.visible}
              onChange={(e) =>
                setPublicBudget((prev) => ({ ...prev, visible: e.target.checked }))
              }
              className="h-4 w-4 accent-emerald-500"
            />
            Visible on Home
          </label>
        </div>
        <input
          value={publicBudget.note}
          onChange={(e) =>
            setPublicBudget((prev) => ({ ...prev, note: e.target.value }))
          }
          placeholder="Transparency note shown below the heading"
          className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2 text-sm text-white"
        />
      </div>
    </form>
  );
}
