import type { UserRole } from "@/types/database";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function formatDate(dateString: string, includeTime = false): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(includeTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(date);
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export function getInitials(name: string): string {
  const clean = name.replace(/^Dr\.\s*/i, "").trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "EW";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function extractYouTubeId(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      return parsed.pathname.slice(1).split("/")[0] || null;
    }
    if (host === "youtube.com" || host === "m.youtube.com") {
      if (parsed.pathname === "/watch") {
        return parsed.searchParams.get("v");
      }
      const embedMatch = parsed.pathname.match(/^\/(embed|shorts|live)\/([^/?#]+)/);
      if (embedMatch) return embedMatch[2];
    }
    return null;
  } catch {
    return null;
  }
}

export type VideoPlatform = "youtube" | "gdrive" | "instagram" | "external";

export function detectVideoPlatform(url: string): VideoPlatform {
  if (extractYouTubeId(url)) return "youtube";
  const lower = url.toLowerCase();
  if (lower.includes("drive.google.com") || lower.includes("docs.google.com")) {
    return "gdrive";
  }
  if (lower.includes("instagram.com")) {
    return "instagram";
  }
  return "external";
}

export function getPlatformLabel(platform: VideoPlatform): string {
  switch (platform) {
    case "youtube":
      return "YouTube";
    case "gdrive":
      return "Google Drive";
    case "instagram":
      return "Instagram Reel";
    default:
      return "External Video";
  }
}

export function getRoleLabel(role: UserRole | null): string {
  switch (role) {
    case "super_admin":
      return "Super Admin";
    case "treasurer":
      return "Treasurer";
    case "pr_secretary":
      return "PR & Secretary";
    default:
      return "Unassigned";
  }
}

export function canAccessModule(
  role: UserRole | null,
  module:
    | "overview"
    | "events"
    | "team"
    | "treasury"
    | "certificates"
    | "recruitment"
    | "feedback"
    | "settings"
    | "users"
): boolean {
  if (!role) return false;
  if (role === "super_admin") return true;

  switch (module) {
    case "overview":
    case "events":
      return true;
    case "treasury":
      return role === "treasurer";
    case "certificates":
    case "recruitment":
    case "feedback":
      return role === "pr_secretary";
    case "team":
    case "settings":
    case "users":
      return false;
    default:
      return false;
  }
}

export function safeUrl(url: string | null | undefined): string {
  if (!url) return "#";
  if (url.startsWith("/")) return url;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return "#";
  } catch {
    return "#";
  }
}

