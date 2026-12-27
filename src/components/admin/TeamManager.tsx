"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { uploadFileToBucket } from "@/lib/supabase/storage";
import type { TeamMember } from "@/types/database";
import { getInitials } from "@/lib/utils";

interface TeamManagerProps {
  team: TeamMember[];
  onRefresh: () => Promise<void>;
  isDemo: boolean;
  setDemoTeam: React.Dispatch<React.SetStateAction<TeamMember[]>>;
}

export function TeamManager({
  team,
  onRefresh,
  isDemo,
  setDemoTeam,
}: TeamManagerProps) {
  const [editing, setEditing] = useState<TeamMember | null>(null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [bio, setBio] = useState("");
  const [email, setEmail] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [displayOrder, setDisplayOrder] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setCreating(true);
    setName("");
    setRole("");
    setBio("");
    setEmail("");
    setLinkedin("");
    setPhotoUrl("");
    setDisplayOrder(team.length + 1);
    setError(null);
  };

  const openEdit = (m: TeamMember) => {
    setCreating(false);
    setEditing(m);
    setName(m.name);
    setRole(m.role);
    setBio(m.bio || "");
    setEmail(m.email || "");
    setLinkedin(m.linkedin || "");
    setPhotoUrl(m.photo_url || "");
    setDisplayOrder(m.display_order);
    setError(null);
  };

  const handlePhotoUpload = async (file: File) => {
    if (isDemo) {
      setPhotoUrl(URL.createObjectURL(file));
      return;
    }
    const res = await uploadFileToBucket("team-photos", file, "bearers");
    if (res.error || !res.publicUrl) {
      setError(res.error || "Upload failed");
    } else {
      setPhotoUrl(res.publicUrl);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const payload = {
      name: name.trim(),
      role: role.trim(),
      bio: bio.trim(),
      email: email.trim() || null,
      linkedin: linkedin.trim() || null,
      photo_url: photoUrl.trim() || null,
      display_order: Number(displayOrder) || 1,
    };

    try {
      if (isDemo) {
        if (creating) {
          setDemoTeam((prev) =>
            [
              ...prev,
              {
                id: `team-${Date.now()}`,
                ...payload,
                updated_at: new Date().toISOString(),
              },
            ].sort((a, b) => a.display_order - b.display_order)
          );
        } else if (editing) {
          setDemoTeam((prev) =>
            prev
              .map((m) =>
                m.id === editing.id
                  ? { ...m, ...payload, updated_at: new Date().toISOString() }
                  : m
              )
              .sort((a, b) => a.display_order - b.display_order)
          );
        }
        setCreating(false);
        setEditing(null);
        return;
      }

      const supabase = createClient();
      if (!supabase) return;
      if (creating) {
        const { error: err } = await supabase.from("team_members").insert(payload);
        if (err) {
          setError(err.message);
          return;
        }
      } else if (editing) {
        const { error: err } = await supabase
          .from("team_members")
          .update(payload)
          .eq("id", editing.id);
        if (err) {
          setError(err.message);
          return;
        }
      }
      await onRefresh();
      setCreating(false);
      setEditing(null);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Remove this office bearer?")) return;
    if (isDemo) {
      setDemoTeam((prev) => prev.filter((m) => m.id !== id));
      return;
    }
    const supabase = createClient();
    if (!supabase) return;
    await supabase.from("team_members").delete().eq("id", id);
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Team Manager</h2>
          <p className="text-sm text-slate-400">
            Update office bearer profiles, display order, bios, links, and photos.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" />
          Add Member
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
          {error}
        </div>
      )}

      {(creating || editing) && (
        <form
          onSubmit={handleSave}
          className="glass-card space-y-4 rounded-3xl border border-emerald-500/30 p-6"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-white">
              {creating ? "Add Office Bearer" : `Edit: ${editing?.name}`}
            </h3>
            <button
              type="button"
              onClick={() => {
                setCreating(false);
                setEditing(null);
              }}
              className="rounded-lg p-1 text-slate-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Full Name *
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Role / Designation *
              </label>
              <input
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
                className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                LinkedIn URL
              </label>
              <input
                type="url"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Display Order
              </label>
              <input
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Photo URL or Upload
              </label>
              <div className="flex gap-2">
                <input
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  className="flex-1 rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2 text-xs text-white"
                />
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200">
                  <Upload className="h-3.5 w-3.5" />
                  Photo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handlePhotoUpload(f);
                    }}
                  />
                </label>
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Short Bio
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setCreating(false);
                setEditing(null);
              }}
              className="rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-emerald-500 px-5 py-2 text-sm font-semibold text-slate-950"
            >
              {saving ? "Saving..." : "Save Member"}
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {team.map((m) => (
          <div key={m.id} className="glass-card flex flex-col justify-between rounded-2xl p-5">
            <div className="flex items-start gap-3.5">
              {m.photo_url ? (
                <img
                  src={m.photo_url}
                  alt={m.name}
                  className="h-14 w-14 shrink-0 rounded-xl border border-white/10 object-cover object-top"
                />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 font-display text-sm font-bold text-emerald-300">
                  {getInitials(m.name)}
                </div>
              )}
              <div className="min-w-0">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                  #{m.display_order} • {m.role}
                </div>
                <h3 className="truncate font-display text-base font-bold text-white">
                  {m.name}
                </h3>
                <p className="mt-1 truncate text-xs text-slate-400">{m.email}</p>
              </div>
            </div>
            <div className="mt-4 flex justify-end gap-2 border-t border-white/[0.06] pt-3">
              <button
                type="button"
                onClick={() => openEdit(m)}
                className="inline-flex items-center gap-1 rounded-lg border border-blue-500/25 bg-blue-500/10 px-3 py-1.5 text-xs font-medium text-blue-300"
              >
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(m.id)}
                className="rounded-lg border border-red-500/25 bg-red-500/10 p-1.5 text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

