"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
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
import { cn } from "@/lib/utils";

type LoginTab = "member" | "office_bearer";

const ADMIN_ROLES = new Set(["super_admin", "treasurer", "pr_secretary"]);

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

      // If role is NULL, allow them into /events safely? No — show clear activation message
      // unless they're meant to view public events; keeping auth strict and clean:
      await supabase.auth.signOut();
      setError(
        "Your Club Member profile is not activated yet. Contact an EWB office bearer or faculty coordinator."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-grid-pattern relative flex min-h-[88vh] items-center justify-center overflow-hidden px-4 py-10 sm:py-14">
      {/* Subtle Ambient Glows */}
      <div
        className={cn(
          "pointer-events-none absolute -top-24 left-1/4 h-80 w-80 rounded-full blur-[130px] transition-colors duration-500",
          isMember ? "bg-emerald-500/14" : "bg-amber-500/14"
        )}
      />
      <div
        className={cn(
          "pointer-events-none absolute -bottom-24 right-1/4 h-80 w-80 rounded-full blur-[130px] transition-colors duration-500",
          isMember ? "bg-blue-500/14" : "bg-rose-500/12"
        )}
      />

      <div className="relative w-full max-w-[460px]">
        {/* Back link */}
        <div className="mb-5 flex justify-center sm:justify-start">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#111827]/70 px-3.5 py-1.5 text-xs font-medium text-slate-300 backdrop-blur-md transition-colors hover:border-emerald-500/40 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Portal
          </Link>
        </div>

        {/* Main Glass Auth Card */}
        <div className="glass-card animate-fade-up overflow-hidden rounded-[28px] border border-white/10 shadow-2xl">
          {/* Top Accent Strip */}
          <div
            className={cn(
              "h-1 w-full transition-all duration-300",
              isMember
                ? "bg-gradient-to-r from-emerald-400 via-teal-400 to-blue-500"
                : "bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500"
            )}
          />

          <div className="p-6 sm:p-8">
            {/* 1. Brand Header */}
            <div className="flex flex-col items-center text-center">
              <div
                className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-2xl border transition-all duration-300",
                  isMember
                    ? "border-emerald-500/35 bg-gradient-to-br from-emerald-500/20 to-blue-500/20 text-emerald-400 shadow-[0_0_24px_-6px_rgba(16,185,129,0.5)]"
                    : "border-amber-500/35 bg-gradient-to-br from-amber-500/20 to-rose-500/20 text-amber-400 shadow-[0_0_24px_-6px_rgba(245,158,11,0.5)]"
                )}
              >
                <svg
                  viewBox="0 0 36 36"
                  className="h-6 w-6"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <circle cx="18" cy="18" r="13" stroke="currentColor" strokeWidth="2.1" />
                  <ellipse
                    cx="18"
                    cy="18"
                    rx="6.2"
                    ry="13"
                    stroke={isMember ? "#3B82F6" : "#FB7185"}
                    strokeWidth="1.6"
                  />
                  <path d="M5.5 18H30.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  <circle cx="18" cy="18" r="2.2" fill="currentColor" />
                </svg>
              </div>
              <div className="mt-3 font-display text-lg font-bold tracking-tight text-white">
                EWB India — <span className={isMember ? "text-emerald-400" : "text-amber-400"}>MKCE Chapter</span>
              </div>
              <p className="mt-0.5 text-xs font-medium text-slate-400">
                M. Kumarasamy College of Engineering, Karur
              </p>
            </div>

            {/* 2. Dual-Tab Role Switcher */}
            <div
              className="mt-6 grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-[#0B0F17]/90 p-1.5"
              role="tablist"
              aria-label="Login role selector"
            >
              <button
                type="button"
                role="tab"
                aria-selected={isMember}
                onClick={() => switchTab("member")}
                className={cn(
                  "flex flex-col items-start rounded-xl px-3 py-2.5 text-left transition-all duration-200 sm:px-3.5",
                  isMember
                    ? "border border-emerald-500/35 bg-gradient-to-br from-emerald-500/18 via-teal-500/12 to-blue-500/15 text-white shadow-[0_6px_18px_-10px_rgba(16,185,129,0.55)]"
                    : "border border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                )}
              >
                <span className="flex items-center gap-1.5 text-xs font-bold sm:text-[13px]">
                  <UserRound
                    className={cn(
                      "h-3.5 w-3.5 shrink-0",
                      isMember ? "text-emerald-400" : "text-slate-500"
                    )}
                  />
                  Club Member
                </span>
                <span
                  className={cn(
                    "mt-0.5 pl-5 text-[10px] sm:text-[11px]",
                    isMember ? "text-emerald-200/80" : "text-slate-500"
                  )}
                >
                  Email / Register no.
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={!isMember}
                onClick={() => switchTab("office_bearer")}
                className={cn(
                  "flex flex-col items-start rounded-xl px-3 py-2.5 text-left transition-all duration-200 sm:px-3.5",
                  !isMember
                    ? "border border-amber-500/40 bg-gradient-to-br from-amber-500/18 via-orange-500/14 to-rose-500/15 text-white shadow-[0_6px_18px_-10px_rgba(245,158,11,0.55)]"
                    : "border border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                )}
              >
                <span className="flex items-center gap-1.5 text-xs font-bold sm:text-[13px]">
                  <ShieldCheck
                    className={cn(
                      "h-3.5 w-3.5 shrink-0",
                      !isMember ? "text-amber-400" : "text-slate-500"
                    )}
                  />
                  Office Bearer
                </span>
                <span
                  className={cn(
                    "mt-0.5 pl-5 text-[10px] sm:text-[11px]",
                    !isMember ? "text-amber-200/80" : "text-slate-500"
                  )}
                >
                  Incharge / Admin ID
                </span>
              </button>
            </div>

            {/* Active Tab Heading */}
            <div className="mt-6">
              <h1 className="font-display text-2xl font-bold tracking-tight text-white">
                {isMember ? "Club Member sign-in" : "Office Bearer sign-in"}
              </h1>
              <p className="mt-1 text-sm text-slate-400">
                {isMember
                  ? "Use your registered email or register number and password."
                  : "For the 6 EWB office bearers and chapter coordinators."}
              </p>
            </div>

            {!configured && (
              <div className="mt-5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-200">
                <strong className="font-semibold">Demo preview mode:</strong> Supabase
                credentials are not configured yet, so submitting opens a preview of the{" "}
                {isMember ? "Member Portal" : "Admin Dashboard"}.
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-500/35 bg-red-500/10 p-3.5 text-xs leading-relaxed text-red-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <span>{error}</span>
              </div>
            )}

            {/* 3. Inputs & Controls */}
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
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
                      "w-full rounded-xl border border-white/10 bg-[#0B0F17] py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 transition-colors focus:outline-none",
                      isMember
                        ? "focus:border-emerald-500/55"
                        : "focus:border-amber-500/55"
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
                      "w-full rounded-xl border border-white/10 bg-[#0B0F17] py-3 pl-10 pr-11 text-sm text-white placeholder:text-slate-500 transition-colors focus:outline-none",
                      isMember
                        ? "focus:border-emerald-500/55"
                        : "focus:border-amber-500/55"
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

              {/* Keep me signed in */}
              <div className="pt-0.5">
                <label className="flex cursor-pointer items-start gap-2.5 select-none">
                  <input
                    type="checkbox"
                    checked={keepSignedIn}
                    onChange={(e) => setKeepSignedIn(e.target.checked)}
                    className={cn(
                      "mt-0.5 h-4 w-4 rounded border-white/20 bg-[#0B0F17]",
                      isMember ? "accent-emerald-500" : "accent-amber-500"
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
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className={cn(
                  "group mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-60",
                  isMember
                    ? "bg-gradient-to-r from-emerald-500 via-teal-500 to-blue-500 text-slate-950 shadow-lg shadow-emerald-950/50 hover:from-emerald-400 hover:via-teal-400 hover:to-blue-400"
                    : "bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 text-slate-950 shadow-lg shadow-orange-950/50 hover:from-amber-300 hover:via-orange-400 hover:to-rose-400"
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

            {/* Helper & Security Footer */}
            <div className="mt-6 space-y-2.5 border-t border-white/[0.08] pt-5 text-center">
              <p className="text-[11px] text-slate-400">
                Forgot password? Contact your EWB office bearer or faculty coordinator.
              </p>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.06] bg-[#0B0F17]/70 px-3 py-1 text-[10px] font-medium tracking-wide text-slate-400">
                <Lock className={cn("h-3 w-3", isMember ? "text-emerald-400" : "text-amber-400")} />
                Protected connection • EWB India – MKCE Chapter
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-grid-pattern flex min-h-[80vh] items-center justify-center px-4 text-sm text-slate-400">
          Loading sign-in portal...
        </div>
      }
    >
      <LoginFormInner />
    </Suspense>
  );
}
