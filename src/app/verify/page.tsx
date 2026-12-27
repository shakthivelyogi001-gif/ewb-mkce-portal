import { BadgeCheck } from "lucide-react";
import { CertificateVerifier } from "@/components/CertificateVerifier";

export default function VerifyPage() {
  return (
    <div className="bg-grid-pattern min-h-[80vh]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            <BadgeCheck className="h-3.5 w-3.5" />
            Digital Credential Registry
          </div>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Verify Your Certificate
          </h1>
          <p className="mt-3 text-base text-slate-300">
            Enter your unique EWB India — MKCE Chapter Certificate ID to confirm
            authenticity and download your verified credential.
          </p>
        </div>

        <CertificateVerifier />
      </div>
    </div>
  );
}

