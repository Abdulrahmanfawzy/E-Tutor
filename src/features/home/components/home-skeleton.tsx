import { Skeleton } from "@/components/ui/skeleton";

function SectionTitleSkeleton() {
  return (
    <div className="mb-8 flex justify-center">
      <Skeleton className="h-7 w-52 rounded-sm" />
    </div>
  );
}

function CourseCardSkeleton() {
  return (
    <div className="overflow-hidden border border-gray-100 bg-white">
      <Skeleton className="h-44 w-full rounded-none" />

      <div className="space-y-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-4 w-16 rounded-sm" />
          <Skeleton className="h-4 w-12 rounded-sm" />
        </div>

        <div className="space-y-2">
          <Skeleton className="h-3.5 w-full rounded-sm" />
          <Skeleton className="h-3.5 w-4/5 rounded-sm" />
        </div>

        <Skeleton className="h-3 w-24 rounded-sm" />

        <div className="flex items-center justify-between border-t border-gray-100 pt-3">
          <Skeleton className="h-3 w-10 rounded-sm" />
          <Skeleton className="h-3 w-10 rounded-sm" />
        </div>

        <Skeleton className="h-9 w-full rounded-none" />
      </div>
    </div>
  );
}

function FeaturedCourseSkeleton() {
  return (
    <div className="flex min-w-0 border border-gray-100 bg-white">
      <Skeleton className="min-h-[155px] w-[38%] shrink-0 rounded-none" />

      <div className="flex min-w-0 flex-1 flex-col gap-3 p-3">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-4 w-16 rounded-sm" />
          <Skeleton className="h-4 w-12 rounded-sm" />
        </div>

        <div className="space-y-2">
          <Skeleton className="h-3 w-full rounded-sm" />
          <Skeleton className="h-3 w-3/4 rounded-sm" />
        </div>

        <div className="flex items-center gap-2">
          <Skeleton className="size-6 shrink-0 rounded-full" />
          <Skeleton className="h-3 w-20 rounded-sm" />
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-2">
          <Skeleton className="h-3 w-10 rounded-sm" />
          <Skeleton className="h-3 w-10 rounded-sm" />
          <Skeleton className="h-3 w-10 rounded-sm" />
        </div>
      </div>
    </div>
  );
}

/** Mirrors the home page layout while the home data is loading. */
export function HomeSkeleton() {
  return (
    <main
      className="w-full flex-1 bg-white"
      aria-busy="true"
      aria-label="Loading homepage"
    >
      {/* Hero */}
      <section className="bg-[#F8F9FA]">
        <div className="mx-auto grid max-w-6xl items-center md:min-h-[370px] md:grid-cols-2">
          <div className="space-y-4 px-6 py-14 md:py-16">
            <Skeleton className="h-10 w-4/5 rounded-sm" />
            <Skeleton className="h-10 w-3/5 rounded-sm" />
            <Skeleton className="mt-6 h-4 w-full max-w-md rounded-sm" />
            <Skeleton className="h-4 w-2/3 max-w-sm rounded-sm" />
            <Skeleton className="mt-7 h-11 w-36 rounded-none" />
          </div>

          <Skeleton className="h-[280px] w-full rounded-none md:h-[370px]" />
        </div>
      </section>

      {/* Categories */}
      <section className="bg-white py-14">
        <div className="mx-auto w-full max-w-6xl px-6">
          <SectionTitleSkeleton />

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="flex min-h-22.5 items-center gap-4 border border-gray-100 p-4"
              >
                <Skeleton className="size-15 shrink-0 rounded-none" />

                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-4 w-24 rounded-sm" />
                  <Skeleton className="h-3 w-16 rounded-sm" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Best selling */}
      <section className="bg-[#F5F7FA] py-14">
        <div className="mx-auto w-full max-w-6xl px-6">
          <SectionTitleSkeleton />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <CourseCardSkeleton key={index} />
            ))}
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="bg-white py-10">
        <div className="mx-auto w-full max-w-6xl px-6">
          <SectionTitleSkeleton />

          <div className="grid gap-4 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <FeaturedCourseSkeleton key={index} />
            ))}
          </div>
        </div>
      </section>

      {/* Recently added */}
      <section className="bg-white py-12">
        <div className="mx-auto w-full max-w-6xl px-6">
          <SectionTitleSkeleton />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <CourseCardSkeleton key={index} />
            ))}
          </div>
        </div>
      </section>

      {/* Instructor promo */}
      <section className="bg-[#F5F7FA] py-12">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-8 px-6 md:grid-cols-2">
          <div className="space-y-3">
            <Skeleton className="h-8 w-2/3 rounded-sm" />
            <Skeleton className="h-4 w-full rounded-sm" />
            <Skeleton className="h-4 w-5/6 rounded-sm" />
            <Skeleton className="mt-5 h-11 w-40 rounded-none" />
          </div>

          <Skeleton className="h-[260px] w-full rounded-none" />
        </div>
      </section>

      {/* Instructors */}
      <section className="bg-white py-12">
        <div className="mx-auto w-full max-w-6xl px-6">
          <SectionTitleSkeleton />

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden border border-gray-100 text-center"
              >
                <Skeleton className="h-40 w-full rounded-none" />

                <div className="space-y-2 p-3">
                  <Skeleton className="mx-auto h-3.5 w-3/4 rounded-sm" />
                  <Skeleton className="mx-auto h-3 w-1/2 rounded-sm" />

                  <div className="flex items-center justify-between border-t border-gray-100 pt-2">
                    <Skeleton className="h-3 w-10 rounded-sm" />
                    <Skeleton className="h-3 w-14 rounded-sm" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trusted companies */}
      <section className="bg-white py-10">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-4 px-6">
          <Skeleton className="h-6 w-56 rounded-sm" />
          <Skeleton className="h-4 w-full max-w-md rounded-sm" />

          <div className="mt-4 grid w-full grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-10 w-full rounded-sm" />
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-[#1D2026] py-14">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-8 px-6 md:grid-cols-2">
          <div className="space-y-3">
            <Skeleton className="h-7 w-full max-w-md rounded-sm bg-white/20" />
            <Skeleton className="h-7 w-3/4 max-w-sm rounded-sm bg-white/20" />

            <div className="mt-6 flex flex-wrap gap-3">
              <Skeleton className="h-10 w-32 rounded-none bg-white/20" />
              <Skeleton className="h-10 w-36 rounded-none bg-white/10" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="space-y-2">
                <Skeleton className="h-8 w-20 rounded-sm bg-white/20" />
                <Skeleton className="h-3 w-16 rounded-sm bg-white/10" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
