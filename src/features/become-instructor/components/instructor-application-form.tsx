"use client";

import { useMemo, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";

import { Controller, useForm } from "react-hook-form";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Textarea } from "@/components/ui/textarea";

import { DialogFooter } from "@/components/ui/dialog";

import { Link } from "@/i18n/navigation";

import useCourseFilterFacets from "@/features/courses/hooks/use-course-filter-facets";

import { submitInstructorApplicationAction } from "../actions/instructor-application.actions";

import {
  createInstructorApplicationSchema,
  type InstructorApplicationFormValues,
} from "../schema/instructor-application.schema";

import type { InstructorApplicationPayload } from "../types/instructor-application.types";

interface InstructorApplicationFormProps {
  onCancel: () => void;
}

type SubmissionFeedback =
  | {
      type: "success";
      status: string;
    }
  | {
      type: "error";
      message: string;
      requiresAuthentication: boolean;
    };

const defaultValues: InstructorApplicationFormValues = {
  expertise: "",
  category_id: 0,
  sample_url: "",
  bio: "",
  payout_country: "",
  agree_terms: false,
};

const inputClassName =
  "h-11 w-full rounded-lg border-gray-200 bg-white px-3 text-sm shadow-none focus-visible:border-orange-400 focus-visible:ring-0";

const errorClassName = "text-sm text-destructive";

const serverErrorFields = [
  "expertise",
  "category_id",
  "sample_url",
  "bio",
  "payout_country",
  "agree_terms",
] as const;

