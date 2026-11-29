import CheckoutPage from "@/features/checkout/components/checkout-page";

type SearchParams = {
    course_id?: string | string[];
    coupon_code?: string | string[];
    gift?: string | string[];
};

function firstValue(value: string | string[] | undefined): string | undefined {
    return Array.isArray(value) ? value[0] : value;
}

export default async function CheckoutRoute({
    searchParams,
}: {
    searchParams: Promise<SearchParams>;
}) {
    const params = await searchParams;
    const courseId = Number(firstValue(params.course_id));

    return (
        <CheckoutPage
            courseId={
                Number.isInteger(courseId) && courseId > 0
                    ? courseId
                    : undefined
            }
            couponCode={firstValue(params.coupon_code)}
            gift={firstValue(params.gift) === "true"}
        />
    );
}
