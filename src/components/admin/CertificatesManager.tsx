"use client";

import { useState } from "react";
import Papa from "papaparse";
import { Award, FileSpreadsheet, Plus, Trash2, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { uploadFileToBucket } from "@/lib/supabase/storage";
import type { CertificateRecord } from "@/types/database";
import { formatDate, safeUrl } from "@/lib/utils";

interface CertificatesManagerProps {
  certificates: CertificateRecord[];
  onRefresh: () => Promise<void>;
  isDemo: boolean;
  setDemoCertificates: React.Dispatch<React.SetStateAction<CertificateRecord[]>>;
}

export function CertificatesManager({
  certificates,
  onRefresh,
  isDemo,
  setDemoCertificates,
}: CertificatesManagerProps) {
  const [certId, setCertId] = useState("");
  const [studentName, setStudentName] = useState("");
  const [department, setDepartment] = useState("");
  const [eventName, setEventName] = useState("");
  const [issueDate, setIssueDate] = useState(new Date().toISOString().slice(0, 10));
  const [achievement, setAchievement] = useState("Participation");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      let pdfUrl: string | null = null;
      if (pdfFile) {
        if (isDemo) {
          pdfUrl = URL.createObjectURL(pdfFile);
        } else {
          const upload = await uploadFileToBucket("certificates", pdfFile, "pdfs");
          if (upload.error) {
            setError(upload.error);
            return;
          }
          pdfUrl = upload.publicUrl;
        }
      }

      const payload = {
        cert_id: certId.trim().toUpperCase(),
        student_name: studentName.trim(),
        department: department.trim(),
        event_name: eventName.trim(),
        issue_date: issueDate,
        achievement: achievement.trim() || "Participation",
        pdf_url: pdfUrl,
      };

      if (isDemo) {
        setDemoCertificates((prev) => [{ id: `cert-${Date.now()}`, ...payload }, ...prev]);
      } else {
        const supabase = createClient();
        if (!supabase) return;
        const { error: insErr } = await supabase.from("certificates").insert(payload);
        if (insErr) {
          setError(insErr.message);
          return;
        }
        await onRefresh();
      }

      setCertId("");
      setStudentName("");
      setDepartment("");
      setEventName("");
      setAchievement("Participation");
      setPdfFile(null);
      setMessage("Certificate issued successfully.");
    } finally {
      setSaving(false);
    }
  };

  const handleCsvImport = async (file: File) => {
    setError(null);
    setMessage(null);

    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const rows = results.data
          .map((r) => ({
            cert_id: (r.cert_id || r.CERT_ID || "").trim().toUpperCase(),
            student_name: (r.student_name || r.STUDENT_NAME || "").trim(),
            department: (r.department || r.dept || r.DEPT || "").trim(),
            event_name: (r.event_name || r.EVENT_NAME || "").trim(),
            issue_date: (r.issue_date || r.ISSUE_DATE || new Date().toISOString().slice(0, 10)).trim(),
            achievement: (r.achievement || r.ACHIEVEMENT || "Participation").trim(),
            pdf_url: null,
          }))
          .filter((r) => r.cert_id && r.student_name && r.event_name);

        if (rows.length === 0) {
          setError(
            "No valid rows found. Ensure CSV headers include: cert_id, student_name, dept, event_name, issue_date, achievement"
          );
          return;
        }

        if (isDemo) {
          setDemoCertificates((prev) => [
            ...rows.map((r, i) => ({ id: `csv-${Date.now()}-${i}`, ...r })),
            ...prev,
          ]);
          setMessage(`Imported ${rows.length} certificates (Demo Mode).`);
          return;
        }

        const supabase = createClient();
        if (!supabase) return;
        const { error: upErr } = await supabase
          .from("certificates")
          .upsert(rows, { onConflict: "cert_id" });
        if (upErr) {
          setError(upErr.message);
          return;
        }
        setMessage(`Successfully imported ${rows.length} certificates.`);
        await onRefresh();
      },
      error: (err) => setError(err.message),
    });
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Remove this certificate record?")) return;
    if (isDemo) {
      setDemoCertificates((prev) => prev.filter((c) => c.id !== id));
      return;
    }
    const supabase = createClient();
    if (!supabase) return;
    await supabase.from("certificates").delete().eq("id", id);
    await onRefresh();
  };

  const downloadSampleCsv = () => {
    const sample = Papa.unparse([
      {
        cert_id: "EWB-MKCE-2027-001",
        student_name: "Sample Student",
        dept: "CSE",
        event_name: "EcoHack 2027",
        issue_date: "2027-01-20",
        achievement: "Finalist",
      },
    ]);
    const blob = new Blob([sample], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ewb-certificates-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            Certificate Manager
          </h2>
          <p className="text-sm text-slate-400">
            Issue individual certificates or bulk import records via CSV.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={downloadSampleCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200"
          >
            <FileSpreadsheet className="h-4 w-4 text-blue-400" />
            CSV Template
          </button>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-500 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-400">
            <Upload className="h-4 w-4" />
            Bulk Import CSV
            <input
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleCsvImport(f);
                e.target.value = "";
              }}
            />
          </label>
        </div>
      </div>

      {message && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-200">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
          {error}
        </div>
      )}

      <form onSubmit={handleAdd} className="glass-card grid gap-3 rounded-2xl p-5 sm:grid-cols-3">
        <div className="sm:col-span-3 flex items-center gap-2 text-sm font-semibold text-white">
          <Plus className="h-4 w-4 text-emerald-400" /> Issue Single Certificate
        </div>
        <input
          placeholder="Certificate ID (EWB-MKCE-2027-001)"
          value={certId}
          onChange={(e) => setCertId(e.target.value)}
          required
          className="rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2 font-mono text-xs uppercase text-white"
        />
        <input
          placeholder="Student Name"
          value={studentName}
          onChange={(e) => setStudentName(e.target.value)}
          required
          className="rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2 text-sm text-white"
        />
        <input
          placeholder="Department"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          required
          className="rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2 text-sm text-white"
        />
        <input
          placeholder="Event Name"
          value={eventName}
          onChange={(e) => setEventName(e.target.value)}
          required
          className="rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2 text-sm text-white"
        />
        <input
          type="date"
          value={issueDate}
          onChange={(e) => setIssueDate(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2 text-sm text-white"
        />
        <input
          placeholder="Achievement (e.g., 1st Place / Participation)"
          value={achievement}
          onChange={(e) => setAchievement(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#0B0F17] px-3.5 py-2 text-sm text-white"
        />
        <div className="sm:col-span-2">
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-white/15 bg-[#0B0F17]/70 px-3.5 py-2 text-xs text-slate-300">
            <span className="truncate">
              {pdfFile ? pdfFile.name : "Attach Certificate PDF (optional)"}
            </span>
            <Award className="h-4 w-4 text-emerald-400" />
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
            />
          </label>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
        >
          {saving ? "Issuing..." : "Add Certificate"}
        </button>
      </form>

      <div className="glass-card overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#0B0F17]/70 text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">Certificate ID</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Achievement</th>
                <th className="px-4 py-3">Issued</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {certificates.map((c) => (
                <tr key={c.id} className="hover:bg-white/[0.02]">
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-emerald-300">
                    {c.cert_id}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-white">{c.student_name}</div>
                    <div className="text-xs text-slate-400">{c.department}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-300">{c.event_name}</td>
                  <td className="px-4 py-3 text-xs text-amber-300">{c.achievement}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-400">
                    {formatDate(c.issue_date)}
                    {c.pdf_url && (
                      <a
                        href={safeUrl(c.pdf_url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-2 text-blue-400 underline"
                      >
                        PDF
                      </a>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(c.id)}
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

