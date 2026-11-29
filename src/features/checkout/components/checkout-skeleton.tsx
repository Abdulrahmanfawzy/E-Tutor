import { Skeleton } from "@/components/ui/skeleton";

/** Mirrors the checkout layout while the summary is loading. */
export default function CheckoutSkeleton() {
    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="space-y-4">
                <div className="rounded-sm border border-gray-100 bg-white p-4">
                    <Skeleton className="mb-3 h-4 w-32" />
                    {Array.from({ length: 2 }).map((_, index) => (
                        <div
                            key={index}
                            className="flex items-center gap-3 border-t border-gray-100 py-4 first:border-0 first:pt-0"
                        >
                            <Skeleton className="size-20 shrink-0" />
                            <div className="flex-1 space-y-2">
                                <Skeleton className="h-3 w-full max-w-[260px]" />
                                <Skeleton className="h-3 w-24" />
                            </div>
                            <Skeleton className="h-4 w-14" />
                        </div>
                    ))}
                </div>

                <div className="rounded-sm border border-gray-100 bg-white p-4">
                    <Skeleton className="mb-4 h-4 w-28" />
                    <div className="grid grid-cols-3 gap-2">
                        {Array.from({ length: 3 }).map((_, index) => (
                            <Skeleton key={index} className="h-10" />
                        ))}
                    </div>
                    <Skeleton className="mt-4 h-9 w-full" />
                </div>
            </div>

            <aside className="h-fit space-y-4 rounded-sm border border-gray-100 bg-white p-4">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-11 w-full rounded-sm" />
            </aside>
        </div>
    );
}
