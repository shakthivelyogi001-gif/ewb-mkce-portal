import Link from "next/link";
import { ArrowLeft, CalendarRange, Compass } from "lucide-react";
import { Logo } from "@/components/Logo";

export default function NotFound() {
  return (
    <div className="bg-grid-pattern relative flex min-h-[78vh] flex-col items-center justify-center overflow-hidden px-4 py-16 text-center">
      <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[110px]" />

      <div className="glass-card animate-fade-up relative w-full max-w-lg rounded-3xl p-8 sm:p-10">
        <div className="flex justify-center">
          <Logo />
        </div>

        <div className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-emerald-300">
          <Compass className="h-3.5 w-3.5" />
          Error 404
        </div>

        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Page Not Found
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-400">
          The page, event, or resource you requested may have been moved or does not
          exist on the EWB India — MKCE Chapter portal.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-950/40 transition-all hover:-translate-y-0.5 hover:from-emerald-400 hover:to-teal-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <Link
            href="/events"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#0B0F17]/80 px-5 py-3 text-sm font-semibold text-slate-100 transition-all hover:-translate-y-0.5 hover:border-blue-500/45 hover:bg-blue-500/10 hover:text-white"
          >
            <CalendarRange className="h-4 w-4 text-blue-400" />
            Explore Events
          </Link>
        </div>
      </div>
    </div>
  );
}
