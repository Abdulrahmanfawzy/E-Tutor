export default function Loading() {
    return (
        <div className="mt-7 space-y-8" aria-busy="true">
            <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4">
                {Array.from({ length: 4 }).map((_, index) => (
                    <div
                        key={index}
                        className="h-16 animate-pulse rounded-sm bg-gray-100"
                    />
                ))}
            </div>

            <div className="h-64 animate-pulse rounded-sm bg-gray-100" />
        </div>
    );
}
