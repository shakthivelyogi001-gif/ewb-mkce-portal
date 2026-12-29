import { Skeleton } from "@/components/Skeleton";

export default function EventsLoading() {
  return (
    <div className="bg-grid-pattern min-h-[80vh]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-3xl space-y-4">
          <Skeleton className="h-6 w-48 rounded-full" />
          <Skeleton className="h-10 w-3/4 sm:h-12" />
          <Skeleton className="h-5 w-full max-w-xl" />
        </div>

        {/* Filter bar skeleton */}
        <div className="glass-card rounded-2xl p-4 sm:p-5">
          <div className="grid gap-4 lg:grid-cols-12">
            <Skeleton className="h-11 lg:col-span-5" />
            <div className="flex gap-2 lg:col-span-3">
              <Skeleton className="h-10 flex-1" />
              <Skeleton className="h-10 flex-1" />
              <Skeleton className="h-10 flex-1" />
            </div>
            <Skeleton className="h-11 lg:col-span-4" />
          </div>
        </div>

        <Skeleton className="mt-6 h-4 w-36" />

        {/* Cards grid skeleton */}
        <div className="mt-5 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="glass-card overflow-hidden rounded-2xl"
            >
              <Skeleton className="aspect-[16/10] w-full rounded-none" />
              <div className="space-y-3 p-5">
                <Skeleton className="h-6 w-4/5" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <div className="space-y-2 pt-3">
                  <Skeleton className="h-3.5 w-1/2" />
                  <Skeleton className="h-3.5 w-3/5" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

