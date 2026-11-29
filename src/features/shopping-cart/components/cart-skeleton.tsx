import { Skeleton } from "@/components/ui/skeleton";

function CartItemSkeleton() {
    return (
        <div className="grid grid-cols-1 gap-4 border-b border-gray-100 p-4 sm:grid-cols-[minmax(0,1fr)_100px_120px] sm:items-center">
            <div className="flex gap-3">
                <Skeleton className="mt-1 size-4 shrink-0" />
                <Skeleton className="h-[90px] w-[115px] shrink-0" />

                <div className="min-w-0 flex-1 space-y-2 py-1">
                    <div className="flex items-center gap-2">
                        <Skeleton className="h-3 w-16" />
                        <Skeleton className="h-3 w-20" />
                    </div>
                    <Skeleton className="h-3 w-full max-w-[320px]" />
                    <Skeleton className="h-3 w-24" />
                </div>
            </div>

            <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-3 w-10" />
            </div>

            <Skeleton className="h-8 w-[110px] rounded-sm" />
        </div>
    );
}

function SummaryRowSkeleton() {
    return (
        <div className="flex justify-between">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-3 w-16" />
        </div>
    );
}

/** Mirrors the cart layout while the cart query is loading. */
export default function CartSkeleton() {
    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
            <div className="overflow-hidden rounded-sm border border-gray-100">
                <div className="hidden grid-cols-[minmax(0,1fr)_100px_120px] border-b border-gray-100 bg-white px-4 py-3 sm:grid">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-3 w-12" />
                    <Skeleton className="h-3 w-12" />
                </div>

                {Array.from({ length: 3 }).map((_, index) => (
                    <CartItemSkeleton key={index} />
                ))}
            </div>

            <aside className="h-fit w-full space-y-4">
                <div className="space-y-3">
                    <SummaryRowSkeleton />
                    <SummaryRowSkeleton />
                    <SummaryRowSkeleton />

                    <div className="flex justify-between border-t border-gray-100 pt-3">
                        <Skeleton className="h-4 w-16" />
                        <Skeleton className="h-6 w-24" />
                    </div>
                </div>

                <Skeleton className="h-11 w-full rounded-sm" />

                <div className="space-y-3 border-t border-gray-100 pt-4">
                    <Skeleton className="h-3 w-28" />
                    <div className="flex">
                        <Skeleton className="h-9 flex-1 rounded-sm" />
                        <Skeleton className="h-9 w-16 rounded-sm" />
                    </div>
                </div>
            </aside>
        </div>
    );
}
