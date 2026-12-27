"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Logo } from "@/components/Logo";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/admin";
  const urlError = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    urlError === "unauthorized_role"
      ? "Your account does not have an assigned office bearer role yet. Contact the Super Admin."
      : null
  );

  const configured = isSupabaseConfigured();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!configured) {
      router.push("/admin");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      if (!supabase) {
        setError("Supabase client unavailable.");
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

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();

      if (!profile?.role) {
        await supabase.auth.signOut();
        setError(
          "Signed in successfully, but no admin role is assigned to your profile yet. Ask the Super Admin to assign a role in Supabase."
        );
        return;
      }

      router.push(nextPath.startsWith("/admin") ? nextPath : "/admin");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-grid-pattern flex min-h-[85vh] items-center justify-center px-4 py-14">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>

        <div className="glass-card rounded-3xl p-6 sm:p-8">
          <div className="mb-6 text-center">
            <div className="mx-auto inline-flex rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-emerald-400">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h1 className="mt-3 font-display text-2xl font-bold text-white">
              Shared Office Bearer Login
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              All 6 office bearers can sign in simultaneously using the same shared
              Login ID and password. Public visitors do not need to log in.
            </p>
          </div>

          {!configured && (
            <div className="mb-5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-200">
              <strong className="font-semibold">Supabase not connected yet:</strong>{" "}
              Copy <code>.env.local.example</code> to <code>.env.local</code> and add
              your project URL & anon key for live authentication. You can still preview
              the dashboard in Demo Mode below.
            </div>
          )}

          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Official Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="officebearer@mkce.ac.in"
                required={configured}
                className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500/50 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required={configured}
                className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500/50 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-3 text-sm font-semibold text-slate-950 transition-all hover:from-emerald-400 hover:to-teal-400 disabled:opacity-60"
            >
              <Lock className="h-4 w-4" />
              {configured
                ? loading
                  ? "Signing in..."
                  : "Sign In to Admin Dashboard"
                : "Open Dashboard (Demo Preview)"}
            </button>
          </form>

          <div className="mt-6 rounded-2xl border border-white/[0.06] bg-[#0B0F17]/70 p-4 text-[11px] text-slate-400">
            <div className="font-semibold text-slate-300">Concurrent Shared Access</div>
            <ul className="mt-2 space-y-1">
              <li>• Multiple team members can stay signed in with the <span className="text-emerald-300">same Login ID</span> at the same time.</li>
              <li>• Assign that single account <code className="text-blue-300">super_admin</code> for full access to Events, Treasury, Team, Certificates & Settings.</li>
            </ul>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-emerald-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Public Portal
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70vh] items-center justify-center text-sm text-slate-400">
          Loading login portal...
        </div>
      }
    >
      <LoginFormInner />
    </Suspense>
  );
}

