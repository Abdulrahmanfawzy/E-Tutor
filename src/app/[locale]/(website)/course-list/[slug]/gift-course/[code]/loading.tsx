export default function GiftPreviewLoading() {
    return (
        <main className="min-h-screen bg-white">
            <div className="h-[104px] bg-gray-50" />

            <div className="mx-auto grid w-full max-w-[980px] grid-cols-1 gap-5 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:px-8">
                <div className="h-[420px] animate-pulse rounded-sm bg-gray-100" />
                <div className="h-[320px] animate-pulse rounded-sm bg-gray-100" />
            </div>
        </main>
    );
}
