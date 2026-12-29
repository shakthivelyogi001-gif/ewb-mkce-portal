import { Skeleton } from "@/components/Skeleton";

export default function TeamLoading() {
  return (
    <div className="bg-grid-pattern min-h-[80vh]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-3xl space-y-4">
          <Skeleton className="h-6 w-48 rounded-full" />
          <Skeleton className="h-10 w-3/4 sm:h-12" />
          <Skeleton className="h-5 w-full max-w-xl" />
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="glass-card flex flex-col rounded-3xl p-6">
              <div className="flex items-start gap-4">
                <Skeleton className="h-20 w-20 shrink-0 rounded-2xl" />
                <div className="flex-1 space-y-2.5 pt-1">
                  <Skeleton className="h-5 w-28 rounded-full" />
                  <Skeleton className="h-6 w-4/5" />
                </div>
              </div>
              <div className="mt-5 space-y-2">
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3.5 w-11/12" />
                <Skeleton className="h-3.5 w-3/4" />
              </div>
              <div className="mt-6 flex gap-2 border-t border-white/[0.08] pt-4">
                <Skeleton className="h-9 flex-1" />
                <Skeleton className="h-9 flex-1" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

