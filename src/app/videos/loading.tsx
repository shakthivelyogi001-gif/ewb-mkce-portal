import { Skeleton } from "@/components/Skeleton";

export default function VideosLoading() {
  return (
    <div className="bg-grid-pattern min-h-[80vh]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-3xl space-y-4">
          <Skeleton className="h-6 w-44 rounded-full" />
          <Skeleton className="h-10 w-2/3 sm:h-12" />
          <Skeleton className="h-5 w-full max-w-xl" />
        </div>

        <div className="glass-card rounded-2xl p-4 sm:p-5">
          <div className="grid gap-3 md:grid-cols-12">
            <Skeleton className="h-11 md:col-span-5" />
            <Skeleton className="h-11 md:col-span-4" />
            <Skeleton className="h-11 md:col-span-3" />
          </div>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="glass-card overflow-hidden rounded-2xl">
              <Skeleton className="aspect-video w-full rounded-none" />
              <div className="space-y-2.5 p-4">
                <Skeleton className="h-4 w-24 rounded-full" />
                <Skeleton className="h-5 w-4/5" />
                <Skeleton className="h-3.5 w-3/5" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

