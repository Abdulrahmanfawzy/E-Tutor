"use client";

import { useTransition } from "react";
import { Course } from "../types/course";
import faceIcon from "@/assets/images/facebook.svg"
import twiterIcon from "@/assets/images/twitter.svg"
import whatsappIcon from "@/assets/images/whatsapp.svg"
import {
  Clock,
  BarChart3,
  Users,
  Languages,
  Captions,
  Layers,
  Star,
  ShoppingCart,
  Heart,
  Gift,
  FileText,
  Monitor,
  Award,
  BookOpen,
  Copy,
  Mail,
  Loader2,
  CircleCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAddToCart, useCart } from "@/features/shopping-cart/hooks/use-cart";
import {
    addGuestCourse,
    type GuestCartCourse,
} from "@/features/shopping-cart/utils/guest-cart";
import { useRolePermissions } from "@/lib/permissions/client";
import Image from "next/image";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
interface CoursePurchaseCardProps {
  course: Course;
  slug: string;
}

const infoIcons = {
  clock: Clock,
  chart: BarChart3,
  users: Users,
  languages: Languages,
  captions: Captions,
  layers: Layers,
  star: Star,
};

const includeIcons = [
  Clock,
  ShoppingCart,
  FileText,
  Award,
  Monitor,
  Captions,
  BookOpen,
];

