import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Calendar,
  Film,
  MapPin,
  MessageSquarePlus,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getEvents } from "@/lib/data";
import { formatDate, safeUrl } from "@/lib/utils";
import { MemberSignOutButton } from "@/components/MemberSignOutButton";

export const metadata: Metadata = {
  title: "Member Dashboard",
  description:
    "Personal club member dashboard for EWB India — MKCE Chapter with upcoming events and certificate verification.",
};

export const dynamic = "force-dynamic";

const ADMIN_ROLES = new Set(["super_admin", "treasurer", "pr_secretary"]);

export default async function MemberDashboardPage() {
  let displayName = "EWB Club Member (Demo)";
  let email = "member@mkce.ac.in";
  let role = "member";
  let isDemo = false;

  if (!isSupabaseConfigured()) {
    isDemo = true;
  } else {
    const supabase = await createClient();
    if (!supabase) redirect("/login?tab=member");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) redirect("/login?tab=member&next=/member");

    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, email, role")
      .eq("id", user.id)
      .maybeSingle();

    displayName =
      profile?.full_name?.trim() ||
      user.user_metadata?.full_name ||
      user.email?.split("@")[0] ||
      "Club Member";
    email = profile?.email || user.email || "";
    role = (profile?.role as string | null) || "member";
  }

  const allEvents = await getEvents();
  const upcomingEvents = allEvents
    .filter((e) => e.status === "upcoming")
    .sort((a, b) => new Date(a.event_date).getTime() - new Date(b.event_date).getTime())
    .slice(0, 4);

  const isAdmin = ADMIN_ROLES.has(role);

  return (
    <div className="bg-grid-pattern min-h-[82vh]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {isDemo && (
          <div className="mb-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
            <strong>Demo preview:</strong> Connect Supabase in <code>.env.local</code>{" "}
            to load live member profile data.
          </div>
        )}

        {/* Member Profile Header */}
        <div className="glass-card animate-fade-up flex flex-col justify-between gap-6 rounded-3xl p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-emerald-500/35 bg-gradient-to-br from-emerald-500/20 to-blue-500/20 text-emerald-300">
              <UserRound className="h-7 w-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                  {isAdmin ? "Office Bearer" : "Club Member"}
                </span>
              </div>
              <h1 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                Welcome, {displayName}
              </h1>
              <p className="mt-0.5 text-sm text-slate-400">{email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isAdmin && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/12 px-4 py-2 text-xs font-semibold text-amber-300 transition-colors hover:bg-amber-500/20"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Open Admin Portal
              </Link>
            )}
            <MemberSignOutButton />
          </div>
        </div>

        {/* Main Grid */}
        <div className="animate-fade-up-delay-1 mt-8 grid gap-6 lg:grid-cols-12">
          {/* Upcoming Events */}
          <section className="glass-card rounded-3xl p-6 lg:col-span-8">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  Upcoming Chapter Events
                </h2>
                <p className="text-xs text-slate-400">
                  Register early and stay updated with EWB MKCE initiatives.
                </p>
              </div>
              <Link
                href="/events"
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
              >
                All events <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {upcomingEvents.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-sm text-slate-400">
                No upcoming events posted yet. Check back soon or explore past events.
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#0B0F17]/75 p-4 transition-colors hover:border-emerald-500/35 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                        {ev.category}
                      </span>
                      <h3 className="mt-1.5 font-display text-base font-bold text-white">
                        {ev.title}
                      </h3>
                      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                          {formatDate(ev.event_date, true)}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-blue-400" />
                          {ev.venue}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {ev.registration_url && (
                        <a
                          href={safeUrl(ev.registration_url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
                        >
                          Register <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                      <Link
                        href={`/events/${ev.id}`}
                        className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-blue-500/40"
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Right Rail: Certificate Verification + Quick Links */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="glass-card rounded-3xl border border-emerald-500/25 p-6">
              <div className="inline-flex rounded-xl border border-emerald-500/30 bg-emerald-500/12 p-2.5 text-emerald-400">
                <BadgeCheck className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-display text-lg font-bold text-white">
                Certificate Verification
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                Verify your EWB India — MKCE participation or winner certificates using
                your unique Certificate ID.
              </p>
              <Link
                href="/verify"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-all hover:from-emerald-400 hover:to-teal-400"
              >
                Verify Certificate
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="glass-card space-y-2 rounded-3xl p-5">
              <h3 className="px-1 text-xs font-semibold uppercase tracking-widest text-slate-400">
                Quick Access
              </h3>
              {[
                { href: "/videos", label: "Video Gallery", icon: Film },
                { href: "/team", label: "Office Bearers", icon: Users },
                { href: "/feedback", label: "Feedback & Ideas", icon: MessageSquarePlus },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center justify-between rounded-xl border border-transparent px-3 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-white/10 hover:bg-white/[0.05] hover:text-emerald-300"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-blue-400" />
                      {item.label}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
                  </Link>
                );
              })}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

