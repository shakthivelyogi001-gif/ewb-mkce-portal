import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  compact?: boolean;
}

export function Logo({ className, compact = false }: LogoProps) {
  return (
    <div className={cn("inline-flex items-center gap-3 select-none", className)}>
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/20 via-teal-500/15 to-blue-500/25 border border-emerald-500/30 shadow-inner">
        <svg
          viewBox="0 0 36 36"
          className="h-6 w-6"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <circle cx="18" cy="18" r="13" stroke="#10B981" strokeWidth="2" strokeOpacity="0.85" />
          <ellipse cx="18" cy="18" rx="6.5" ry="13" stroke="#3B82F6" strokeWidth="1.6" strokeOpacity="0.85" />
          <path d="M5.5 18H30.5" stroke="#10B981" strokeWidth="1.6" strokeLinecap="round" />
          <path
            d="M11 12.5C13.5 14 15.8 14.5 18 14.5C20.2 14.5 22.5 14 25 12.5"
            stroke="#94A3B8"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <circle cx="18" cy="18" r="2.2" fill="#10B981" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="font-display text-sm font-bold tracking-tight text-slate-100">
            EWB India <span className="text-emerald-400">MKCE</span>
          </div>
          <div className="text-[11px] font-medium tracking-wide text-slate-400">
            Karur Student Chapter
          </div>
        </div>
      )}
    </div>
  );
}

