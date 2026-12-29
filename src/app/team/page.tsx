import type { Metadata } from "next";
import { Mail, ShieldCheck, Users } from "lucide-react";
import { getTeamMembers } from "@/lib/data";
import { getInitials, safeUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Office Bearers & Team",
  description:
    "Meet the faculty coordinator and student office bearers leading Engineers Without Borders (EWB) India — MKCE Chapter (AAROH Student Club).",
};

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

export const dynamic = "force-dynamic";

export default async function TeamPage() {
  const members = await getTeamMembers();

  return (
    <div className="bg-grid-pattern min-h-[80vh]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="animate-fade-up max-w-3xl">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            <Users className="h-3.5 w-3.5" />
            Official Leadership Directory
          </div>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Office Bearers — <span className="text-emerald-400">MKCE Chapter</span>
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-300 sm:text-base">
            Meet the faculty mentor and student office bearers steering Engineers
            Without Borders (EWB) India at M. Kumarasamy College of Engineering, Karur.
          </p>
        </div>

        <div className="animate-fade-up-delay-1 mt-10 grid gap-5 sm:mt-12 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {members.map((member) => {
            const isFaculty = member.role.toLowerCase().includes("faculty");
            const isTopExec =
              member.role.toLowerCase().includes("president") &&
              !member.role.toLowerCase().includes("vice");

            return (
              <article
                key={member.id}
                className={`glass-card group relative flex flex-col overflow-hidden rounded-3xl p-6 transition-all hover:-translate-y-1 ${
                  isFaculty
                    ? "border-blue-500/30 hover:border-blue-400/50"
                    : "hover:border-emerald-500/35"
                }`}
              >
                <div className="flex items-start gap-4">
                  {member.photo_url ? (
                    <img
                      src={member.photo_url}
                      alt={member.name}
                      className="h-20 w-20 shrink-0 rounded-2xl border border-white/15 object-cover object-top"
                    />
                  ) : (
                    <div
                      className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border font-display text-xl font-bold ${
                        isFaculty
                          ? "border-blue-500/35 bg-gradient-to-br from-blue-500/20 to-indigo-500/20 text-blue-300"
                          : isTopExec
                          ? "border-emerald-500/35 bg-gradient-to-br from-emerald-500/20 to-teal-500/20 text-emerald-300"
                          : "border-white/15 bg-gradient-to-br from-slate-700/40 to-slate-800/60 text-slate-200"
                      }`}
                    >
                      {getInitials(member.name)}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        isFaculty
                          ? "border-blue-500/30 bg-blue-500/12 text-blue-300"
                          : "border-emerald-500/30 bg-emerald-500/12 text-emerald-300"
                      }`}
                    >
                      {isFaculty && <ShieldCheck className="h-3 w-3" />}
                      {member.role}
                    </span>
                    <h2 className="mt-2 font-display text-xl font-bold text-white">
                      {member.name}
                    </h2>
                  </div>
                </div>

                <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-400">
                  {member.bio || "Serving EWB India — MKCE Chapter with engineering dedication."}
                </p>

                <div className="mt-6 flex items-center gap-2 border-t border-white/[0.08] pt-4">
                  {member.email && (
                    <a
                      href={`mailto:${member.email}`}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-emerald-500/40 hover:text-emerald-300"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Email
                    </a>
                  )}
                  {member.linkedin && (
                    <a
                      href={safeUrl(member.linkedin)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-blue-500/40 hover:text-blue-300"
                    >
                      <LinkedInIcon className="h-3.5 w-3.5" />
                      LinkedIn
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
