import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="bg-grid-pattern flex min-h-[75vh] flex-col items-center justify-center px-4 text-center">
      <div className="font-display text-7xl font-bold text-emerald-400">404</div>
      <h1 className="mt-4 font-display text-2xl font-bold text-white">Page Not Found</h1>
      <p className="mt-2 max-w-md text-sm text-slate-400">
        The page or event you requested could not be found on the EWB India — MKCE Chapter
        portal.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </Link>
    </div>
  );
}

