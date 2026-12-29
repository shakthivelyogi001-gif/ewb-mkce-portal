import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Download,
  FileText,
  Film,
  Image as ImageIcon,
  MapPin,
  Trophy,
} from "lucide-react";
import { getEventById } from "@/lib/data";
import { formatDate, safeUrl } from "@/lib/utils";
import { LightboxGallery } from "@/components/LightboxGallery";
import { VideoEmbedCard } from "@/components/VideoEmbedCard";
import { EventQrCode } from "@/components/EventQrCode";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const event = await getEventById(id);
  if (!event) return { title: "Event Not Found" };
  return {
    title: event.title,
    description: event.description.slice(0, 155),
    openGraph: {
      title: `${event.title} | EWB India — MKCE Chapter`,
      description: event.description.slice(0, 155),
      ...(event.poster_url ? { images: [{ url: event.poster_url }] } : {}),
    },
  };
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const event = await getEventById(id);

  if (!event) {
    notFound();
  }

  const photos = event.event_photos ?? [];
  const videos = event.event_videos ?? [];
  const prizes = event.event_prizes ?? [];

  return (
    <div className="bg-grid-pattern min-h-[85vh]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/events"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition-colors hover:text-emerald-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All Events
        </Link>

        {/* Poster Hero */}
        <div className="glass-card mt-5 overflow-hidden rounded-3xl">
          <div className="relative h-64 w-full bg-[#0f172a] sm:h-80 lg:h-96">
            {event.poster_url ? (
              <img
                src={event.poster_url}
                alt={event.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-950/70 via-[#0B0F17] to-blue-950/70 font-display text-xl font-bold uppercase tracking-widest text-slate-500">
                EWB India — MKCE Chapter
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F17] via-[#0B0F17]/40 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
              <div className="flex flex-wrap gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${
                    event.status === "upcoming"
                      ? "border border-emerald-400/40 bg-emerald-500/20 text-emerald-300"
                      : "border border-blue-400/40 bg-blue-500/20 text-blue-200"
                  }`}
                >
                  {event.status}
                </span>
                <span className="rounded-full border border-white/15 bg-black/50 px-3 py-1 text-xs font-medium text-slate-200">
                  {event.category}
                </span>
              </div>
              <h1 className="mt-3 font-display text-2xl font-bold text-white sm:text-4xl">
                {event.title}
              </h1>
              <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-300">
                <span className="inline-flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-emerald-400" />
                  {formatDate(event.event_date, true)}
                </span>
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-blue-400" />
                  {event.venue}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content + Sidebar */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            {/* Description */}
            <section className="glass-card rounded-2xl p-6">
              <h2 className="font-display text-xl font-bold text-white">
                About This Event
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-300 sm:text-base">
                {event.description}
              </p>
            </section>

            {/* Dynamic Video Links */}
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <Film className="h-5 w-5 text-emerald-400" />
                <h2 className="font-display text-xl font-bold text-white">
                  Event Videos & Recordings
                </h2>
              </div>
              {videos.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {videos.map((vid) => (
                    <VideoEmbedCard
                      key={vid.id}
                      label={vid.label}
                      videoUrl={vid.video_url}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-white/10 bg-[#111827]/40 p-8 text-center text-sm text-slate-400">
                  No video links added for this event yet.
                </div>
              )}
            </section>

            {/* Photo Gallery with Lightbox */}
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <ImageIcon className="h-5 w-5 text-blue-400" />
                <h2 className="font-display text-xl font-bold text-white">
                  Photo Gallery
                </h2>
              </div>
              <LightboxGallery photos={photos} />
            </section>

            {/* PDF Brochure / Report */}
            {event.brochure_url && (
              <section className="glass-card rounded-2xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-emerald-400" />
                    <h2 className="font-display text-xl font-bold text-white">
                      Brochure / Event Report (PDF)
                    </h2>
                  </div>
                  <a
                    href={safeUrl(event.brochure_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-500/20 px-4 py-2 text-xs font-semibold text-blue-300 border border-blue-500/30 hover:bg-blue-500/30 transition-colors"
                  >
                    <Download className="h-4 w-4" />
                    Download PDF
                  </a>
                </div>
                <div className="mt-4 overflow-hidden rounded-xl border border-white/10 bg-[#0B0F17]">
                  <iframe
                    src={safeUrl(event.brochure_url)}
                    title={`${event.title} PDF brochure`}
                    className="h-[460px] w-full"
                  />
                </div>
              </section>
            )}

            {/* Prize List & Winners */}
            {prizes.length > 0 && (
              <section className="glass-card overflow-hidden rounded-2xl">
                <div className="flex items-center gap-2 border-b border-white/[0.08] p-5">
                  <Trophy className="h-5 w-5 text-amber-400" />
                  <h2 className="font-display text-xl font-bold text-white">
                    Prize List & Winners
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#0B0F17]/70 text-xs uppercase tracking-wider text-slate-400">
                      <tr>
                        <th className="px-5 py-3">Position / Award</th>
                        <th className="px-5 py-3">Winner Name</th>
                        <th className="px-5 py-3">Department</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {prizes.map((p) => (
                        <tr key={p.id} className="hover:bg-white/[0.02]">
                          <td className="px-5 py-3.5 font-semibold text-amber-300">
                            {p.position}
                          </td>
                          <td className="px-5 py-3.5 text-white">{p.winner_name}</td>
                          <td className="px-5 py-3.5 text-slate-400">{p.department}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            {event.registration_url && (
              <div className="glass-card rounded-2xl border border-emerald-500/30 p-5">
                <h3 className="font-display text-base font-bold text-white">
                  Registrations Open
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Secure your spot through the official registration link.
                </p>
                <a
                  href={safeUrl(event.registration_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-3 text-sm font-semibold text-slate-950 transition-all hover:from-emerald-400 hover:to-teal-400"
                >
                  Register Now
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            )}

            <EventQrCode eventId={event.id} eventTitle={event.title} />

            {!event.brochure_url && (
              <div className="rounded-2xl border border-dashed border-white/10 bg-[#111827]/40 p-5 text-xs text-slate-400">
                <div className="flex items-center gap-2 font-semibold text-slate-300">
                  <FileText className="h-4 w-4 text-blue-400" />
                  Event Brochure / Report
                </div>
                <p className="mt-1.5">
                  The official PDF brochure or post-event report will be attached here
                  once uploaded by the Secretary / PR Coordinator.
                </p>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}

