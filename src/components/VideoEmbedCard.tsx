import { ExternalLink, Film, FolderOpen, PlayCircle } from "lucide-react";
import {
  detectVideoPlatform,
  extractYouTubeId,
  getPlatformLabel,
  safeUrl,
} from "@/lib/utils";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

interface VideoEmbedCardProps {
  label: string;
  videoUrl: string;
  subtitle?: string;
}

export function VideoEmbedCard({ label, videoUrl, subtitle }: VideoEmbedCardProps) {
  const platform = detectVideoPlatform(videoUrl);
  const ytId = extractYouTubeId(videoUrl);
  const safeHref = safeUrl(videoUrl);

  if (platform === "youtube" && ytId) {
    return (
      <div className="glass-card overflow-hidden rounded-2xl transition-all hover:border-emerald-500/30">
        <div className="relative aspect-video w-full bg-black">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${ytId}`}
            title={label}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
            loading="lazy"
          />
        </div>
        <div className="flex items-start justify-between gap-3 p-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-red-400">
              <PlayCircle className="h-3.5 w-3.5" />
              YouTube Video
            </div>
            <h4 className="mt-1 truncate text-sm font-semibold text-white">{label}</h4>
            {subtitle && <p className="mt-0.5 truncate text-xs text-slate-400">{subtitle}</p>}
          </div>
          <a
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300 transition-colors hover:text-white"
            aria-label={`Open ${label} on YouTube`}
          >
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    );
  }

  const styleMap = {
    gdrive: {
      icon: FolderOpen,
      badge: "text-blue-400 bg-blue-500/10 border-blue-500/25",
      button: "border-blue-500/30 bg-blue-500/12 text-blue-300 hover:bg-blue-500/20",
    },
    instagram: {
      icon: InstagramIcon,
      badge: "text-pink-400 bg-pink-500/10 border-pink-500/25",
      button: "border-pink-500/30 bg-pink-500/12 text-pink-300 hover:bg-pink-500/20",
    },
    external: {
      icon: Film,
      badge: "text-emerald-400 bg-emerald-500/10 border-emerald-500/25",
      button:
        "border-emerald-500/30 bg-emerald-500/12 text-emerald-300 hover:bg-emerald-500/20",
    },
    youtube: {
      icon: PlayCircle,
      badge: "text-red-400 bg-red-500/10 border-red-500/25",
      button: "border-red-500/30 bg-red-500/12 text-red-300 hover:bg-red-500/20",
    },
  }[platform];

  const Icon = styleMap.icon;

  return (
    <div className="glass-card flex h-full flex-col justify-between rounded-2xl p-5 transition-all hover:border-blue-500/30">
      <div>
        <div className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${styleMap.badge}`}>
          <Icon className="h-3.5 w-3.5" />
          {getPlatformLabel(platform)}
        </div>
        <h4 className="mt-3 text-base font-semibold text-white">{label}</h4>
        {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
      </div>

      <a
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer"
        className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${styleMap.button}`}
      >
        Open on {getPlatformLabel(platform)}
        <ExternalLink className="h-4 w-4" />
      </a>
    </div>
  );
}
