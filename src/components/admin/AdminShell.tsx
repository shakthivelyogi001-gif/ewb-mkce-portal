"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Award,
  CalendarRange,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  ShieldCheck,
  UserPlus,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Logo } from "@/components/Logo";
import { canAccessModule, cn, formatCurrency, getInitials, getRoleLabel } from "@/lib/utils";
import type {
  CertificateRecord,
  EventRecord,
  FeedbackEntry,
  Profile,
  RecruitmentApplication,
  SiteSettingsBundle,
  TeamMember,
  TreasuryTransaction,
  UserRole,
} from "@/types/database";
import { EventsManager } from "./EventsManager";
import { TeamManager } from "./TeamManager";
import { TreasuryManager } from "./TreasuryManager";
import { CertificatesManager } from "./CertificatesManager";
import { RecruitmentInbox } from "./RecruitmentInbox";
import { FeedbackViewer } from "./FeedbackViewer";
import { SettingsManager } from "./SettingsManager";
import { UsersManager } from "./UsersManager";

type TabId =
  | "overview"
  | "events"
  | "team"
  | "treasury"
  | "certificates"
  | "recruitment"
  | "feedback"
  | "settings"
  | "users";

interface AdminShellProps {
  isDemo: boolean;
  initialUserId: string | null;
  initialEmail: string;
  initialName: string;
  initialRole: UserRole;
  initialEvents: EventRecord[];
  initialTeam: TeamMember[];
  initialTransactions: TreasuryTransaction[];
  initialCertificates: CertificateRecord[];
  initialApplications: RecruitmentApplication[];
  initialFeedback: FeedbackEntry[];
  initialSettings: SiteSettingsBundle;
  initialProfiles: Profile[];
}

const NAV_ITEMS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "events", label: "Events & Media", icon: CalendarRange },
  { id: "treasury", label: "Treasury & Budget", icon: Wallet },
  { id: "certificates", label: "Certificates", icon: Award },
  { id: "recruitment", label: "Recruitment Inbox", icon: UserPlus },
  { id: "feedback", label: "Feedback Box", icon: MessageSquare },
  { id: "team", label: "Team Directory", icon: Users },
  { id: "settings", label: "Site Settings", icon: Settings },
  { id: "users", label: "Role Management", icon: ShieldCheck },
];

