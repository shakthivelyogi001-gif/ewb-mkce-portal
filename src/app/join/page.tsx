import { UserPlus } from "lucide-react";
import { JoinForm } from "@/components/JoinForm";

export default function JoinPage() {
  return (
    <div className="bg-grid-pattern min-h-[80vh]">
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            <UserPlus className="h-3.5 w-3.5" />
            Member Recruitment
          </div>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Join EWB India — MKCE Chapter
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-slate-300">
            Open to passionate students from every engineering department who want to
            build real-world sustainability projects, lead events, and serve communities.
          </p>
        </div>

        <JoinForm />
      </div>
    </div>
  );
}

