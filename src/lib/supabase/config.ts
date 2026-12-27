export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return false;
  if (url.includes("your-project-ref") || anonKey.includes("your-supabase-anon-key")) {
    return false;
  }
  return /^https?:\/\//.test(url);
}

export function isDemoFallbackEnabled(): boolean {
  return process.env.NEXT_PUBLIC_ENABLE_DEMO_FALLBACK !== "false";
}

export function getSiteUrl(): string {
  if (typeof window !== "undefined") return window.location.origin;
  return process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
}