export function AdminShell({
  isDemo,
  initialUserId,
  initialEmail,
  initialName,
  initialRole,
  initialEvents,
  initialTeam,
  initialTransactions,
  initialCertificates,
  initialApplications,
  initialFeedback,
  initialSettings,
  initialProfiles,
}: AdminShellProps) {
  const router = useRouter();
  const [role, setRole] = useState<UserRole>(initialRole);
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [mobileMenu, setMobileMenu] = useState(false);

  const [events, setEvents] = useState(initialEvents);
  const [team, setTeam] = useState(initialTeam);
  const [transactions, setTransactions] = useState(initialTransactions);
  const [certificates, setCertificates] = useState(initialCertificates);
  const [applications, setApplications] = useState(initialApplications);
  const [feedback, setFeedback] = useState(initialFeedback);
  const [settings, setSettings] = useState(initialSettings);
  const [profiles, setProfiles] = useState(initialProfiles);

  const refreshData = async () => {
    if (isDemo) return;
    const supabase = createClient();
    if (!supabase) return;

    const [evRes, tmRes, certRes, setRes] = await Promise.all([
      supabase
        .from("events")
        .select("*, event_photos(*), event_videos(*), event_prizes(*)")
        .order("event_date", { ascending: false }),
      supabase.from("team_members").select("*").order("display_order", { ascending: true }),
      supabase.from("certificates").select("*").order("issue_date", { ascending: false }),
      supabase.from("site_settings").select("key, value"),
    ]);

    if (evRes.data) setEvents(evRes.data as EventRecord[]);
    if (tmRes.data) setTeam(tmRes.data as TeamMember[]);
    if (certRes.data) setCertificates(certRes.data as CertificateRecord[]);
    if (setRes.data) {
      const next = { ...settings };
      for (const row of setRes.data) {
        if (row.key === "impact_stats") next.impact_stats = row.value as SiteSettingsBundle["impact_stats"];
        if (row.key === "announcement") next.announcement = row.value as SiteSettingsBundle["announcement"];
        if (row.key === "public_budget") next.public_budget = row.value as SiteSettingsBundle["public_budget"];
      }
      setSettings(next);
    }

    if (canAccessModule(role, "treasury")) {
      const txRes = await supabase
        .from("treasury_transactions")
        .select("*")
        .order("transaction_date", { ascending: false });
      if (txRes.data) setTransactions(txRes.data as TreasuryTransaction[]);
    }

    if (canAccessModule(role, "recruitment")) {
      const appRes = await supabase
        .from("recruitment_applications")
        .select("*")
        .order("created_at", { ascending: false });
      if (appRes.data) setApplications(appRes.data as RecruitmentApplication[]);
    }

    if (canAccessModule(role, "feedback")) {
      const fbRes = await supabase
        .from("feedback")
        .select("*")
        .order("created_at", { ascending: false });
      if (fbRes.data) setFeedback(fbRes.data as FeedbackEntry[]);
    }

    if (role === "super_admin") {
      const pRes = await supabase.from("profiles").select("*").order("email");
      if (pRes.data) setProfiles(pRes.data as Profile[]);
    }
  };

  const handleSignOut = async () => {
    if (!isDemo) {
      const supabase = createClient();
      if (supabase) await supabase.auth.signOut();
    }
    router.push("/login");
    router.refresh();
  };

  const visibleNav = NAV_ITEMS.filter((item) => canAccessModule(role, item.id));

  const totalBalance = transactions.reduce(
    (acc, t) => acc + (t.type === "income" ? Number(t.amount) : -Number(t.amount)),
    0
  );
  const pendingApps = applications.filter((a) => a.status === "pending").length;
  const unreadFeedback = feedback.filter((f) => f.status === "unread").length;

  const currentTab: TabId = canAccessModule(role, activeTab) ? activeTab : "overview";

  return (
    <div className="flex min-h-screen bg-[#0B0F17] text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/[0.08] bg-[#090d14] lg:flex">
        <div className="border-b border-white/[0.08] px-5 py-4">
          <Link href="/">
            <Logo />
          </Link>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = currentTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/25"
                    : "text-slate-400 hover:bg-white/5 hover:text-white border border-transparent"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/[0.08] p-4 space-y-3">
          <div className="rounded-xl border border-white/[0.08] bg-[#111827] p-3">
            <div className="text-xs font-semibold text-white truncate">
              {initialName || initialEmail}
            </div>
            <div className="mt-0.5 text-[11px] font-medium text-emerald-400">
              {getRoleLabel(role)}
            </div>
          </div>

          <div className="flex gap-2">
            <Link
              href="/"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Site
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-500/20"
            >
              <LogOut className="h-3.5 w-3.5" /> Exit
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/[0.08] bg-[#0B0F17]/85 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenu((p) => !p)}
              className="rounded-lg border border-white/10 p-2 text-slate-300 lg:hidden"
            >
              {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div>
              <h1 className="font-display text-base font-bold text-white sm:text-lg">
                EWB MKCE Admin Panel
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isDemo && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-[11px] text-amber-200">
                <span className="hidden sm:inline font-semibold">Demo RBAC:</span>
                <select
                  value={role}
                  onChange={(e) => {
                    const next = e.target.value as UserRole;
                    setRole(next);
                    if (!canAccessModule(next, activeTab)) setActiveTab("overview");
                  }}
                  className="bg-transparent font-semibold text-amber-200 focus:outline-none"
                >
                  <option value="super_admin" className="bg-[#111827]">Super Admin</option>
                  <option value="treasurer" className="bg-[#111827]">Treasurer (Yogesh S)</option>
                  <option value="pr_secretary" className="bg-[#111827]">PR & Secretary</option>
                </select>
              </div>
            )}
            <span className="hidden rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300 sm:inline-flex">
              {getRoleLabel(role)}
            </span>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileMenu && (
          <div className="border-b border-white/[0.08] bg-[#090d14] p-3 lg:hidden">
            <div className="grid grid-cols-2 gap-1.5">
              {visibleNav.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenu(false);
                    }}
                    className={cn(
                      "flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium",
                      currentTab === item.id
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "text-slate-400"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {isDemo && (
            <div className="mb-6 rounded-2xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-xs text-amber-100">
              <strong>Demo Preview Active:</strong> Changes stay in browser memory until
              you configure <code>.env.local</code> with your Supabase URL & anon key and
              run <code>supabase/schema.sql</code>.
            </div>
          )}

          {currentTab === "overview" && (
            <div className="space-y-8">
              <div>
                <h2 className="font-display text-2xl font-bold text-white">
                  Welcome back, {initialName || "Office Bearer"}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Real-time operational overview for Engineers Without Borders — MKCE
                  Chapter.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div className="glass-card rounded-2xl p-5">
                  <div className="text-xs text-slate-400">Total Events</div>
                  <div className="mt-2 font-display text-3xl font-bold text-white">
                    {events.length}
                  </div>
                </div>
                <div className="glass-card rounded-2xl p-5">
                  <div className="text-xs text-slate-400">Pending Apps</div>
                  <div className="mt-2 font-display text-3xl font-bold text-amber-300">
                    {canAccessModule(role, "recruitment") ? pendingApps : "—"}
                  </div>
                </div>
                <div className="glass-card rounded-2xl p-5">
                  <div className="text-xs text-slate-400">Club Balance</div>
                  <div className="mt-2 font-display text-2xl font-bold text-emerald-400">
                    {canAccessModule(role, "treasury") ? formatCurrency(totalBalance) : "Restricted"}
                  </div>
                </div>
                <div className="glass-card rounded-2xl p-5">
                  <div className="text-xs text-slate-400">Certificates</div>
                  <div className="mt-2 font-display text-3xl font-bold text-blue-400">
                    {certificates.length}
                  </div>
                </div>
                <div className="glass-card rounded-2xl p-5">
                  <div className="text-xs text-slate-400">Unread Feedback</div>
                  <div className="mt-2 font-display text-3xl font-bold text-teal-300">
                    {canAccessModule(role, "feedback") ? unreadFeedback : "—"}
                  </div>
                </div>
              </div>

              <div className="glass-card rounded-2xl p-6">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold text-white">
                      Office Bearers — Leadership Committee
                    </h3>
                    <p className="text-xs text-slate-400">
                      Official EWB India — MKCE Chapter team members and designations
                    </p>
                  </div>
                  {canAccessModule(role, "team") && (
                    <button
                      type="button"
                      onClick={() => setActiveTab("team")}
                      className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-emerald-500/40 hover:text-emerald-300"
                    >
                      Manage Team
                    </button>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {team.map((member) => {
                    const isFaculty = member.role.toLowerCase().includes("faculty");
                    return (
                      <div
                        key={member.id}
                        className={cn(
                          "flex items-center gap-3.5 rounded-2xl border bg-[#0B0F17]/80 p-3.5",
                          isFaculty ? "border-blue-500/30" : "border-white/[0.08]"
                        )}
                      >
                        {member.photo_url ? (
                          <img
                            src={member.photo_url}
                            alt={member.name}
                            className="h-16 w-16 shrink-0 rounded-xl border border-white/15 object-cover object-top"
                          />
                        ) : (
                          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 font-display text-sm font-bold text-emerald-300">
                            {getInitials(member.name)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <h4 className="truncate font-display text-sm font-bold text-white">
                            {member.name}
                          </h4>
                          <span
                            className={cn(
                              "mt-1 inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
                              isFaculty
                                ? "border-blue-500/30 bg-blue-500/12 text-blue-300"
                                : "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
                            )}
                          >
                            {member.role}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="glass-card rounded-2xl p-6">
                <h3 className="font-display text-base font-bold text-white">
                  Quick Actions
                </h3>
                <div className="mt-4 flex flex-wrap gap-3">
                  {visibleNav
                    .filter((i) => i.id !== "overview")
                    .map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActiveTab(item.id)}
                          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#0B0F17] px-4 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-emerald-500/40 hover:text-emerald-300"
                        >
                          <Icon className="h-4 w-4 text-emerald-400" />
                          {item.label}
                        </button>
                      );
                    })}
                </div>
              </div>
            </div>
          )}

          {currentTab === "events" && (
            <EventsManager
              events={events}
              onRefresh={refreshData}
              isDemo={isDemo}
              setDemoEvents={setEvents}
            />
          )}

          {currentTab === "team" && (
            <TeamManager
              team={team}
              onRefresh={refreshData}
              isDemo={isDemo}
              setDemoTeam={setTeam}
            />
          )}

          {currentTab === "treasury" && (
            <TreasuryManager
              transactions={transactions}
              events={events}
              publicBudget={settings.public_budget}
              userId={initialUserId}
              onRefresh={refreshData}
              isDemo={isDemo}
              setDemoTransactions={setTransactions}
              setDemoPublicBudget={(next) =>
                setSettings((prev) => ({
                  ...prev,
                  public_budget:
                    typeof next === "function" ? next(prev.public_budget) : next,
                }))
              }
            />
          )}

          {currentTab === "certificates" && (
            <CertificatesManager
              certificates={certificates}
              onRefresh={refreshData}
              isDemo={isDemo}
              setDemoCertificates={setCertificates}
            />
          )}

          {currentTab === "recruitment" && (
            <RecruitmentInbox
              applications={applications}
              role={role}
              onRefresh={refreshData}
              isDemo={isDemo}
              setDemoApplications={setApplications}
            />
          )}

          {currentTab === "feedback" && (
            <FeedbackViewer
              feedback={feedback}
              role={role}
              onRefresh={refreshData}
              isDemo={isDemo}
              setDemoFeedback={setFeedback}
            />
          )}

          {currentTab === "settings" && (
            <SettingsManager
              settings={settings}
              onRefresh={refreshData}
              isDemo={isDemo}
              setDemoSettings={setSettings}
            />
          )}

          {currentTab === "users" && (
            <UsersManager profiles={profiles} onRefresh={refreshData} isDemo={isDemo} />
          )}
        </main>
      </div>
    </div>
  );
}