export function InstructorApplicationForm({
  onCancel,
}: InstructorApplicationFormProps) {
  const t = useTranslations("instructor.application");

  const tCategories = useTranslations("courseListing.filters.categories");

  const tSubcategories = useTranslations("courseListing.filters.subcategories");

  const [feedback, setFeedback] = useState<SubmissionFeedback | null>(null);

  const {
    data: facetsResponse,
    isLoading: isCategoriesLoading,
    isError: isCategoriesError,
    refetch: refetchCategories,
  } = useCourseFilterFacets();

  const categories = facetsResponse?.data.categories ?? [];

  const categoryOptions = categories.flatMap((category) => {
    const categoryLabel = tCategories.has(category.slug)
      ? tCategories(category.slug)
      : category.name;

    return [
      {
        id: category.id,
        label: categoryLabel,
      },
      ...category.children.map((child) => {
        const childLabel = tSubcategories.has(child.slug)
          ? tSubcategories(child.slug)
          : child.name;

        return {
          id: child.id,
          label: `${categoryLabel} / ${childLabel}`,
        };
      }),
    ];
  });

  const schema = useMemo(
    () =>
      createInstructorApplicationSchema({
        expertiseRequired: t("validation.expertiseRequired"),
        expertiseMax: t("validation.expertiseMax"),
        categoryRequired: t("validation.categoryRequired"),
        categoryInteger: t("validation.categoryInteger"),
        sampleUrlInvalid: t("validation.sampleUrlInvalid"),
        bioMin: t("validation.bioMin"),
        bioMax: t("validation.bioMax"),
        payoutCountryInvalid: t("validation.payoutCountryInvalid"),
        termsRequired: t("validation.termsRequired"),
      }),
    [t],
  );

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<InstructorApplicationFormValues>({
    resolver: zodResolver(schema),
    defaultValues,
    mode: "onTouched",
  });

  const onSubmit = async (values: InstructorApplicationFormValues) => {
    setFeedback(null);

    const payload: InstructorApplicationPayload = {
      expertise: values.expertise.trim(),
      category_id: values.category_id,
      bio: values.bio.trim(),
      payout_country: values.payout_country.trim().toUpperCase(),
      agree_terms: values.agree_terms,

      ...(values.sample_url.trim()
        ? { sample_url: values.sample_url.trim() }
        : {}),
    };

    const result = await submitInstructorApplicationAction(payload);

    if (result.success) {
      setFeedback({
        type: "success",
        status: result.data.status,
      });

      return;
    }

    for (const field of serverErrorFields) {
      const message = result.fieldErrors?.[field]?.[0];

      if (message) {
        setError(field, {
          type: "server",
          message,
        });
      }
    }

    const requiresAuthentication = result.requiresAuthentication === true;

    setFeedback({
      type: "error",
      message: requiresAuthentication
        ? t("signInRequired")
        : result.status !== undefined
          ? result.message
          : t("genericError"),
      requiresAuthentication,
    });
  };

  const categoryPlaceholder = isCategoriesLoading
    ? t("categoryLoading")
    : t("categoryPlaceholder");

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex min-h-0 flex-1 flex-col overflow-hidden"
    >
      {/* Scrollable form content */}
      <div
        className="
          min-h-0
          flex-1
          space-y-5
          overflow-y-auto
          overscroll-contain
          px-6
          py-5
        "
      >
        {feedback?.type === "success" ? (
          <div
            role="status"
            className="space-y-3 rounded-lg border border-green-200 bg-green-50 p-5"
          >
            <p className="font-semibold text-green-800">{t("success")}</p>

            <p className="text-sm text-green-700">
              {t("applicationStatus", {
                status:
                  feedback.status === "pending"
                    ? t("statusPending")
                    : feedback.status,
              })}
            </p>
          </div>
        ) : (
          <>
            {/* Area of expertise */}
            <div className="space-y-2">
              <Label htmlFor="expertise">{t("expertise")}</Label>

              <Input
                id="expertise"
                placeholder={t("expertisePlaceholder")}
                maxLength={255}
                autoComplete="off"
                aria-invalid={Boolean(errors.expertise)}
                className={inputClassName}
                {...register("expertise")}
              />

              {errors.expertise?.message && (
                <p className={errorClassName} role="alert">
                  {errors.expertise.message}
                </p>
              )}
            </div>

            {/* Category */}
            <div className="space-y-2">
              <Label htmlFor="category-id">{t("category")}</Label>

              <Controller
                name="category_id"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value > 0 ? String(field.value) : ""}
                    onValueChange={(value) => field.onChange(Number(value))}
                    disabled={
                      isSubmitting ||
                      isCategoriesLoading ||
                      categoryOptions.length === 0
                    }
                  >
                    <SelectTrigger
                      id="category-id"
                      onBlur={field.onBlur}
                      aria-invalid={Boolean(errors.category_id)}
                      className="
                        h-11
                        w-full
                        rounded-lg
                        border-gray-200
                        bg-white
                        px-3
                        text-sm
                        shadow-none
                        focus-visible:border-orange-400
                        focus-visible:ring-0
                      "
                    >
                      <SelectValue placeholder={categoryPlaceholder} />
                    </SelectTrigger>

                    <SelectContent>
                      {categoryOptions.map((category) => (
                        <SelectItem
                          key={category.id}
                          value={String(category.id)}
                        >
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />

              {errors.category_id?.message && (
                <p className={errorClassName} role="alert">
                  {errors.category_id.message}
                </p>
              )}

              {isCategoriesError && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center gap-2 text-sm text-destructive"
                >
                  <span>{t("categoryLoadError")}</span>

                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="h-auto p-0"
                    onClick={() => void refetchCategories()}
                  >
                    {t("retry")}
                  </Button>
                </div>
              )}

              {!isCategoriesLoading &&
                !isCategoriesError &&
                categoryOptions.length === 0 && (
                  <p className="text-sm text-gray-500">{t("noCategories")}</p>
                )}
            </div>

            {/* Optional sample URL */}
            <div className="space-y-2">
              <Label htmlFor="sample-url">
                {t("sampleUrl")}
                <span className="ms-1 text-xs font-normal text-gray-500">
                  ({t("optional")})
                </span>
              </Label>

              <Input
                id="sample-url"
                type="url"
                placeholder={t("sampleUrlPlaceholder")}
                aria-invalid={Boolean(errors.sample_url)}
                className={inputClassName}
                {...register("sample_url")}
              />

              {errors.sample_url?.message && (
                <p className={errorClassName} role="alert">
                  {errors.sample_url.message}
                </p>
              )}
            </div>

            {/* Professional bio */}
            <div className="space-y-2">
              <Label htmlFor="bio">{t("bio")}</Label>

              <Textarea
                id="bio"
                rows={5}
                maxLength={5000}
                placeholder={t("bioPlaceholder")}
                aria-invalid={Boolean(errors.bio)}
                className="
                  min-h-32
                  w-full
                  rounded-lg
                  border-gray-200
                  bg-white
                  px-3
                  py-3
                  text-sm
                  shadow-none
                  focus-visible:border-orange-400
                  focus-visible:ring-0
                "
                {...register("bio")}
              />

              {errors.bio?.message && (
                <p className={errorClassName} role="alert">
                  {errors.bio.message}
                </p>
              )}
            </div>

            {/* Payout country */}
            <div className="space-y-2">
              <Label htmlFor="payout-country">{t("payoutCountry")}</Label>

              <Input
                id="payout-country"
                placeholder={t("payoutCountryPlaceholder")}
                maxLength={2}
                autoComplete="country"
                aria-invalid={Boolean(errors.payout_country)}
                className={inputClassName}
                {...register("payout_country")}
              />

              <p className="text-xs text-gray-500">{t("payoutCountryHint")}</p>

              {errors.payout_country?.message && (
                <p className={errorClassName} role="alert">
                  {errors.payout_country.message}
                </p>
              )}
            </div>

            {/* Terms agreement */}
            <div className="space-y-2">
              <Controller
                name="agree_terms"
                control={control}
                render={({ field }) => (
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="agree-terms"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      onBlur={field.onBlur}
                      aria-invalid={Boolean(errors.agree_terms)}
                      className="mt-0.5"
                    />

                    <Label
                      htmlFor="agree-terms"
                      className="cursor-pointer text-sm font-normal leading-6 text-gray-600"
                    >
                      {t("agreeTerms")}
                    </Label>
                  </div>
                )}
              />

              {errors.agree_terms?.message && (
                <p className={errorClassName} role="alert">
                  {errors.agree_terms.message}
                </p>
              )}
            </div>
          </>
        )}

        {/* Submission error */}
        {feedback?.type === "error" && (
          <div
            role="alert"
            className="
              rounded-lg
              border
              border-destructive/20
              bg-destructive/5
              p-3
              text-sm
              text-destructive
            "
          >
            <p>{feedback.message}</p>

            {feedback.requiresAuthentication && (
              <Link
                href="/login"
                className="mt-2 inline-block font-semibold underline underline-offset-4"
              >
                {t("signIn")}
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Fixed footer: never scrolls with the form */}
      <DialogFooter
        className="
          !mx-0
          !mb-0
          shrink-0
          flex-row
          justify-end
          gap-3
          border-t
          bg-background
          px-6
          py-4
        "
      >
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          {t("cancel")}
        </Button>

        {feedback?.type !== "success" && (
          <Button
            type="submit"
            variant="primary"
            disabled={
              isSubmitting ||
              isCategoriesLoading ||
              categoryOptions.length === 0
            }
          >
            {isSubmitting ? t("submitting") : t("submit")}
          </Button>
        )}
      </DialogFooter>
    </form>
  );
}
