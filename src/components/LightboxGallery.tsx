"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import type { EventPhoto } from "@/types/database";

export function LightboxGallery({ photos }: { photos: EventPhoto[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % photos.length));
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, photos.length]);

  if (!photos.length) {
    return (
      <div className="rounded-2xl border border-dashed border-white/10 bg-[#111827]/50 p-8 text-center text-sm text-slate-400">
        No gallery photos uploaded yet for this event.
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {photos.map((photo, idx) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#111827] text-left focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <div className="aspect-[16/10] w-full overflow-hidden">
              <img
                src={photo.image_url}
                alt={photo.caption || `Event photo ${idx + 1}`}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-90" />
            <div className="absolute right-3 top-3 rounded-lg border border-white/15 bg-black/50 p-1.5 text-white opacity-0 transition-opacity group-hover:opacity-100">
              <Expand className="h-4 w-4" />
            </div>
            {photo.caption && (
              <div className="absolute inset-x-0 bottom-0 p-3.5 text-xs font-medium text-slate-100">
                {photo.caption}
              </div>
            )}
          </button>
        ))}
      </div>

      {activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveIndex(null)}
        >
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            className="absolute right-4 top-4 rounded-xl border border-white/15 bg-white/10 p-2 text-white hover:bg-white/20"
            aria-label="Close lightbox"
          >
            <X className="h-5 w-5" />
          </button>

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((activeIndex - 1 + photos.length) % photos.length);
                }}
                className="absolute left-3 rounded-xl border border-white/15 bg-white/10 p-2.5 text-white hover:bg-white/20 sm:left-6"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((activeIndex + 1) % photos.length);
                }}
                className="absolute right-3 rounded-xl border border-white/15 bg-white/10 p-2.5 text-white hover:bg-white/20 sm:right-6"
                aria-label="Next image"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div
            className="max-h-[90vh] max-w-5xl overflow-hidden rounded-2xl border border-white/10 bg-[#0B0F17]"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={photos[activeIndex].image_url}
              alt={photos[activeIndex].caption || "Event gallery preview"}
              className="max-h-[78vh] w-full object-contain"
            />
            <div className="flex items-center justify-between gap-4 border-t border-white/10 px-4 py-3 text-sm text-slate-200">
              <span>{photos[activeIndex].caption || "Event Moment"}</span>
              <span className="shrink-0 text-xs text-slate-400">
                {activeIndex + 1} / {photos.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

