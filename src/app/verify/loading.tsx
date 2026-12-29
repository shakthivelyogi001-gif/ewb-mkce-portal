import { Skeleton } from "@/components/Skeleton";

export default function VerifyLoading() {
  return (
    <div className="bg-grid-pattern min-h-[80vh]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 flex max-w-2xl flex-col items-center space-y-4 text-center">
          <Skeleton className="h-6 w-48 rounded-full" />
          <Skeleton className="h-10 w-3/4 sm:h-12" />
          <Skeleton className="h-5 w-full max-w-lg" />
        </div>

        <div className="mx-auto max-w-3xl">
          <div className="glass-card space-y-3 rounded-2xl p-4 sm:p-5">
            <Skeleton className="h-4 w-36" />
            <div className="flex flex-col gap-3 sm:flex-row">
              <Skeleton className="h-12 flex-1" />
              <Skeleton className="h-12 w-full sm:w-32" />
            </div>
            <Skeleton className="h-4 w-64" />
          </div>
        </div>
      </div>
    </div>
  );
}

