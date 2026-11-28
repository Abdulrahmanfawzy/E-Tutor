export default function Loading() {
    return (
        <div className="container mx-auto space-y-6 py-8">
            {/* Course header skeleton */}
            <div className="h-8 w-1/2 animate-pulse rounded bg-gray-200" />
            <div className="h-5 w-1/3 animate-pulse rounded bg-gray-200" />

            {/* Course content skeleton */}
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                <div className="space-y-4 lg:col-span-2">
                    <div className="h-64 animate-pulse rounded-xl bg-gray-200" />
                    <div className="h-10 animate-pulse rounded bg-gray-200" />
                    <div className="h-40 animate-pulse rounded bg-gray-200" />
                </div>

                <div className="h-80 animate-pulse rounded-xl bg-gray-200" />
            </div>
        </div>
    );
}