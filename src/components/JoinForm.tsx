"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Send } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const joinSchema = z.object({
  name: z.string().min(2, "Enter your full name"),
  reg_no: z.string().min(6, "Enter a valid MKCE Register Number"),
  department: z.string().min(2, "Select your department"),
  year: z.string().min(1, "Select your current year"),
  email: z.string().email("Enter a valid email address"),
  phone: z.string().min(10, "Enter a valid 10-digit mobile number"),
  interests: z.string().min(3, "Mention at least one area of interest"),
  reason: z.string().min(15, "Share at least 15 characters on why you want to join"),
});

type JoinFormValues = z.infer<typeof joinSchema>;

const DEPARTMENTS = [
  "CSE",
  "IT",
  "AI & DS",
  "AI & ML",
  "ECE",
  "EEE",
  "Mechanical Engineering",
  "Civil Engineering",
  "CSBS",
  "MBA / Other",
];

export function JoinForm() {
  const [submitted, setSubmitted] = useState(false);
  const [demoNotice, setDemoNotice] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<JoinFormValues>({
    resolver: zodResolver(joinSchema),
    defaultValues: {
      department: "CSE",
      year: "II Year",
    },
  });

  const onSubmit = async (values: JoinFormValues) => {
    setSubmitError(null);
    setDemoNotice(false);

    if (!isSupabaseConfigured()) {
      setDemoNotice(true);
      setSubmitted(true);
      reset();
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setSubmitError("Unable to initialize database connection.");
      return;
    }

    const { error } = await supabase.from("recruitment_applications").insert({
      ...values,
      status: "pending",
    });

    if (error) {
      setSubmitError(error.message || "Could not submit your application. Please try again.");
      return;
    }

    setSubmitted(true);
    reset();
  };

  if (submitted) {
    return (
      <div className="glass-card rounded-3xl border border-emerald-500/35 p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
        <h2 className="mt-4 font-display text-2xl font-bold text-white">
          Application Received!
        </h2>
        <p className="mt-2 text-sm text-slate-300">
          Thank you for applying to{" "}
          <strong className="text-emerald-300">EWB India — MKCE Chapter</strong>. Our
          Secretary & PR team will review your application and reach out via email.
        </p>
        {demoNotice && (
          <p className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
            Demo mode: Connect your Supabase credentials in <code>.env.local</code> to
            persist applications to PostgreSQL.
          </p>
        )}
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-6 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white hover:border-emerald-500/40"
        >
          Submit Another Application
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="glass-card space-y-5 rounded-3xl p-6 sm:p-8"
      noValidate
    >
      {submitError && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
          {submitError}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-300">
            Full Name *
          </label>
          <input
            {...register("name")}
            placeholder="e.g., Arjun Kumar S"
            className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500/50 focus:outline-none"
          />
          {errors.name && (
            <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-300">
            MKCE Register No *
          </label>
          <input
            {...register("reg_no")}
            placeholder="e.g., 927623BCS001"
            className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-4 py-2.5 font-mono text-sm uppercase text-white placeholder:normal-case placeholder:text-slate-500 focus:border-emerald-500/50 focus:outline-none"
          />
          {errors.reg_no && (
            <p className="mt-1 text-xs text-red-400">{errors.reg_no.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-300">
            Department *
          </label>
          <select
            {...register("department")}
            className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-4 py-2.5 text-sm text-white focus:border-emerald-500/50 focus:outline-none"
          >
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-300">
            Year of Study *
          </label>
          <select
            {...register("year")}
            className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-4 py-2.5 text-sm text-white focus:border-emerald-500/50 focus:outline-none"
          >
            <option value="I Year">I Year</option>
            <option value="II Year">II Year</option>
            <option value="III Year">III Year</option>
            <option value="IV Year">IV Year</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-300">
            Email Address *
          </label>
          <input
            type="email"
            {...register("email")}
            placeholder="student@mkce.ac.in"
            className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500/50 focus:outline-none"
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-300">
            Phone / WhatsApp Number *
          </label>
          <input
            type="tel"
            {...register("phone")}
            placeholder="9876543210"
            className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500/50 focus:outline-none"
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-red-400">{errors.phone.message}</p>
          )}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-slate-300">
          Areas of Interest *
        </label>
        <input
          {...register("interests")}
          placeholder="e.g., Clean Water, Solar Energy, IoT, Event Management, Media & PR"
          className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500/50 focus:outline-none"
        />
        {errors.interests && (
          <p className="mt-1 text-xs text-red-400">{errors.interests.message}</p>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-slate-300">
          Why do you want to join EWB MKCE? *
        </label>
        <textarea
          rows={4}
          {...register("reason")}
          placeholder="Tell us about your motivation, skills, or a community problem you want to solve..."
          className="w-full rounded-xl border border-white/10 bg-[#0B0F17] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500/50 focus:outline-none"
        />
        {errors.reason && (
          <p className="mt-1 text-xs text-red-400">{errors.reason.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-3.5 text-sm font-semibold text-slate-950 transition-all hover:from-emerald-400 hover:to-teal-400 disabled:opacity-60"
      >
        <Send className="h-4 w-4" />
        {isSubmitting ? "Submitting Application..." : "Submit Membership Application"}
      </button>
    </form>
  );
}

