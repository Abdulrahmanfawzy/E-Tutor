export default function GiftCourseLoading() {
    return (
        <main className="min-h-screen bg-white">
            <div className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-6 lg:px-8">
                <div className="h-8 w-40 animate-pulse rounded bg-gray-100" />

                <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
                    <div className="h-80 animate-pulse rounded-sm bg-gray-50" />
                    <div className="h-80 animate-pulse rounded-sm bg-gray-50" />
                </div>
            </div>
        </main>
    );
}
