import { Skeleton } from "@/components/ui/skeleton";

/** Mirrors the two-column checkout layout while the summary is loading. */
export default function CheckoutSkeleton() {
    return (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="rounded-sm border border-gray-100 bg-white">
                <div className="border-b border-gray-100 px-4 py-3">
                    <Skeleton className="h-4 w-28" />
                </div>

                <div className="space-y-2 p-4">
                    {Array.from({ length: 3 }).map((_, index) => (
                        <Skeleton key={index} className="h-14 w-full rounded-sm" />
                    ))}
                    <Skeleton className="h-40 w-full rounded-sm" />
                </div>
            </div>

            <aside className="h-fit overflow-hidden rounded-sm border border-gray-100 bg-white">
                <div className="border-b border-gray-100 px-4 py-3">
                    <Skeleton className="h-4 w-24" />
                </div>

                <div className="space-y-3 p-4">
                    {Array.from({ length: 2 }).map((_, index) => (
                        <div key={index} className="flex items-center gap-3">
                            <Skeleton className="size-14 shrink-0" />
                            <div className="flex-1 space-y-2">
                                <Skeleton className="h-3 w-20" />
                                <Skeleton className="h-3 w-full max-w-[200px]" />
                            </div>
                            <Skeleton className="h-3 w-12" />
                        </div>
                    ))}

                    <Skeleton className="h-9 w-full" />
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-5 w-24" />
                    <Skeleton className="h-10 w-full rounded-sm" />
                </div>
            </aside>
        </div>
    );
}
