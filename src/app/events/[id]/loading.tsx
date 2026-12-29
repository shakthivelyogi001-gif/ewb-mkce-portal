import { Skeleton } from "@/components/Skeleton";

export default function EventDetailLoading() {
  return (
    <div className="bg-grid-pattern min-h-[85vh]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-5 w-36" />

        {/* Hero poster skeleton */}
        <div className="glass-card mt-5 overflow-hidden rounded-3xl">
          <Skeleton className="h-64 w-full rounded-none sm:h-80 lg:h-96" />
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            <div className="glass-card space-y-3 rounded-2xl p-6">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>

            <div className="space-y-4">
              <Skeleton className="h-6 w-56" />
              <div className="grid gap-4 sm:grid-cols-2">
                <Skeleton className="aspect-video w-full rounded-2xl" />
                <Skeleton className="aspect-video w-full rounded-2xl" />
              </div>
            </div>

            <div className="space-y-4">
              <Skeleton className="h-6 w-40" />
              <div className="grid gap-4 sm:grid-cols-2">
                <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
                <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
              </div>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-4">
            <div className="glass-card space-y-4 rounded-2xl p-5">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="mx-auto h-48 w-48 rounded-xl" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-9 w-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