export function CoursePurchaseCard({
  course, slug
}: CoursePurchaseCardProps) {
  const discount = course.discountPercentage;
  const router = useRouter()
  const t = useTranslations("courseDetails.coursePurchaseCard");
  const {
    isAuthenticated,
    isAuthLoading,
    isLoading: isCartLoading,
    isCourseInCart,
  } = useCart();
  const { mutate: addToCart, isPending: isAddingToCart } = useAddToCart();
  const [isBuyingNow, startBuyNowNavigation] = useTransition();
  const {
    isAdmin,
    canAddToCart,
    canGiftCourse,
    canUseWishlist,
  } = useRolePermissions();

  // The API marks courses the viewer already owns; never offer to buy them again.
  const isPurchased = Boolean(course.isEnrolled);

  const guestCourse: GuestCartCourse = {
    id: Number(course.id),
    title: course.title,
    image:
      typeof course.previewImage === "string" ? course.previewImage : "",
    rating: course.rating.value,
    reviews: course.rating.reviewCount,
    instructor: course.instructors[0]?.name ?? "",
    price: course.price.current,
    originalPrice:
      course.price.original > course.price.current
        ? course.price.original
        : undefined,
  };

  // Once the cart cache is ready it is the source of truth (also after removals).
  const cartIsReady = isAuthenticated && !isAuthLoading && !isCartLoading;
  const isAlreadyInCart = cartIsReady
    ? isCourseInCart(course.id)
    : course.inCart;

  const handleAddToCart = () => {
    if (isPurchased || !canAddToCart) return;

    if (isAlreadyInCart) {
      router.push("/cart");
      return;
    }

    if (isAuthLoading || isCartLoading) return;

    const courseId = Number(course.id);
    if (!Number.isInteger(courseId) || courseId <= 0) return;

    if (!isAuthenticated) {
      addGuestCourse(guestCourse);
      toast.success(t("savedToGuestCart"));
      router.push("/login");
      return;
    }

    addToCart(courseId, {
      onSuccess: () => toast.success(t("addedToCart")),
      onError: (error) => toast.error(error.message),
    });
  };

  const handleBuyNow = () => {
    // Guests are allowed through so they can save the course and sign in first.
    if (isPurchased || isAdmin || isBuyingNow || isAuthLoading || isCartLoading)
      return;

    const courseId = Number(course.id);
    if (!Number.isInteger(courseId) || courseId <= 0) return;

    startBuyNowNavigation(() => {
      if (!isAuthenticated) {
        addGuestCourse(guestCourse);
        toast.success(t("savedToGuestCart"));
        router.push("/login");
        return;
      }

      router.push({
        pathname: "/checkout",
        query: { course_id: courseId },
      });
    });
  };

  const handleWishlist = () => {
    if (!canUseWishlist) {
      router.push("/login");
      return;
    }

    router.push("/student/wishlist");
  };

  const handleGift = () => {
    if (!canGiftCourse) {
      router.push("/login");
      return;
    }

    router.push(`/course-list/${slug}/gift-course`);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success(t("linkCopied"));
    } catch {
      toast.error(t("linkCopyFailed"));
    }
  };

  const handleShare = (
    network: "facebook" | "twitter" | "whatsapp" | "email",
  ) => {
    const url = typeof window === "undefined" ? "" : window.location.href;
    const encodedUrl = encodeURIComponent(url);
    const encodedTitle = encodeURIComponent(course.title);
    const encodedText = encodeURIComponent(`${course.title} — ${url}`);

    const links = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      twitter: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
      whatsapp: `https://wa.me/?text=${encodedText}`,
      email: `mailto:?subject=${encodedTitle}&body=${encodedText}`,
    };

    if (network === "email") {
      window.location.href = links.email;
      return;
    }

    window.open(links[network], "_blank", "noopener,noreferrer");
  };

  return (
    <div className="app-container w-full rounded-sm overflow-hidden border border-slate-100 bg-white shadow-[0_6px_16px_0_rgba(0,0,0,0.08)] 
">

      {/* ================= Price ================= */}
      <div className="border-b border-slate-100 px-3 py-3">
        <div className="flex items-center justify-between gap-2">

          {/* Price */}
          <div className="flex items-center gap-2">
            <span className="text-lg font-medium text-slate-900">
              ${course.price.current.toFixed(2)}
            </span>

            {course.price.original > course.price.current && (
              <span className="text-xs text-slate-400 line-through">
                ${course.price.original.toFixed(2)}
              </span>
            )}
          </div>

          {/* Discount */}
          {discount > 0 && (
            <span className="bg-[#FFF0EB] rounded-sm px-2 py-1 text-[10px] font-medium text-[#FF6636]">
              {t("discount", { percentage: discount })}
            </span>
          )}
        </div>

        {/* Offer Countdown */}
        {course.offerEndsInDays > 0 && (
          <p className="mt-2 flex items-center gap-1.5 text-[10px] text-[#FF6636]">
            <Clock className="size-3" />

            {t("daysLeft", { days: course.offerEndsInDays })}
          </p>
        )}
      </div>

      {/* ================= Course Info ================= */}
      <div className="space-y-3 border-b border-slate-100 px-3 py-3">
        {course.courseInfo.map((info, index) => {
          const Icon =
            infoIcons[info.icon as keyof typeof infoIcons] ?? Layers;

          return (
            <div
              key={`${info.label}-${index}`}
              className="flex items-center justify-between gap-2"
            >
              {/* Label */}
              <div className="flex min-w-0 items-center gap-1.5 text-[10px] text-slate-600">
                <Icon className="size-3.5 shrink-0 text-slate-400" />

                <span className="truncate">
                  {info.translationKey
                    ? t(`courseInfo.${info.translationKey}`)
                    : info.label}
                </span>
              </div>

              {/* Value */}
              <span className="max-w-[55%] truncate text-end text-[10px] text-slate-500">
                {info.value}
              </span>
            </div>
          );
        })}
      </div>

      {/* ================= Purchase Buttons ================= */}
      <div className="space-y-2 border-b border-slate-100 px-3 py-3">

        {isAdmin ? (
          <p className="rounded-sm bg-slate-50 px-3 py-2 text-[11px] font-medium text-slate-500">
            {t("adminPurchaseNotAllowed")}
          </p>
        ) : isPurchased ? (
          <>
            <div className="flex items-center gap-2 rounded-sm bg-[#F1F8F2] px-3 py-2 text-[11px] font-medium text-[#2E7D32]">
              <CircleCheck className="size-4 shrink-0" />
              {t("alreadyPurchased")}
            </div>

            <Button
              onClick={() => router.push("/student/courses")}
              className="h-9 w-full rounded-sm bg-[#2E7D32] text-xs font-medium text-white hover:bg-[#256628]"
            >
              {t("goToMyCourses")}
            </Button>
          </>
        ) : (
          <>
            {/* Add To Cart */}
            <Button
              onClick={handleAddToCart}
              disabled={isAddingToCart || isAuthLoading || isCartLoading}
              className="h-9 w-full rounded-sm bg-[#FF6636] text-xs font-medium text-white hover:bg-[#e95729]"
            >
              {isAddingToCart
                ? t("addingToCart")
                : isAlreadyInCart
                  ? t("goToCart")
                  : t("addToCart")}
            </Button>

            {/* Buy Now */}
            <Button
              variant="outline"
              onClick={handleBuyNow}
              disabled={isAuthLoading || isCartLoading || isBuyingNow}
              className="h-9 w-full rounded-sm border-0 bg-[#FFF0EB] text-xs font-medium text-[#FF6636] hover:bg-[#ffe4da]"
            >
              {isBuyingNow ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  {t("buyingNow")}
                </>
              ) : (
                t("buyNow")
              )}
            </Button>
          </>
        )}

        {/* Wishlist & Gift */}
        {!isAdmin && (
          <div className="grid grid-cols-2 gap-2">

            <Button
              variant="outline"
              onClick={handleWishlist}
              className="h-8 rounded-sm px-1 text-[10px] font-normal cursor-pointer"
            >
              <Heart className="size-3" />
              {t("addToWishlist")}
            </Button>

            <Button
              variant="outline"
              onClick={handleGift}
              className="h-8 rounded-sm px-1 text-[10px] font-normal cursor-pointer"
            >
              <Gift className="size-3" />
              {t("giftCourse")}
            </Button>

          </div>
        )}

        {/* Guarantee Note */}
        <p className="text-[9px] leading-4 text-slate-400">
          {t("guaranteeNote")}
        </p>
      </div>

      {/* ================= Course Includes ================= */}
      <div className="border-b border-slate-100 px-3 py-3">

        <h3 className="mb-3 text-xs font-medium text-slate-900">
          {t("courseIncludes")}
        </h3>

        <ul className="space-y-2.5">
          {course.includes.map((item, index) => {
            const Icon = includeIcons[index % includeIcons.length];

            return (
              <li
                key={item.id}
                className="flex items-start gap-2 text-[10px] leading-4 text-slate-600"
              >
                <Icon className="mt-0.5 size-3.5 shrink-0 text-[#FF6636]" />

                <span>
                  {item.translationKey
                    ? t(`courseIncludesItems.${item.translationKey}`)
                    : item.title}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      {/* ================= Share Course ================= */}
      <div className="px-3 py-3">

        <h3 className="mb-3 text-xs font-medium text-slate-900">
          {t("shareCourse")}
        </h3>

        <div className="grid grid-cols-[minmax(4.5rem,1.5fr)_repeat(4,minmax(2rem,1fr))] gap-1">

          {/* Copy Link */}
          <Button
            variant="outline"
            onClick={handleCopyLink}
            className="h-8 min-w-0 rounded-sm border-none bg-gray-50 px-1 cursor-pointer"
          >
            <Copy className="size-3.5" />
            <span className="text-[9px] font-medium leading-5 tracking-normal text-gray-700">
              {t("copyLink")}
            </span>
          </Button>

          {/* Facebook */}
          <Button
            variant="outline"
            onClick={() => handleShare("facebook")}
            aria-label={t("facebook")}
            className="h-8 rounded-sm bg-gray-50 border-none px-1 cursor-pointer "
          >

            <Image src={faceIcon} alt={t("facebook")} className="w-3.5 h-3.5 " />
          </Button>

          {/* Twitter */}
          <Button
            variant="outline"
            onClick={() => handleShare("twitter")}
            className="h-8 rounded-sm bg-gray-50 border-none px-1 cursor-pointer "
            aria-label={t("twitter")}
          >
            <Image src={twiterIcon} alt={t("twitter")} className="w-3.5 h-3.5 " />
          </Button>

          {/* Email */}
          <Button
            variant="outline"
            onClick={() => handleShare("email")}
            className="h-8 rounded-sm bg-gray-50 border-none px-1 cursor-pointer "
            aria-label={t("email")}
          >
            <Mail className="size-3.5 " />
          </Button>

          {/* WhatsApp */}
          <Button
            variant="outline"
            onClick={() => handleShare("whatsapp")}
            className="h-8 rounded-sm bg-gray-50 border-none px-1 cursor-pointer"
            aria-label={t("whatsapp")}
          >
            <Image src={whatsappIcon} alt={t("whatsapp")} className="w-3.5 h-3.5 " />
          </Button>

        </div>
      </div>

    </div>
  );
}