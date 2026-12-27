"use client";

import { useMemo, useState } from "react";
import Papa from "papaparse";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Plus,
  Receipt,
  Trash2,
  TrendingDown,
  TrendingUp,
  Upload,
  Wallet,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getSignedReceiptUrl, uploadFileToBucket } from "@/lib/supabase/storage";
import type {
  EventRecord,
  PublicBudgetSetting,
  TransactionType,
  TreasuryTransaction,
} from "@/types/database";
import { formatCurrency, formatDate } from "@/lib/utils";

interface TreasuryManagerProps {
  transactions: TreasuryTransaction[];
  events: EventRecord[];
  publicBudget: PublicBudgetSetting;
  userId: string | null;
  onRefresh: () => Promise<void>;
  isDemo: boolean;
  setDemoTransactions: React.Dispatch<React.SetStateAction<TreasuryTransaction[]>>;
  setDemoPublicBudget: React.Dispatch<React.SetStateAction<PublicBudgetSetting>>;
}

const INCOME_CATEGORIES = ["Sponsorships", "Club Fund", "Registration Fees", "Donations", "Other"];
const EXPENSE_CATEGORIES = ["Venue", "Prizes", "Refreshments", "Printing", "Equipment", "Travel", "Other"];

export function TreasuryManager({
  transactions,
  events,
  publicBudget,
  userId,
  onRefresh,
  isDemo,
  setDemoTransactions,
  setDemoPublicBudget,
}: TreasuryManagerProps) {
  const [type, setType] = useState<TransactionType>("expense");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Venue");
  const [amount, setAmount] = useState("");
  const [txDate, setTxDate] = useState(new Date().toISOString().slice(0, 10));
  const [eventId, setEventId] = useState("");
  const [notes, setNotes] = useState("");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const summary = useMemo(() => {
    let income = 0;
    let expense = 0;
    const monthMap = new Map<string, { month: string; income: number; expense: number }>();

    for (const tx of transactions) {
      const amt = Number(tx.amount) || 0;
      if (tx.type === "income") income += amt;
      else expense += amt;

      const mKey = tx.transaction_date.slice(0, 7);
      const entry = monthMap.get(mKey) ?? { month: mKey, income: 0, expense: 0 };
      if (tx.type === "income") entry.income += amt;
      else entry.expense += amt;
      monthMap.set(mKey, entry);
    }

    return {
      income,
      expense,
      balance: income - expense,
      monthly: Array.from(monthMap.values()).sort((a, b) => a.month.localeCompare(b.month)),
    };
  }, [transactions]);

  const handleTogglePublicBudget = async () => {
    const next = { ...publicBudget, visible: !publicBudget.visible };
    if (isDemo) {
      setDemoPublicBudget(next);
      return;
    }
    const supabase = createClient();
    if (!supabase) return;
    const { error: updErr } = await supabase
      .from("site_settings")
      .update({ value: next })
      .eq("key", "public_budget");
    if (updErr) {
      setError(updErr.message);
      return;
    }
    setStatusMsg(
      next.visible
        ? "Public transparent budget summary is now visible on Home page."
        : "Public budget summary is now hidden."
    );
    await onRefresh();
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMsg(null);
    const numAmount = Number(amount);
    if (!title.trim() || !numAmount || numAmount <= 0) {
      setError("Enter a valid title and positive amount.");
      return;
    }

    setSaving(true);
    try {
      let receiptPath: string | null = null;
      if (receiptFile) {
        if (isDemo) {
          receiptPath = URL.createObjectURL(receiptFile);
        } else {
          const upload = await uploadFileToBucket("treasury-receipts", receiptFile, "bills");
          if (upload.error) {
            setError(upload.error);
            return;
          }
          receiptPath = upload.path;
        }
      }

      const payload = {
        type,
        title: title.trim(),
        category,
        amount: numAmount,
        transaction_date: txDate,
        event_id: eventId || null,
        receipt_url: receiptPath,
        notes: notes.trim(),
        added_by: userId,
      };

      if (isDemo) {
        setDemoTransactions((prev) => [
          {
            id: `tx-${Date.now()}`,
            ...payload,
            created_at: new Date().toISOString(),
          },
          ...prev,
        ]);
      } else {
        const supabase = createClient();
        if (!supabase) return;
        const { error: insErr } = await supabase
          .from("treasury_transactions")
          .insert(payload);
        if (insErr) {
          setError(insErr.message);
          return;
        }
        await onRefresh();
      }

      setTitle("");
      setAmount("");
      setNotes("");
      setReceiptFile(null);
      setStatusMsg("Transaction logged successfully.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this financial transaction?")) return;
    if (isDemo) {
      setDemoTransactions((prev) => prev.filter((t) => t.id !== id));
      return;
    }
    const supabase = createClient();
    if (!supabase) return;
    await supabase.from("treasury_transactions").delete().eq("id", id);
    await onRefresh();
  };

  const handleExportCsv = () => {
    const rows = transactions.map((tx) => ({
      Date: tx.transaction_date,
      Type: tx.type,
      Title: tx.title,
      Category: tx.category,
      Amount_INR: tx.amount,
      Event: events.find((e) => e.id === tx.event_id)?.title || "",
      Notes: tx.notes || "",
    }));
    const csv = Papa.unparse(rows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ewb-mkce-treasury-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const openReceipt = async (pathOrUrl: string) => {
    const signed = isDemo ? pathOrUrl : await getSignedReceiptUrl(pathOrUrl);
    if (signed) {
      window.open(signed, "_blank", "noopener,noreferrer");
    } else {
      setError("Could not generate secure receipt link.");
    }
  };

  const categories = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            Treasury & Budget Tracker
          </h2>
          <p className="text-sm text-slate-400">
            Track sponsorships, funds, expenses, and private bill receipts.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleTogglePublicBudget}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
              publicBudget.visible
                ? "border-emerald-500/35 bg-emerald-500/12 text-emerald-300"
                : "border-white/15 bg-white/5 text-slate-300"
            }`}
          >
            {publicBudget.visible ? (
              <Eye className="h-4 w-4" />
            ) : (
              <EyeOff className="h-4 w-4" />
            )}
            Public Summary: {publicBudget.visible ? "Visible" : "Hidden"}
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-blue-500/30 bg-blue-500/15 px-4 py-2 text-xs font-semibold text-blue-200 hover:bg-blue-500/25"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-200">
          {statusMsg}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
          {error}
        </div>
      )}

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="glass-card rounded-2xl border border-blue-500/25 p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Total Club Balance</span>
            <Wallet className="h-4 w-4 text-blue-400" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-white">
            {formatCurrency(summary.balance)}
          </div>
        </div>
        <div className="glass-card rounded-2xl border border-emerald-500/25 p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Total Income</span>
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-emerald-400">
            {formatCurrency(summary.income)}
          </div>
        </div>
        <div className="glass-card rounded-2xl border border-amber-500/25 p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Total Expenses</span>
            <TrendingDown className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-amber-300">
            {formatCurrency(summary.expense)}
          </div>
        </div>
      </div>

      {/* Chart + Add Form */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-card rounded-2xl p-5 lg:col-span-7">
          <h3 className="font-display text-base font-bold text-white">
            Monthly Income vs. Expense
          </h3>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.monthly}>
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
        </div>

        <form onSubmit={handleAdd} className="glass-card space-y-3.5 rounded-2xl p-5 lg:col-span-5">
          <h3 className="flex items-center gap-2 font-display text-base font-bold text-white">
            <Plus className="h-4 w-4 text-emerald-400" />
            Log Transaction
          </h3>

          <div className="grid grid-cols-2 gap-2">
            {(["income", "expense"] as TransactionType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setType(t);
                  setCategory(t === "income" ? "Sponsorships" : "Venue");
                }}
                className={`rounded-xl py-2 text-xs font-semibold capitalize transition-colors ${
                  type === t
                    ? t === "income"
                      ? "bg-emerald-500 text-slate-950"
                      : "bg-blue-500 text-white"
                    : "border border-white/10 bg-[#0B0F17] text-slate-400"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <input
            placeholder="Title (e.g., GreenGrid Sponsorship)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2 text-sm text-white"
          />

          <div className="grid grid-cols-2 gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#0B0F17] px-3 py-2 text-sm text-white"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="number"
              min="1"
              step="0.01"
              placeholder="Amount (₹)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              className="rounded-xl border border-white/10 bg-[#0B0F17] px-3 py-2 text-sm text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              value={txDate}
              onChange={(e) => setTxDate(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#0B0F17] px-3 py-2 text-xs text-white"
            />
            <select
              value={eventId}
              onChange={(e) => setEventId(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#0B0F17] px-3 py-2 text-xs text-white"
            >
              <option value="">General Club Fund</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title}
                </option>
              ))}
            </select>
          </div>

          <input
            placeholder="Notes / bill reference (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2 text-xs text-white"
          />

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-white/15 bg-[#0B0F17]/70 px-3.5 py-2.5 text-xs text-slate-300 hover:border-emerald-500/40">
            <span className="truncate">
              {receiptFile ? receiptFile.name : "Attach Bill / Receipt (Image or PDF)"}
            </span>
            <Upload className="h-4 w-4 shrink-0 text-emerald-400" />
            <input
              type="file"
              accept="image/*,application/pdf"
              className="hidden"
              onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
            />
          </label>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-xl bg-emerald-500 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
          >
            {saving ? "Logging..." : "Save Transaction"}
          </button>
        </form>
      </div>

      {/* Ledger Table */}
      <div className="glass-card overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
          <h3 className="font-display text-base font-bold text-white">
            Transactions Ledger ({transactions.length})
          </h3>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-300 hover:text-blue-200"
          >
            <Download className="h-3.5 w-3.5" /> CSV
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#0B0F17]/70 text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Receipt</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-white/[0.02]">
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-400">
                    {formatDate(tx.transaction_date)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-white">{tx.title}</div>
                    {tx.notes && <div className="text-xs text-slate-500">{tx.notes}</div>}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-xs text-slate-300">
                      {tx.category}
                    </span>
                  </td>
                  <td
                    className={`whitespace-nowrap px-4 py-3 font-mono text-sm font-semibold ${
                      tx.type === "income" ? "text-emerald-400" : "text-amber-300"
                    }`}
                  >
                    {tx.type === "income" ? "+" : "-"}
                    {formatCurrency(Number(tx.amount))}
                  </td>
                  <td className="px-4 py-3">
                    {tx.receipt_url ? (
                      <button
                        type="button"
                        onClick={() => openReceipt(tx.receipt_url!)}
                        className="inline-flex items-center gap-1 rounded-lg border border-blue-500/30 bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-300"
                      >
                        <Receipt className="h-3.5 w-3.5" /> View
                      </button>
                    ) : (
                      <span className="text-xs text-slate-500">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(tx.id)}
                      className="rounded-lg p-1.5 text-red-400 hover:bg-red-500/15"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

