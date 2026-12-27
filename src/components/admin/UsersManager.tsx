"use client";

import { useState } from "react";
import { Shield } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Profile, UserRole } from "@/types/database";

interface UsersManagerProps {
  profiles: Profile[];
  onRefresh: () => Promise<void>;
  isDemo: boolean;
}

export function UsersManager({ profiles, onRefresh, isDemo }: UsersManagerProps) {
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const handleRoleChange = async (userId: string, role: UserRole | "") => {
    if (isDemo) {
      setMsg("Role updates require a connected Supabase project.");
      return;
    }
    setUpdatingId(userId);
    setMsg(null);
    setErr(null);
    try {
      const supabase = createClient();
      if (!supabase) return;
      const { error } = await supabase
        .from("profiles")
        .update({ role: role === "" ? null : role })
        .eq("id", userId);
      if (error) {
        setErr(error.message);
        return;
      }
      setMsg("Updated user role successfully.");
      await onRefresh();
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">
          User Role Management
        </h2>
        <p className="text-sm text-slate-400">
          Assign office bearer roles enforced by Supabase Row Level Security (RLS).
        </p>
      </div>

      {msg && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-200">
          {msg}
        </div>
      )}
      {err && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
          {err}
        </div>
      )}

      {isDemo ? (
        <div className="glass-card rounded-2xl border border-amber-500/25 p-6 text-sm text-amber-100">
          <div className="flex items-center gap-2 font-semibold text-amber-300">
            <Shield className="h-4 w-4" /> Supabase Auth Integration Required
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">
            Once connected to Supabase, all Auth users automatically appear in{" "}
            <code>public.profiles</code> with <code>role = NULL</code> until a Super Admin
            promotes them to <code>super_admin</code>, <code>treasurer</code>, or{" "}
            <code>pr_secretary</code> here.
          </p>
        </div>
      ) : (
        <div className="glass-card overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#0B0F17]/70 text-xs uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Assigned Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {profiles.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-medium text-white">
                      {p.full_name || "Office Bearer"}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-400">{p.email}</td>
                    <td className="px-4 py-3">
                      <select
                        value={p.role ?? ""}
                        disabled={updatingId === p.id}
                        onChange={(e) =>
                          handleRoleChange(p.id, e.target.value as UserRole | "")
                        }
                        className="rounded-lg border border-white/15 bg-[#0B0F17] px-3 py-1.5 text-xs text-white"
                      >
                        <option value="">No Access (Revoked)</option>
                        <option value="super_admin">Super Admin</option>
                        <option value="treasurer">Treasurer</option>
                        <option value="pr_secretary">PR & Secretary</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

