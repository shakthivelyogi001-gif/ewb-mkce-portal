import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  DEMO_APPLICATIONS,
  DEMO_CERTIFICATES,
  DEMO_EVENTS,
  DEMO_FEEDBACK,
  DEMO_SETTINGS,
  DEMO_TEAM,
  DEMO_TREASURY,
} from "@/lib/demo-data";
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
import { canAccessModule } from "@/lib/utils";

export const dynamic = "force-dynamic";

const OFFICIAL_PHOTO_MAP: Record<string, string> = {
  "dr. g.r. gopinath": "/team/dr-g-r-gopinath.jpg",
  "giridharan s": "/team/giridharan-s.jpg",
  "kaviyapudhalvan v.s": "/team/kaviyapudhalvan-v-s.jpg",
  "manish n.s": "/team/manish-n-s.jpg",
  "kavin prabhu m": "/team/kavin-prabhu-m.jpg",
  "yogesh s": "/team/yogesh-s.jpg",
};

function withOfficialPhoto(member: TeamMember): TeamMember {
  if (member.photo_url) return member;
  const fallback = OFFICIAL_PHOTO_MAP[member.name.trim().toLowerCase()];
  return fallback ? { ...member, photo_url: fallback } : member;
}

export default async function AdminPage() {
  if (!isSupabaseConfigured()) {
    return (
      <AdminShell
        isDemo
        initialUserId={null}
        initialEmail="demo@mkce.ac.in"
        initialName="Dr. G.R. Gopinath (Demo)"
        initialRole="super_admin"
        initialEvents={DEMO_EVENTS}
        initialTeam={DEMO_TEAM}
        initialTransactions={DEMO_TREASURY}
        initialCertificates={DEMO_CERTIFICATES}
        initialApplications={DEMO_APPLICATIONS}
        initialFeedback={DEMO_FEEDBACK}
        initialSettings={DEMO_SETTINGS}
        initialProfiles={[]}
      />
    );
  }

  const supabase = await createClient();
  if (!supabase) redirect("/login");

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const allowedAdminRoles = ["super_admin", "treasurer", "pr_secretary"];
  if (!profile?.role || !allowedAdminRoles.includes(profile.role)) {
    redirect("/login?tab=office_bearer&error=unauthorized_role");
  }

  const role = profile.role as UserRole;

  const [evRes, tmRes, certRes, setRes] = await Promise.all([
    supabase
      .from("events")
      .select("*, event_photos(*), event_videos(*), event_prizes(*)")
      .order("event_date", { ascending: false }),
    supabase.from("team_members").select("*").order("display_order", { ascending: true }),
    supabase.from("certificates").select("*").order("issue_date", { ascending: false }),
    supabase.from("site_settings").select("key, value"),
  ]);

  const settings: SiteSettingsBundle = { ...DEMO_SETTINGS };
  for (const row of setRes.data ?? []) {
    if (row.key === "impact_stats")
      settings.impact_stats = row.value as SiteSettingsBundle["impact_stats"];
    if (row.key === "announcement")
      settings.announcement = row.value as SiteSettingsBundle["announcement"];
    if (row.key === "public_budget")
      settings.public_budget = row.value as SiteSettingsBundle["public_budget"];
  }

  let transactions: TreasuryTransaction[] = [];
  if (canAccessModule(role, "treasury")) {
    const { data } = await supabase
      .from("treasury_transactions")
      .select("*")
      .order("transaction_date", { ascending: false });
    transactions = (data ?? []) as TreasuryTransaction[];
  }

  let applications: RecruitmentApplication[] = [];
  if (canAccessModule(role, "recruitment")) {
    const { data } = await supabase
      .from("recruitment_applications")
      .select("*")
      .order("created_at", { ascending: false });
    applications = (data ?? []) as RecruitmentApplication[];
  }

  let feedback: FeedbackEntry[] = [];
  if (canAccessModule(role, "feedback")) {
    const { data } = await supabase
      .from("feedback")
      .select("*")
      .order("created_at", { ascending: false });
    feedback = (data ?? []) as FeedbackEntry[];
  }

  let profiles: Profile[] = [];
  if (role === "super_admin") {
    const { data } = await supabase.from("profiles").select("*").order("email");
    profiles = (data ?? []) as Profile[];
  }

  return (
    <AdminShell
      isDemo={false}
      initialUserId={user.id}
      initialEmail={profile.email}
      initialName={profile.full_name || profile.email}
      initialRole={role}
      initialEvents={(evRes.data ?? []) as EventRecord[]}
      initialTeam={((tmRes.data ?? []) as TeamMember[]).map(withOfficialPhoto)}
      initialTransactions={transactions}
      initialCertificates={(certRes.data ?? []) as CertificateRecord[]}
      initialApplications={applications}
      initialFeedback={feedback}
      initialSettings={settings}
      initialProfiles={profiles}
    />
  );
}

