"use client";

import { useState } from "react";
import {
  Calendar,
  ExternalLink,
  FileText,
  Film,
  Image as ImageIcon,
  Pencil,
  Plus,
  QrCode,
  Trash2,
  Trophy,
  Upload,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { uploadFileToBucket } from "@/lib/supabase/storage";
import type { EventCategory, EventRecord, EventStatus } from "@/types/database";
import { formatDate } from "@/lib/utils";
import { EventQrCode } from "@/components/EventQrCode";

interface EventsManagerProps {
  events: EventRecord[];
  onRefresh: () => Promise<void>;
  isDemo: boolean;
  setDemoEvents: React.Dispatch<React.SetStateAction<EventRecord[]>>;
}

interface DraftVideo {
  label: string;
  video_url: string;
}

interface DraftPrize {
  position: string;
  winner_name: string;
  department: string;
}

const CATEGORIES: EventCategory[] = [
  "Workshop",
  "Hackathon",
  "Community Service",
  "Seminar",
  "Technical",
];

function toDatetimeLocal(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function EventsManager({
  events,
  onRefresh,
  isDemo,
  setDemoEvents,
}: EventsManagerProps) {
  const [editing, setEditing] = useState<EventRecord | null>(null);
  const [creating, setCreating] = useState(false);
  const [qrEvent, setQrEvent] = useState<EventRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<EventCategory>("Workshop");
  const [eventDate, setEventDate] = useState("");
  const [venue, setVenue] = useState("");
  const [status, setStatus] = useState<EventStatus>("upcoming");
  const [description, setDescription] = useState("");
  const [registrationUrl, setRegistrationUrl] = useState("");
  const [posterUrl, setPosterUrl] = useState("");
  const [brochureUrl, setBrochureUrl] = useState("");
  const [videos, setVideos] = useState<DraftVideo[]>([]);
  const [prizes, setPrizes] = useState<DraftPrize[]>([]);
  const [newGalleryCaption, setNewGalleryCaption] = useState("");
  const [uploading, setUploading] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setCreating(true);
    setTitle("");
    setCategory("Workshop");
    setEventDate(toDatetimeLocal(new Date(Date.now() + 7 * 86400000).toISOString()));
    setVenue("MKCE Main Auditorium, Karur");
    setStatus("upcoming");
    setDescription("");
    setRegistrationUrl("");
    setPosterUrl("");
    setBrochureUrl("");
    setVideos([]);
    setPrizes([]);
    setError(null);
    setMessage(null);
  };

  const openEdit = (ev: EventRecord) => {
    setCreating(false);
    setEditing(ev);
    setTitle(ev.title);
    setCategory(ev.category);
    setEventDate(toDatetimeLocal(ev.event_date));
    setVenue(ev.venue);
    setStatus(ev.status);
    setDescription(ev.description);
    setRegistrationUrl(ev.registration_url || "");
    setPosterUrl(ev.poster_url || "");
    setBrochureUrl(ev.brochure_url || "");
    setVideos(
      (ev.event_videos ?? []).map((v) => ({ label: v.label, video_url: v.video_url }))
    );
    setPrizes(
      (ev.event_prizes ?? []).map((p) => ({
        position: p.position,
        winner_name: p.winner_name,
        department: p.department,
      }))
    );
    setError(null);
    setMessage(null);
  };

  const closeForm = () => {
    setEditing(null);
    setCreating(false);
  };

  const handlePosterUpload = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      if (isDemo) {
        setPosterUrl(URL.createObjectURL(file));
        return;
      }
      const res = await uploadFileToBucket("event-media", file, "posters");
      if (res.error || !res.publicUrl) {
        setError(res.error || "Poster upload failed");
      } else {
        setPosterUrl(res.publicUrl);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleBrochureUpload = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      if (isDemo) {
        setBrochureUrl(URL.createObjectURL(file));
        return;
      }
      const res = await uploadFileToBucket("brochures", file, "events");
      if (res.error || !res.publicUrl) {
        setError(res.error || "Brochure PDF upload failed");
      } else {
        setBrochureUrl(res.publicUrl);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleGalleryUpload = async (file: File) => {
    if (!editing) return;
    setUploading(true);
    setError(null);
    try {
      if (isDemo) {
        const fakePhoto = {
          id: `ph-${Date.now()}`,
          event_id: editing.id,
          image_url: URL.createObjectURL(file),
          caption: newGalleryCaption.trim() || file.name,
        };
        setDemoEvents((prev) =>
          prev.map((ev) =>
            ev.id === editing.id
              ? { ...ev, event_photos: [...(ev.event_photos ?? []), fakePhoto] }
              : ev
          )
        );
        setEditing((prev) =>
          prev
            ? { ...prev, event_photos: [...(prev.event_photos ?? []), fakePhoto] }
            : null
        );
        setNewGalleryCaption("");
        return;
      }

      const res = await uploadFileToBucket("event-media", file, `gallery/${editing.id}`);
      if (res.error || !res.publicUrl) {
        setError(res.error || "Gallery upload failed");
        return;
      }
      const supabase = createClient();
      if (!supabase) return;
      const { error: dbErr } = await supabase.from("event_photos").insert({
        event_id: editing.id,
        image_url: res.publicUrl,
        caption: newGalleryCaption.trim(),
      });
      if (dbErr) {
        setError(dbErr.message);
      } else {
        setNewGalleryCaption("");
        setMessage("Photo added to gallery.");
        await onRefresh();
      }
    } finally {
      setUploading(false);
    }
  };

  const handleDeletePhoto = async (photoId: string) => {
    if (!editing) return;
    if (isDemo) {
      setDemoEvents((prev) =>
        prev.map((ev) =>
          ev.id === editing.id
            ? {
                ...ev,
                event_photos: (ev.event_photos ?? []).filter((p) => p.id !== photoId),
              }
            : ev
        )
      );
      setEditing((prev) =>
        prev
          ? {
              ...prev,
              event_photos: (prev.event_photos ?? []).filter((p) => p.id !== photoId),
            }
          : null
      );
      return;
    }

    const supabase = createClient();
    if (!supabase) return;
    await supabase.from("event_photos").delete().eq("id", photoId);
    await onRefresh();
    setEditing((prev) =>
      prev
        ? {
            ...prev,
            event_photos: (prev.event_photos ?? []).filter((p) => p.id !== photoId),
          }
        : null
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setSaving(true);

    const payload = {
      title: title.trim(),
      category,
      event_date: new Date(eventDate).toISOString(),
      venue: venue.trim(),
      status,
      description: description.trim(),
      registration_url: registrationUrl.trim() || null,
      poster_url: posterUrl.trim() || null,
      brochure_url: brochureUrl.trim() || null,
    };

    try {
      if (isDemo) {
        const cleanVideos = videos.filter((v) => v.label.trim() && v.video_url.trim());
        const cleanPrizes = prizes.filter(
          (p) => p.position.trim() && p.winner_name.trim()
        );
        if (creating) {
          const newId = `demo-${Date.now()}`;
          const newRec: EventRecord = {
            id: newId,
            ...payload,
            created_at: new Date().toISOString(),
            event_photos: [],
            event_videos: cleanVideos.map((v, i) => ({
              id: `vid-${Date.now()}-${i}`,
              event_id: newId,
              ...v,
            })),
            event_prizes: cleanPrizes.map((p, i) => ({
              id: `pr-${Date.now()}-${i}`,
              event_id: newId,
              ...p,
            })),
          };
          setDemoEvents((prev) => [newRec, ...prev]);
        } else if (editing) {
          setDemoEvents((prev) =>
            prev.map((ev) =>
              ev.id === editing.id
                ? {
                    ...ev,
                    ...payload,
                    event_videos: cleanVideos.map((v, i) => ({
                      id: `vid-${Date.now()}-${i}`,
                      event_id: ev.id,
                      ...v,
                    })),
                    event_prizes: cleanPrizes.map((p, i) => ({
                      id: `pr-${Date.now()}-${i}`,
                      event_id: ev.id,
                      ...p,
                    })),
                  }
                : ev
            )
          );
        }
        setMessage("Saved event (Demo Mode).");
        closeForm();
        return;
      }

      const supabase = createClient();
      if (!supabase) return;

      let targetEventId = editing?.id || "";

      if (creating) {
        const { data, error: insErr } = await supabase
          .from("events")
          .insert(payload)
          .select("id")
          .single();
        if (insErr || !data) {
          setError(insErr?.message || "Could not create event.");
          return;
        }
        targetEventId = data.id;
      } else if (editing) {
        const { error: updErr } = await supabase
          .from("events")
          .update(payload)
          .eq("id", editing.id);
        if (updErr) {
          setError(updErr.message);
          return;
        }
      }

      // Sync video links
      await supabase.from("event_videos").delete().eq("event_id", targetEventId);
      const cleanVideos = videos
        .filter((v) => v.label.trim() && v.video_url.trim())
        .map((v) => ({
          event_id: targetEventId,
          label: v.label.trim(),
          video_url: v.video_url.trim(),
        }));
      if (cleanVideos.length > 0) {
        await supabase.from("event_videos").insert(cleanVideos);
      }

      // Sync prizes
      await supabase.from("event_prizes").delete().eq("event_id", targetEventId);
      const cleanPrizes = prizes
        .filter((p) => p.position.trim() && p.winner_name.trim())
        .map((p) => ({
          event_id: targetEventId,
          position: p.position.trim(),
          winner_name: p.winner_name.trim(),
          department: p.department.trim() || "MKCE",
        }));
      if (cleanPrizes.length > 0) {
        await supabase.from("event_prizes").insert(cleanPrizes);
      }

      setMessage(creating ? "Event created successfully." : "Event updated successfully.");
      await onRefresh();
      closeForm();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this event along with its gallery, videos, and prizes?")) {
      return;
    }
    if (isDemo) {
      setDemoEvents((prev) => prev.filter((ev) => ev.id !== id));
      return;
    }
    const supabase = createClient();
    if (!supabase) return;
    const { error: delErr } = await supabase.from("events").delete().eq("id", id);
    if (delErr) {
      setError(delErr.message);
      return;
    }
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Event Manager</h2>
          <p className="text-sm text-slate-400">
            Create events, upload posters/galleries/PDF brochures, attach videos, prizes,
            and download QR codes.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" />
          New Event
        </button>
      </div>

      {message && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-200">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
          {error}
        </div>
      )}

      {/* Create / Edit Drawer Form */}
      {(creating || editing) && (
        <form
          onSubmit={handleSave}
          className="glass-card space-y-6 rounded-3xl border border-emerald-500/30 p-6"
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
            <h3 className="font-display text-lg font-bold text-white">
              {creating ? "Create New Event" : `Edit: ${editing?.title}`}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Event Title *
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-white focus:border-emerald-500/50 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EventCategory)}
                className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as EventStatus)}
                className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-white"
              >
                <option value="upcoming">Upcoming</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Date & Time *
              </label>
              <input
                type="datetime-local"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                required
                className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Venue *
              </label>
              <input
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                required
                className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Registration URL (Unstop / Google Form)
              </label>
              <input
                type="url"
                value={registrationUrl}
                onChange={(e) => setRegistrationUrl(e.target.value)}
                placeholder="https://unstop.com/..."
                className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Description *
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            {/* Poster Upload / URL */}
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Poster Image URL or Upload
              </label>
              <div className="flex gap-2">
                <input
                  value={posterUrl}
                  onChange={(e) => setPosterUrl(e.target.value)}
                  placeholder="https://..."
                  className="flex-1 rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2 text-xs text-white"
                />
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-500/40">
                  <Upload className="h-3.5 w-3.5" />
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handlePosterUpload(f);
                    }}
                  />
                </label>
              </div>
            </div>

            {/* PDF Brochure Upload / URL */}
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Brochure / Report PDF URL or Upload
              </label>
              <div className="flex gap-2">
                <input
                  value={brochureUrl}
                  onChange={(e) => setBrochureUrl(e.target.value)}
                  placeholder="https://.../brochure.pdf"
                  className="flex-1 rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2 text-xs text-white"
                />
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-blue-500/40">
                  <FileText className="h-3.5 w-3.5" />
                  PDF
                  <input
                    type="file"
                    accept="application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleBrochureUpload(f);
                    }}
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Dynamic Video Links */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#0B0F17]/60 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Film className="h-4 w-4 text-emerald-400" />
                Dynamic Video Links
              </div>
              <button
                type="button"
                onClick={() => setVideos((prev) => [...prev, { label: "", video_url: "" }])}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-300"
              >
                <Plus className="h-3.5 w-3.5" /> Add Video
              </button>
            </div>
            <div className="mt-3 space-y-2.5">
              {videos.map((v, i) => (
                <div key={i} className="grid gap-2 sm:grid-cols-12">
                  <input
                    placeholder="Label (e.g., Aftermovie, Day 1 Recording)"
                    value={v.label}
                    onChange={(e) =>
                      setVideos((prev) =>
                        prev.map((row, idx) =>
                          idx === i ? { ...row, label: e.target.value } : row
                        )
                      )
                    }
                    className="rounded-lg border border-white/10 bg-[#111827] px-3 py-2 text-xs text-white sm:col-span-5"
                  />
                  <input
                    placeholder="YouTube, Google Drive, or Instagram URL"
                    value={v.video_url}
                    onChange={(e) =>
                      setVideos((prev) =>
                        prev.map((row, idx) =>
                          idx === i ? { ...row, video_url: e.target.value } : row
                        )
                      )
                    }
                    className="rounded-lg border border-white/10 bg-[#111827] px-3 py-2 text-xs text-white sm:col-span-6"
                  />
                  <button
                    type="button"
                    onClick={() => setVideos((prev) => prev.filter((_, idx) => idx !== i))}
                    className="flex items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10 p-2 text-red-400 sm:col-span-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              {videos.length === 0 && (
                <p className="text-xs text-slate-500">
                  No video rows added. Click &ldquo;Add Video&rdquo; to embed YouTube or link Drive/Reels.
                </p>
              )}
            </div>
          </div>

          {/* Prize Winners */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#0B0F17]/60 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Trophy className="h-4 w-4 text-amber-400" />
                Prize List & Winners
              </div>
              <button
                type="button"
                onClick={() =>
                  setPrizes((prev) => [
                    ...prev,
                    { position: "", winner_name: "", department: "" },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-300"
              >
                <Plus className="h-3.5 w-3.5" /> Add Winner
              </button>
            </div>
            <div className="mt-3 space-y-2.5">
              {prizes.map((p, i) => (
                <div key={i} className="grid gap-2 sm:grid-cols-12">
                  <input
                    placeholder="Position (e.g., 1st Place)"
                    value={p.position}
                    onChange={(e) =>
                      setPrizes((prev) =>
                        prev.map((row, idx) =>
                          idx === i ? { ...row, position: e.target.value } : row
                        )
                      )
                    }
                    className="rounded-lg border border-white/10 bg-[#111827] px-3 py-2 text-xs text-white sm:col-span-3"
                  />
                  <input
                    placeholder="Winner Name / Team"
                    value={p.winner_name}
                    onChange={(e) =>
                      setPrizes((prev) =>
                        prev.map((row, idx) =>
                          idx === i ? { ...row, winner_name: e.target.value } : row
                        )
                      )
                    }
                    className="rounded-lg border border-white/10 bg-[#111827] px-3 py-2 text-xs text-white sm:col-span-5"
                  />
                  <input
                    placeholder="Department"
                    value={p.department}
                    onChange={(e) =>
                      setPrizes((prev) =>
                        prev.map((row, idx) =>
                          idx === i ? { ...row, department: e.target.value } : row
                        )
                      )
                    }
                    className="rounded-lg border border-white/10 bg-[#111827] px-3 py-2 text-xs text-white sm:col-span-3"
                  />
                  <button
                    type="button"
                    onClick={() => setPrizes((prev) => prev.filter((_, idx) => idx !== i))}
                    className="flex items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10 p-2 text-red-400 sm:col-span-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Photo Gallery Uploader (for existing event) */}
          {editing && (
            <div className="rounded-2xl border border-white/[0.08] bg-[#0B0F17]/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <ImageIcon className="h-4 w-4 text-blue-400" />
                  Gallery Photos ({editing.event_photos?.length ?? 0})
                </div>
                <div className="flex items-center gap-2">
                  <input
                    placeholder="Optional caption"
                    value={newGalleryCaption}
                    onChange={(e) => setNewGalleryCaption(e.target.value)}
                    className="rounded-lg border border-white/10 bg-[#111827] px-3 py-1.5 text-xs text-white"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-1.5 text-xs font-semibold text-blue-300">
                    <Upload className="h-3.5 w-3.5" /> Add Photo
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleGalleryUpload(f);
                      }}
                    />
                  </label>
                </div>
              </div>
              {(editing.event_photos ?? []).length > 0 && (
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {(editing.event_photos ?? []).map((ph) => (
                    <div
                      key={ph.id}
                      className="group relative overflow-hidden rounded-xl border border-white/10"
                    >
                      <img
                        src={ph.image_url}
                        alt={ph.caption || "Gallery image"}
                        className="h-24 w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleDeletePhoto(ph.id)}
                        className="absolute right-1.5 top-1.5 rounded-md bg-black/70 p-1 text-red-400 hover:bg-red-500 hover:text-white"
                        aria-label="Delete photo"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={closeForm}
              className="rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="rounded-xl bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
            >
              {saving ? "Saving..." : uploading ? "Uploading..." : "Save Event"}
            </button>
          </div>
        </form>
      )}

      {/* QR Code Modal */}
      {qrEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setQrEvent(null)}
        >
          <div className="relative w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setQrEvent(null)}
              className="absolute -right-2 -top-2 z-10 rounded-full border border-white/15 bg-[#111827] p-1.5 text-white"
            >
              <X className="h-4 w-4" />
            </button>
            <EventQrCode eventId={qrEvent.id} eventTitle={qrEvent.title} />
          </div>
        </div>
      )}

      {/* Events List */}
      <div className="grid gap-4">
        {events.map((ev) => (
          <div
            key={ev.id}
            className="glass-card flex flex-col justify-between gap-4 rounded-2xl p-4 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-4">
              {ev.poster_url ? (
                <img
                  src={ev.poster_url}
                  alt={ev.title}
                  className="hidden h-16 w-24 shrink-0 rounded-xl object-cover sm:block"
                />
              ) : (
                <div className="hidden h-16 w-24 shrink-0 items-center justify-center rounded-xl bg-white/5 text-xs text-slate-500 sm:flex">
                  No Poster
                </div>
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                      ev.status === "upcoming"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-blue-500/20 text-blue-300"
                    }`}
                  >
                    {ev.status}
                  </span>
                  <span className="text-[11px] text-slate-400">{ev.category}</span>
                </div>
                <h3 className="mt-1 font-display text-base font-bold text-white">
                  {ev.title}
                </h3>
                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                    {formatDate(ev.event_date)}
                  </span>
                  <span>• {ev.event_videos?.length ?? 0} videos</span>
                  <span>• {ev.event_prizes?.length ?? 0} prizes</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`/events/${ev.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300 hover:text-white"
                title="View Public Page"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={() => setQrEvent(ev)}
                className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 p-2 text-emerald-300 hover:bg-emerald-500/20"
                title="Download Event QR"
              >
                <QrCode className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => openEdit(ev)}
                className="rounded-lg border border-blue-500/25 bg-blue-500/10 p-2 text-blue-300 hover:bg-blue-500/20"
                title="Edit Event"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(ev.id)}
                className="rounded-lg border border-red-500/25 bg-red-500/10 p-2 text-red-400 hover:bg-red-500/20"
                title="Delete Event"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

