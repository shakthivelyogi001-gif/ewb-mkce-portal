"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ShieldCheck, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import type { PublicBudgetSummary } from "@/types/database";
import { formatCurrency } from "@/lib/utils";

export function PublicBudgetSection({
  summary,
  note,
}: {
  summary: PublicBudgetSummary;
  note?: string;
}) {
  if (!summary.visible) return null;

  const monthlyData = summary.monthly ?? [];

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="glass-card overflow-hidden rounded-3xl border border-emerald-500/20 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Open Chapter Treasury
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
              Transparent Budget Summary
            </h2>
            {note && (
              <p className="mt-1.5 max-w-2xl text-sm text-slate-400">{note}</p>
            )}
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/[0.08] bg-[#0B0F17]/80 p-5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-400">
              <span>Current Balance</span>
              <Wallet className="h-4 w-4 text-blue-400" />
            </div>
            <div className="mt-2 font-display text-2xl font-bold text-white">
              {formatCurrency(summary.balance ?? 0)}
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#0B0F17]/80 p-5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-400">
              <span>Total Funds Raised</span>
              <TrendingUp className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-2 font-display text-2xl font-bold text-emerald-400">
              {formatCurrency(summary.total_income ?? 0)}
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#0B0F17]/80 p-5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-400">
              <span>Total Utilized</span>
              <TrendingDown className="h-4 w-4 text-amber-400" />
            </div>
            <div className="mt-2 font-display text-2xl font-bold text-amber-300">
              {formatCurrency(summary.total_expense ?? 0)}
            </div>
          </div>
        </div>

        {monthlyData.length > 0 && (
          <div className="mt-6 h-64 w-full rounded-2xl border border-white/[0.08] bg-[#0B0F17]/60 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="month" stroke="#94A3B8" fontSize={12} />
                <YAxis stroke="#94A3B8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#111827",
                    border: "1px solid rgba(148,163,184,0.2)",
                    borderRadius: "12px",
                    color: "#F8FAFC",
                  }}
                />
                <Bar dataKey="income" name="Income (INR)" fill="#10B981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expense" name="Expense (INR)" fill="#3B82F6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  );
}

