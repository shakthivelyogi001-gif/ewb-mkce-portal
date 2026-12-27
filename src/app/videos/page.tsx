import { Film } from "lucide-react";
import { VideoGalleryClient } from "@/components/VideoGalleryClient";
import { getAllVideos } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function VideosPage() {
  const videos = await getAllVideos();

  return (
    <div className="bg-grid-pattern min-h-[80vh]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-3xl">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            <Film className="h-3.5 w-3.5" />
            Centralized Media Hub
          </div>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Club Video Gallery
          </h1>
          <p className="mt-3 text-base text-slate-300">
            Aftermovies, technical workshop recordings, Google Drive briefings, and
            Instagram Reels compiled across every EWB MKCE activity.
          </p>
        </div>

        <VideoGalleryClient videos={videos} />
      </div>
    </div>
  );
}

