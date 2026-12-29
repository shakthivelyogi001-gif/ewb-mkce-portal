"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { ConstellationCanvas } from "@/components/ConstellationCanvas";
import { cn } from "@/lib/utils";

type LoginTab = "member" | "office_bearer";

const ADMIN_ROLES = new Set(["super_admin", "treasurer", "pr_secretary"]);

function formatClockParts(now: Date) {
  const day = now
    .toLocaleDateString("en-IN", { weekday: "long" })
    .toUpperCase();
  const datePart = now
    .toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    })
    .toUpperCase();

  const timeStr = now
    .toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
    .toLowerCase();

  const hour = now.getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const secDeg = now.getSeconds() * 6;
  const minDeg = now.getMinutes() * 6 + now.getSeconds() * 0.1;
  const hrDeg = (hour % 12) * 30 + now.getMinutes() * 0.5;

  return {
    dateLabel: `${day}, ${datePart}`,
    timeStr,
    greeting,
    hrDeg,
    minDeg,
    secDeg,
  };
}

function EwbEmblem({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="18" cy="18" r="13" stroke="currentColor" strokeWidth="2.2" />
      <ellipse cx="18" cy="18" rx="6.2" ry="13" stroke="#10B981" strokeWidth="1.8" />
      <path d="M5.5 18H30.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="18" cy="18" r="2.4" fill="#10B981" />
    </svg>
  );
}

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "";
  const urlError = searchParams.get("error");
  const initialTab: LoginTab =
    searchParams.get("tab") === "office_bearer" ? "office_bearer" : "member";

  const [activeTab, setActiveTab] = useState<LoginTab>(initialTab);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    urlError === "unauthorized_role"
      ? "Your account does not have an assigned office bearer role yet. Contact the Super Admin."
      : null
  );

  // Client-only live clock & date to prevent SSR hydration mismatch
  const [clock, setClock] = useState<ReturnType<typeof formatClockParts> | null>(null);

  useEffect(() => {
    setClock(formatClockParts(new Date()));
    const interval = window.setInterval(() => {
      setClock(formatClockParts(new Date()));
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const configured = isSupabaseConfigured();
  const isMember = activeTab === "member";

  const switchTab = (tab: LoginTab) => {
    setActiveTab(tab);
    setError(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!configured) {
      router.push(isMember ? "/member" : "/admin");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      if (!supabase) {
        setError("Supabase client unavailable. Please check your configuration.");
        return;
      }

      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError || !data.user) {
        setError(signInError?.message || "Invalid email or password.");
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();

      if (profileError) {
        setError("Unable to verify account role. Please try again.");
        return;
      }

      const role = (profile?.role as string | null) ?? null;

      if (keepSignedIn && typeof window !== "undefined") {
        window.localStorage.setItem("ewb_keep_signed_in_7d", "true");
      } else if (typeof window !== "undefined") {
        window.localStorage.removeItem("ewb_keep_signed_in_7d");
      }

      if (activeTab === "office_bearer") {
        if (role === "member") {
          await supabase.auth.signOut();
          setError(
            "This account is a Club Member account. Please switch to the Club Member tab."
          );
          return;
        }
        if (!role || !ADMIN_ROLES.has(role)) {
          await supabase.auth.signOut();
          setError(
            "This account does not have an assigned office bearer role yet. Contact the Super Admin."
          );
          return;
        }
        const target = nextPath.startsWith("/admin") ? nextPath : "/admin";
        router.push(target);
        router.refresh();
        return;
      }

      // Club Member tab: allow 'member' and also let admins view the member dashboard
      if (role && (role === "member" || ADMIN_ROLES.has(role))) {
        const target = nextPath.startsWith("/member") ? nextPath : "/member";
        router.push(target);
        router.refresh();
        return;
      }

      await supabase.auth.signOut();
      setError(
        "Your Club Member profile is not activated yet. Contact an EWB office bearer or faculty coordinator."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-gradient-to-br from-[#060918] via-[#090D22] to-[#0B1026] text-slate-100">
      {/* Ambient Cosmic Radial Glows */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className={cn(
            "absolute -left-32 top-1/4 h-[520px] w-[520px] rounded-full blur-[150px] transition-colors duration-700",
            isMember ? "bg-indigo-600/20" : "bg-amber-600/14"
          )}
        />
        <div
          className={cn(
            "absolute right-[-120px] top-[-80px] h-[460px] w-[460px] rounded-full blur-[150px] transition-colors duration-700",
            isMember ? "bg-violet-600/18" : "bg-rose-600/14"
          )}
        />
        <div className="absolute bottom-[-140px] left-1/3 h-[420px] w-[420px] rounded-full bg-emerald-500/10 blur-[150px]" />
      </div>

      {/* Lightweight HTML5 Constellation Canvas */}
      <ConstellationCanvas />

      {/* 2. Minimalist Floating Top Bar */}
      <header className="relative z-20 mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 sm:px-8 lg:px-10">
        <Link
          href="/"
          className="group flex items-center gap-3 rounded-xl focus-visible:outline-none"
        >
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <span className="font-display text-sm font-bold tracking-wider text-white transition-colors group-hover:text-indigo-300 sm:text-[15px]">
                EWB MKCE
              </span>
              <span className="rounded-full border border-indigo-400/35 bg-indigo-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-indigo-200">
                v2.0
              </span>
            </div>
            <p className="mt-0.5 text-[11px] font-medium text-slate-400">
              M. Kumarasamy College of Engineering
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Live status pill */}
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0F1629]/75 px-3 py-1.5 text-[11px] font-medium text-slate-200 backdrop-blur-md">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <span className="hidden sm:inline">All systems live</span>
            <span className="sm:hidden">Live</span>
          </div>

          {/* Mini analog clock + live time pill */}
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0F1629]/75 py-1 pl-1.5 pr-3 backdrop-blur-md">
            <div className="relative flex h-6 w-6 items-center justify-center rounded-full border border-indigo-300/35 bg-[#060918]">
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                <circle cx="12" cy="12" r="10" stroke="rgba(148,163,184,0.22)" strokeWidth="1" fill="none" />
                <line
                  x1="12"
                  y1="12"
                  x2="12"
                  y2="7.5"
                  stroke="#E2E8F0"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  transform={`rotate(${clock?.hrDeg ?? 0} 12 12)`}
                />
                <line
                  x1="12"
                  y1="12"
                  x2="12"
                  y2="5.2"
                  stroke="#A5B4FC"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  transform={`rotate(${clock?.minDeg ?? 0} 12 12)`}
                />
                <line
                  x1="12"
                  y1="12"
                  x2="12"
                  y2="4.4"
                  stroke="#34D399"
                  strokeWidth="0.9"
                  strokeLinecap="round"
                  transform={`rotate(${clock?.secDeg ?? 0} 12 12)`}
                />
                <circle cx="12" cy="12" r="1.2" fill="#FFFFFF" />
              </svg>
            </div>
            <span className="font-mono text-[11px] font-semibold tabular-nums text-slate-100">
              {clock ? clock.timeStr : "--:--"}
            </span>
          </div>
        </div>
      </header>

      {/* 3. Split-Screen Main Container */}
      <main className="relative z-10 mx-auto flex min-h-[calc(100vh-88px)] max-w-7xl items-center px-4 pb-12 pt-4 sm:px-8 lg:px-10 lg:pb-16">
        <div className="grid w-full items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Hero / Welcome */}
          <section className="animate-fade-up lg:col-span-7 lg:pr-6">
            {/* Dynamic date label with short horizontal line */}
            <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-indigo-300/90 sm:text-xs">
              <span className="h-px w-8 bg-gradient-to-r from-indigo-400 to-emerald-400" />
              <span>{clock ? clock.dateLabel : "EWB INDIA — MKCE CHAPTER"}</span>
            </div>

            {/* White rounded brand badge + Welcome to / EWB MKCE PORTAL */}
            <div className="mt-7 flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-[#0B1026] shadow-[0_12px_36px_-8px_rgba(124,58,237,0.45)] sm:h-16 sm:w-16">
                <EwbEmblem className="h-9 w-9 sm:h-10 sm:w-10" />
              </div>
              <div>
                <div className="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
                  Welcome to
                </div>
                <div className="mt-0.5 font-display text-lg font-extrabold tracking-tight text-white sm:text-2xl">
                  EWB MKCE{" "}
                  <span className="bg-gradient-to-r from-indigo-300 via-violet-300 to-emerald-300 bg-clip-text text-transparent">
                    PORTAL
                  </span>
                </div>
              </div>
            </div>

            {/* Dynamic Time-of-Day Greeting */}
            <h1 className="mt-8 font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-[4rem]">
              {clock ? clock.greeting : "Welcome back"}
              <span
                className={cn(
                  "transition-colors duration-300",
                  isMember ? "text-violet-400" : "text-amber-400"
                )}
              >
                .
              </span>
            </h1>

            {/* Tagline & Subtitle */}
            <p className="mt-5 max-w-xl font-display text-lg font-semibold leading-snug text-slate-100 sm:text-xl">
              Events, treasury, certificates and team — one sign-in.
            </p>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-400 sm:text-[15px]">
              One unified portal for every EWB member and office bearer across campus —
              connected like the nodes above.
            </p>

            {/* Subtle Public Portal Link */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/events"
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#0F1629]/70 px-4 py-2.5 text-xs font-semibold text-slate-200 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500/40 hover:text-emerald-300"
              >
                Explore Public Portal
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/verify"
                className="text-xs font-medium text-slate-400 transition-colors hover:text-indigo-300"
              >
                Verify a certificate →
              </Link>
            </div>
          </section>

          {/* Right Column: Dual-Tab Glass Login Card */}
          <section className="animate-fade-up-delay-1 lg:col-span-5">
            <div className="relative mx-auto w-full max-w-[450px] overflow-hidden rounded-2xl border border-white/10 bg-[#0F1629]/80 shadow-2xl backdrop-blur-xl">
              {/* Top Gradient Accent Bar */}
              <div
                className={cn(
                  "h-1 w-full transition-all duration-300",
                  isMember
                    ? "bg-gradient-to-r from-[#7C3AED] via-[#6366F1] to-emerald-400"
                    : "bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500"
                )}
              />

              <div className="p-6 sm:p-7">
                {/* Card Header */}
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/95 text-[#0B1026] shadow-md">
                    <EwbEmblem className="h-6 w-6" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate font-display text-sm font-bold text-white">
                      EWB India — MKCE Chapter
                    </div>
                    <div className="truncate text-[11px] text-slate-400">
                      M. Kumarasamy College of Engineering
                    </div>
                  </div>
                </div>

                {/* Dual-Tab Role Switcher */}
                <div
                  className="mt-5 grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-[#060918]/80 p-1"
                  role="tablist"
                  aria-label="Account type"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isMember}
                    onClick={() => switchTab("member")}
                    className={cn(
                      "flex flex-col items-start rounded-lg px-3 py-2 text-left transition-all duration-200",
                      isMember
                        ? "bg-gradient-to-r from-[#7C3AED] to-[#6366F1] text-white shadow-[0_6px_20px_-8px_rgba(124,58,237,0.75)]"
                        : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                    )}
                  >
                    <span className="flex items-center gap-1.5 text-xs font-bold">
                      <UserRound className="h-3.5 w-3.5 shrink-0" />
                      Club Member
                    </span>
                    <span
                      className={cn(
                        "mt-0.5 pl-5 text-[10px]",
                        isMember ? "text-indigo-100/90" : "text-slate-500"
                      )}
                    >
                      Email or Register no.
                    </span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={!isMember}
                    onClick={() => switchTab("office_bearer")}
                    className={cn(
                      "flex flex-col items-start rounded-lg px-3 py-2 text-left transition-all duration-200",
                      !isMember
                        ? "bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-slate-950 shadow-[0_6px_20px_-8px_rgba(249,115,22,0.7)]"
                        : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                    )}
                  >
                    <span className="flex items-center gap-1.5 text-xs font-bold">
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                      Office Bearer
                    </span>
                    <span
                      className={cn(
                        "mt-0.5 pl-5 text-[10px]",
                        !isMember ? "text-slate-950/80 font-medium" : "text-slate-500"
                      )}
                    >
                      Admin ID
                    </span>
                  </button>
                </div>

                {/* Dynamic Heading & Icon */}
                <div className="mt-5 flex items-start gap-3">
                  <div
                    className={cn(
                      "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors duration-200",
                      isMember
                        ? "border-indigo-500/35 bg-indigo-500/15 text-indigo-300"
                        : "border-amber-500/35 bg-amber-500/15 text-amber-300"
                    )}
                  >
                    {isMember ? (
                      <UserRound className="h-4 w-4" />
                    ) : (
                      <ShieldCheck className="h-4 w-4" />
                    )}
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-bold tracking-tight text-white">
                      {isMember ? "Club Member sign-in" : "Office Bearer sign-in"}
                    </h2>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                      {isMember
                        ? "Use your registered email or register number and password."
                        : "For the 6 EWB office bearers and chapter coordinators."}
                    </p>
                  </div>
                </div>

                {!configured && (
                  <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-[11px] leading-relaxed text-amber-200">
                    <strong className="font-semibold">Demo preview mode:</strong> Supabase
                    credentials are not set yet — submitting opens a preview of the{" "}
                    {isMember ? "Member Portal" : "Admin Dashboard"}.
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-500/35 bg-red-500/10 p-3 text-xs leading-relaxed text-red-200"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Form */}
                <form onSubmit={handleLogin} className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="login-email"
                      className="mb-1.5 block text-xs font-semibold text-slate-300"
                    >
                      {isMember ? "Email / Register number" : "Official Email / Admin ID"}
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                      <input
                        id="login-email"
                        type="email"
                        autoComplete="username"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={
                          isMember ? "student@mkce.ac.in" : "ewb.bearer@mkce.ac.in"
                        }
                        required={configured}
                        className={cn(
                          "w-full rounded-xl border border-white/10 bg-[#060918]/85 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 transition-colors focus:outline-none",
                          isMember
                            ? "focus:border-indigo-400/70"
                            : "focus:border-amber-400/70"
                        )}
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="mb-1.5 block text-xs font-semibold text-slate-300"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                      <input
                        id="login-password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        required={configured}
                        className={cn(
                          "w-full rounded-xl border border-white/10 bg-[#060918]/85 py-2.5 pl-10 pr-11 text-sm text-white placeholder:text-slate-500 transition-colors focus:outline-none",
                          isMember
                            ? "focus:border-indigo-400/70"
                            : "focus:border-amber-400/70"
                        )}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <label className="flex cursor-pointer items-start gap-2.5 pt-0.5 select-none">
                    <input
                      type="checkbox"
                      checked={keepSignedIn}
                      onChange={(e) => setKeepSignedIn(e.target.checked)}
                      className={cn(
                        "mt-0.5 h-4 w-4 rounded border-white/20 bg-[#060918]",
                        isMember ? "accent-[#7C3AED]" : "accent-amber-500"
                      )}
                    />
                    <span className="leading-snug">
                      <span className="block text-xs font-medium text-slate-200">
                        Keep me signed in for 7 days
                      </span>
                      <span className="mt-0.5 block text-[11px] text-slate-500">
                        Only on your own phone or computer, not on a shared PC
                      </span>
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={loading}
                    className={cn(
                      "group mt-1 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-60",
                      isMember
                        ? "bg-gradient-to-r from-[#7C3AED] to-[#6366F1] text-white shadow-[0_10px_28px_-10px_rgba(124,58,237,0.85)] hover:from-[#8B5CF6] hover:to-[#7075F8]"
                        : "bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 text-slate-950 shadow-[0_10px_28px_-10px_rgba(249,115,22,0.8)] hover:from-amber-300 hover:via-orange-400 hover:to-rose-400"
                    )}
                  >
                    <span>
                      {loading
                        ? "Signing in..."
                        : isMember
                        ? "Sign in as Member"
                        : "Sign in as Office Bearer"}
                    </span>
                    {!loading && (
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    )}
                  </button>
                </form>

                {/* Card Footer */}
                <div className="mt-5 space-y-2.5 border-t border-white/[0.08] pt-4 text-center">
                  <p className="text-[11px] text-slate-400">
                    Forgot password? Contact your EWB office bearer or faculty coordinator.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2 text-[10px] font-medium text-slate-400">
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-[#060918]/75 px-2.5 py-0.5">
                      <Lock
                        className={cn(
                          "h-2.5 w-2.5",
                          isMember ? "text-emerald-400" : "text-amber-400"
                        )}
                      />
                      Protected connection
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500">
                    © 2026 EWB India – MKCE Chapter • Karur
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#060918] px-4 text-sm text-slate-400">
          Loading EWB MKCE Portal...
        </div>
      }
    >
      <LoginFormInner />
    </Suspense>
  );
}
