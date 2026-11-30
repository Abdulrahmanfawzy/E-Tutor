export default function StudentDashboardLoading() {
    return (
        <div className="mt-7 space-y-8">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, index) => (
                    <div
                        key={index}
                        className="h-28 animate-pulse rounded-sm bg-gray-50"
                    />
                ))}
            </div>

            <div className="h-72 animate-pulse rounded-sm bg-gray-50" />
        </div>
    );
}
