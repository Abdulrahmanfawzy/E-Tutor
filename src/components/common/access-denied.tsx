interface AccessDeniedProps {
    message: string;
}

/** Shared blocked state for authenticated but unauthorized roles. */
export default function AccessDenied({ message }: AccessDeniedProps) {
    return (
        <section className="mx-auto w-full max-w-[1180px] px-4 py-16">
            <p className="rounded-sm border border-gray-100 bg-white px-4 py-10 text-center text-sm text-gray-600">
                {message}
            </p>
        </section>
    );
}
