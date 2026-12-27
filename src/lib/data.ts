import { createClient } from "@/lib/supabase/server";
import { isDemoFallbackEnabled, isSupabaseConfigured } from "@/lib/supabase/config";
import {
  computeBudgetSummary,
  DEMO_EVENTS,
  DEMO_SETTINGS,
  DEMO_TEAM,
  DEMO_TREASURY,
} from "@/lib/demo-data";
import type {
  AnnouncementSetting,
  EventRecord,
  ImpactStats,
  PublicBudgetSetting,
  PublicBudgetSummary,
  SiteSettingsBundle,
  TeamMember,
  VideoWithEvent,
} from "@/types/database";

export async function getSiteSettings(): Promise<SiteSettingsBundle> {
  if (!isSupabaseConfigured()) {
    return isDemoFallbackEnabled()
      ? DEMO_SETTINGS
      : {
          impact_stats: {
            students_impacted: 0,
            events_conducted: 0,
            community_projects: 0,
            villages_reached: 0,
          },
          announcement: {
            enabled: false,
            badge: "INFO",
            text: "",
            link_label: "",
            link_url: "/events",
          },
          public_budget: { visible: false, note: "" },
        };
  }

  try {
    const supabase = await createClient();
    if (!supabase) return DEMO_SETTINGS;
    const { data, error } = await supabase.from("site_settings").select("key, value");
    if (error || !data) return DEMO_SETTINGS;

    const map = new Map<string, Record<string, unknown>>();
    for (const row of data) {
      map.set(row.key, row.value as Record<string, unknown>);
    }

    return {
      impact_stats: (map.get("impact_stats") as unknown as ImpactStats) ?? DEMO_SETTINGS.impact_stats,
      announcement:
        (map.get("announcement") as unknown as AnnouncementSetting) ?? DEMO_SETTINGS.announcement,
      public_budget:
        (map.get("public_budget") as unknown as PublicBudgetSetting) ?? DEMO_SETTINGS.public_budget,
    };
  } catch {
    return DEMO_SETTINGS;
  }
}

const OFFICIAL_PHOTO_MAP: Record<string, string> = {
  "dr. g.r. gopinath": "/team/dr-g-r-gopinath.jpg",
  "giridharan s": "/team/giridharan-s.jpg",
  "kaviyapudhalvan v.s": "/team/kaviyapudhalvan-v-s.jpg",
  "manish n.s": "/team/manish-n-s.jpg",
  "kavin prabhu m": "/team/kavin-prabhu-m.jpg",
  "yogesh s": "/team/yogesh-s.jpg",
};

function attachOfficialPhoto(member: TeamMember): TeamMember {
  if (member.photo_url) return member;
  const fallback = OFFICIAL_PHOTO_MAP[member.name.trim().toLowerCase()];
  return fallback ? { ...member, photo_url: fallback } : member;
}

export async function getTeamMembers(): Promise<TeamMember[]> {
  if (!isSupabaseConfigured()) {
    return isDemoFallbackEnabled() ? DEMO_TEAM : [];
  }

  try {
    const supabase = await createClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("team_members")
      .select("*")
      .order("display_order", { ascending: true });
    if (error || !data || data.length === 0) {
      return isDemoFallbackEnabled() ? DEMO_TEAM : [];
    }
    return (data as TeamMember[]).map(attachOfficialPhoto);
  } catch {
    return isDemoFallbackEnabled() ? DEMO_TEAM : [];
  }
}

export async function getEvents(): Promise<EventRecord[]> {
  if (!isSupabaseConfigured()) {
    return isDemoFallbackEnabled() ? DEMO_EVENTS : [];
  }

  try {
    const supabase = await createClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("events")
      .select("*, event_photos(*), event_videos(*), event_prizes(*)")
      .order("event_date", { ascending: false });

    if (error || !data) return isDemoFallbackEnabled() ? DEMO_EVENTS : [];
    return data as EventRecord[];
  } catch {
    return isDemoFallbackEnabled() ? DEMO_EVENTS : [];
  }
}

export async function getEventById(id: string): Promise<EventRecord | null> {
  if (!isSupabaseConfigured()) {
    if (!isDemoFallbackEnabled()) return null;
    return DEMO_EVENTS.find((ev) => ev.id === id) ?? null;
  }

  try {
    const supabase = await createClient();
    if (!supabase) return null;
    const { data, error } = await supabase
      .from("events")
      .select("*, event_photos(*), event_videos(*), event_prizes(*)")
      .eq("id", id)
      .single();

    if (error || !data) {
      return isDemoFallbackEnabled()
        ? DEMO_EVENTS.find((ev) => ev.id === id) ?? null
        : null;
    }
    return data as EventRecord;
  } catch {
    return null;
  }
}

export async function getAllVideos(): Promise<VideoWithEvent[]> {
  const events = await getEvents();
  const list: VideoWithEvent[] = [];

  for (const ev of events) {
    for (const vid of ev.event_videos ?? []) {
      list.push({
        ...vid,
        event_title: ev.title,
        event_date: ev.event_date,
        event_category: ev.category,
      });
    }
  }

  return list.sort((a, b) => b.event_date.localeCompare(a.event_date));
}

export async function getPublicBudgetSummary(): Promise<PublicBudgetSummary> {
  if (!isSupabaseConfigured()) {
    if (!isDemoFallbackEnabled()) return { visible: false };
    return computeBudgetSummary(DEMO_TREASURY, DEMO_SETTINGS.public_budget.visible);
  }

  try {
    const supabase = await createClient();
    if (!supabase) return { visible: false };
    const { data, error } = await supabase.rpc("get_public_budget_summary");
    if (error || !data) return { visible: false };
    return data as PublicBudgetSummary;
  } catch {
    return { visible: false };
  }
}

