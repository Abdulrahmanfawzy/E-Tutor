import type { Course } from "@/features/single-course/types/course";
import {
    emptyGiftRecipient,
} from "@/features/checkout/utils/checkout-validation";
import type {
    CheckoutFieldErrors,
    GiftRecipientDetails,
} from "@/features/checkout/types/checkout.types";
import { useTranslations } from "next-intl";
import RecipientForm from "./recipient-form";
import GiftCourseOrderSummary from "./gift-course-order-summary";

interface GiftCourseContainerProps {
    course: Course;
    recipient?: GiftRecipientDetails;
    onRecipientChange?: (value: GiftRecipientDetails) => void;
    errors?: CheckoutFieldErrors;
    disabled?: boolean;
}

const GiftCourseContainer = ({
    course,
    recipient = emptyGiftRecipient,
    onRecipientChange = () => {},
    errors,
    disabled,
}: GiftCourseContainerProps) => {
    const t = useTranslations("giftCourse");

    return (
        <section className="w-full px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
            <div className="mx-auto w-full max-w-285">
                <h2 className="mb-8 text-start text-xl font-semibold text-gray-900 sm:text-2xl">
                    {t("title")}
                </h2>

                <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-24">
                    <div>
                        <RecipientForm
                            value={recipient}
                            onChange={onRecipientChange}
                            errors={errors}
                            disabled={disabled}
                        />
                    </div>

                    <aside>
                        <GiftCourseOrderSummary course={course} />
                    </aside>
                </div>
            </div>
        </section>
    );
};

export default GiftCourseContainer;
