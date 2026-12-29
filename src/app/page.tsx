import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Film,
  MessageSquarePlus,
  Users,
} from "lucide-react";
import { CountdownTimer } from "@/components/CountdownTimer";
import { ImpactCounter } from "@/components/ImpactCounter";
import { FeaturedEventsCarousel } from "@/components/FeaturedEventsCarousel";
import { PublicBudgetSection } from "@/components/PublicBudgetSection";
import { getEvents, getPublicBudgetSummary, getSiteSettings, getTeamMembers } from "@/lib/data";
import { getInitials } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [events, settings, budgetSummary, teamMembers] = await Promise.all([
    getEvents(),
    getSiteSettings(),
    getPublicBudgetSummary(),
    getTeamMembers(),
  ]);

  const faculty = teamMembers.find((m) =>
    m.role.toLowerCase().includes("faculty")
  );
  const middleRow = teamMembers.filter((m) =>
    ["president", "vice president", "secretary"].includes(m.role.trim().toLowerCase())
  );
  const bottomRow = teamMembers.filter(
    (m) =>
      m.id !== faculty?.id && !middleRow.some((r) => r.id === m.id)
  );

  const upcomingEvents = events
    .filter((e) => e.status === "upcoming" && new Date(e.event_date).getTime() > Date.now())
    .sort((a, b) => new Date(a.event_date).getTime() - new Date(b.event_date).getTime());

  const nextEvent =
    upcomingEvents[0] ?? events.find((e) => e.status === "upcoming") ?? null;

  return (
    <div className="bg-grid-pattern">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-emerald-500/12 blur-[120px]" />
        <div className="pointer-events-none absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-blue-500/12 blur-[120px]" />

        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:gap-12 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="animate-fade-up lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-emerald-300 sm:text-xs">
              <Compass className="h-3.5 w-3.5 shrink-0" />
              <span>M. Kumarasamy College of Engineering, Karur</span>
            </div>

            <h1 className="mt-5 font-display text-[2.25rem] font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Engineering{" "}
              <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-blue-400 bg-clip-text text-transparent">
                Sustainable
              </span>{" "}
              Communities
            </h1>

            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-slate-300 sm:text-lg">
              The official student chapter portal of{" "}
              <strong className="font-semibold text-white">
                Engineers Without Borders (EWB) India — MKCE Chapter
              </strong>{" "}
              <span className="text-emerald-300/90">(AAROH Student Club)</span>. We unite
              engineers across disciplines to build resilient water, clean-energy, and
              rural infrastructure solutions across Tamil Nadu.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/join"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-950/50 transition-all duration-200 hover:-translate-y-0.5 hover:from-emerald-400 hover:to-teal-400"
              >
                Join EWB MKCE
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/events"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#111827]/90 px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/50 hover:bg-blue-500/10"
              >
                Explore Events
              </Link>
              <Link
                href="/verify"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-medium text-slate-200 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500/40 hover:text-emerald-300"
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Verify Certificate
              </Link>
            </div>
          </div>

          <div className="animate-fade-up-delay-1 lg:col-span-5">
            <CountdownTimer event={nextEvent} />
          </div>
        </div>
      </section>

      {/* Social Impact Counter */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
              Measurable Footprint
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
              Our Social Impact in Numbers
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Live chapter metrics updated from the EWB MKCE Admin Panel
          </p>
        </div>

        <ImpactCounter stats={settings.impact_stats} />
      </section>

      {/* Featured Events Carousel */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <FeaturedEventsCarousel events={events} />
      </section>

      {/* Office Bearers Showcase */}
      {teamMembers.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
                Leadership Committee
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                Office Bearers — MKCE Chapter
              </h2>
            </div>
            <Link
              href="/team"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#111827] px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-emerald-500/40 hover:text-emerald-300"
            >
              Full Team Directory
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="space-y-6">
            {faculty && (
              <div className="flex justify-center">
                <div className="glass-card flex w-full max-w-xs flex-col items-center rounded-3xl border border-blue-500/30 p-5 text-center transition-all hover:border-blue-400/50">
                  {faculty.photo_url ? (
                    <img
                      src={faculty.photo_url}
                      alt={faculty.name}
                      className="h-28 w-28 rounded-2xl border-2 border-blue-500/40 object-cover object-top shadow-lg"
                    />
                  ) : (
                    <div className="flex h-28 w-28 items-center justify-center rounded-2xl border-2 border-blue-500/40 bg-blue-500/15 font-display text-2xl font-bold text-blue-300">
                      {getInitials(faculty.name)}
                    </div>
                  )}
                  <h3 className="mt-4 font-display text-lg font-bold text-white">
                    {faculty.name}
                  </h3>
                  <span className="mt-1.5 rounded-full border border-blue-500/30 bg-blue-500/12 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-blue-300">
                    {faculty.role}
                  </span>
                </div>
              </div>
            )}

            {middleRow.length > 0 && (
              <div className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-3">
                {middleRow.map((member) => (
                  <div
                    key={member.id}
                    className="glass-card flex flex-col items-center rounded-3xl p-5 text-center transition-all hover:-translate-y-0.5 hover:border-emerald-500/35"
                  >
                    {member.photo_url ? (
                      <img
                        src={member.photo_url}
                        alt={member.name}
                        className="h-24 w-24 rounded-2xl border-2 border-emerald-500/30 object-cover object-top shadow-md"
                      />
                    ) : (
                      <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-emerald-500/30 bg-emerald-500/12 font-display text-xl font-bold text-emerald-300">
                        {getInitials(member.name)}
                      </div>
                    )}
                    <h3 className="mt-3.5 font-display text-base font-bold text-white">
                      {member.name}
                    </h3>
                    <span className="mt-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                      {member.role}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {bottomRow.length > 0 && (
              <div className="mx-auto grid max-w-2xl gap-5 sm:grid-cols-2">
                {bottomRow.map((member) => (
                  <div
                    key={member.id}
                    className="glass-card flex flex-col items-center rounded-3xl p-5 text-center transition-all hover:-translate-y-0.5 hover:border-emerald-500/35"
                  >
                    {member.photo_url ? (
                      <img
                        src={member.photo_url}
                        alt={member.name}
                        className="h-24 w-24 rounded-2xl border-2 border-emerald-500/30 object-cover object-top shadow-md"
                      />
                    ) : (
                      <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-emerald-500/30 bg-emerald-500/12 font-display text-xl font-bold text-emerald-300">
                        {getInitials(member.name)}
                      </div>
                    )}
                    <h3 className="mt-3.5 font-display text-base font-bold text-white">
                      {member.name}
                    </h3>
                    <span className="mt-1 rounded-full border border-teal-500/25 bg-teal-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-teal-300">
                      {member.role}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Optional Public Budget Transparency Section */}
      <PublicBudgetSection
        summary={budgetSummary}
        note={settings.public_budget.note}
      />

      {/* Quick Chapter Services Grid */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Chapter Hub & Student Services
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Everything students, faculty, and sponsors need in one unified portal.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              href: "/videos",
              title: "Video Archive",
              desc: "Watch aftermovies, technical sessions, Drive recordings, and Instagram Reels.",
              icon: Film,
              color: "text-emerald-400 border-emerald-500/20 bg-emerald-500/10",
            },
            {
              href: "/verify",
              title: "Certificate Verify",
              desc: "Instantly validate EWB MKCE participation and winner certificates online.",
              icon: Award,
              color: "text-blue-400 border-blue-500/20 bg-blue-500/10",
            },
            {
              href: "/team",
              title: "Office Bearers",
              desc: "Connect with our Faculty Coordinator and student leadership committee.",
              icon: Users,
              color: "text-teal-400 border-teal-500/20 bg-teal-500/10",
            },
            {
              href: "/feedback",
              title: "Feedback & Ideas",
              desc: "Rate past activities or pitch a sustainable community project idea anonymously.",
              icon: MessageSquarePlus,
              color: "text-sky-400 border-sky-500/20 bg-sky-500/10",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="glass-card group rounded-2xl p-5 transition-all duration-200 hover:-translate-y-1 hover:border-emerald-500/35 hover:shadow-lg hover:shadow-emerald-950/30"
              >
                <div className={`inline-flex rounded-xl border p-2.5 ${item.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-white group-hover:text-emerald-300 transition-colors">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                  {item.desc}
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

