"use client";

import { useState } from "react";
import {
  AlertCircle,
  Award,
  BadgeCheck,
  Calendar,
  Download,
  GraduationCap,
  Printer,
  Search,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { DEMO_CERTIFICATES } from "@/lib/demo-data";
import type { CertificateRecord } from "@/types/database";
import { formatDate, safeUrl } from "@/lib/utils";

export function CertificateVerifier() {
  const [certInput, setCertInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CertificateRecord | null>(null);
  const [searchedId, setSearchedId] = useState<string | null>(null);

  const handleVerify = async (e?: React.FormEvent, quickId?: string) => {
    if (e) e.preventDefault();
    const cleanId = (quickId ?? certInput).trim().toUpperCase();
    if (!cleanId) return;

    setCertInput(cleanId);
    setLoading(true);
    setResult(null);
    setSearchedId(cleanId);

    try {
      if (isSupabaseConfigured()) {
        const supabase = createClient();
        if (supabase) {
          const { data, error } = await supabase
            .from("certificates")
            .select("*")
            .ilike("cert_id", cleanId)
            .maybeSingle();

          if (!error && data) {
            setResult(data as CertificateRecord);
          } else {
            setResult(null);
          }
        }
      } else {
        const match = DEMO_CERTIFICATES.find(
          (c) => c.cert_id.toUpperCase() === cleanId
        );
        setResult(match ?? null);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <form
        onSubmit={(e) => handleVerify(e)}
        className="glass-card rounded-2xl p-4 sm:p-5"
      >
        <label
          htmlFor="cert-id"
          className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400"
        >
          Enter Certificate ID
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="cert-id"
              type="text"
              value={certInput}
              onChange={(e) => setCertInput(e.target.value)}
              placeholder="e.g., EWB-MKCE-2026-042"
              className="w-full rounded-xl border border-white/10 bg-[#0B0F17] py-3 pl-10 pr-4 font-mono text-sm uppercase text-white placeholder:normal-case placeholder:text-slate-500 focus:border-emerald-500/50 focus:outline-none"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-3 text-sm font-semibold text-slate-950 transition-all hover:from-emerald-400 hover:to-teal-400 disabled:opacity-60"
          >
            <BadgeCheck className="h-4 w-4" />
            {loading ? "Verifying..." : "Verify"}
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <span>Try sample ID:</span>
          {["EWB-MKCE-2026-042", "EWB-MKCE-2026-043"].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => handleVerify(undefined, sample)}
              className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[11px] text-emerald-300 hover:border-emerald-500/40"
            >
              {sample}
            </button>
          ))}
        </div>
      </form>

      {/* Verified Result */}
      {result && (
        <div className="glass-card glow-emerald mt-8 overflow-hidden rounded-3xl border border-emerald-500/35">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-500/20 bg-emerald-500/10 px-6 py-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-slate-950">
                <BadgeCheck className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-emerald-300">
                  Authenticity Verified
                </div>
                <div className="font-mono text-xs text-emerald-100/80">
                  {result.cert_id}
                </div>
              </div>
            </div>
            <span className="rounded-full border border-emerald-400/40 bg-emerald-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-200">
              Verified
            </span>
          </div>

          <div className="p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
              Awarded To
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold text-white">
              {result.student_name}
            </h2>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/[0.08] bg-[#0B0F17]/80 p-4">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <GraduationCap className="h-4 w-4 text-blue-400" />
                  Department
                </div>
                <div className="mt-1.5 text-sm font-semibold text-white">
                  {result.department}
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#0B0F17]/80 p-4">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Calendar className="h-4 w-4 text-emerald-400" />
                  Issue Date
                </div>
                <div className="mt-1.5 text-sm font-semibold text-white">
                  {formatDate(result.issue_date)}
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#0B0F17]/80 p-4 sm:col-span-2">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Award className="h-4 w-4 text-amber-400" />
                  Event & Achievement
                </div>
                <div className="mt-1.5 text-base font-semibold text-white">
                  {result.event_name}
                </div>
                <div className="mt-1 text-sm font-medium text-emerald-300">
                  {result.achievement}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              {result.pdf_url ? (
                <a
                  href={safeUrl(result.pdf_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors"
                >
                  <Download className="h-4 w-4" />
                  Download Certificate PDF
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors"
                >
                  <Printer className="h-4 w-4" />
                  Print Verification Slip
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Not Found */}
      {searchedId && !loading && !result && (
        <div className="mt-8 rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-red-400" />
          <h3 className="mt-3 font-display text-lg font-bold text-white">
            Certificate Not Found
          </h3>
          <p className="mt-1.5 text-sm text-red-200/80">
            We could not find a record matching{" "}
            <span className="font-mono font-semibold text-white">{searchedId}</span>.
            Please check the ID printed on your certificate or contact the EWB MKCE
            Secretary.
          </p>
        </div>
      )}
    </div>
  );
}

