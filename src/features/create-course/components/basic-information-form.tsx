"use client";

import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { useRouter } from "@/i18n/navigation";

import CourseFormField from "./course-form-field";

import {
  courseLanguages,
  courseLevels,
  durationUnits,
} from "../data/course-options";

import {
  createCourseSchema,
  defaultCourseValues,
  type CourseFormValues,
} from "../schemas/course-schema";

import { useCourseCreation } from "../context/course-creation-context";
import {
  useCreateCourse,
  useUpdateCourseBasic,
} from "../hooks/use-create-course";

import type {
  CourseCategory,
  CreateCourseRequest,
} from "../types/course-api.types";

interface BasicInformationFormProps {
  categories: CourseCategory[];
}

const inputClassName =
  "h-12 w-full rounded-none border-gray-100 bg-white px-4 text-sm shadow-none placeholder:text-gray-500 focus-visible:border-orange-400 focus-visible:ring-0";

const selectTriggerClassName =
  "h-12 w-full rounded-none border-gray-100 bg-white px-4 text-sm font-normal shadow-none focus-visible:border-orange-400 focus-visible:ring-0";

type SubmitMode = "save" | "preview" | "next";

function mapCoursePayload(
  values: CourseFormValues,
  categories: CourseCategory[],
): CreateCourseRequest {
  const categoryId = Number(values.category);

  const selectedCategory = categories.find(
    (category) => category.id === categoryId,
  );

  if (!selectedCategory) {
    throw new Error("Please select a valid category.");
  }

  const subcategoryId = Number(values.subcategory);
  const isValidSubcategory = selectedCategory.children.some(
    (child) => child.id === subcategoryId,
  );

  if (!isValidSubcategory) {
    throw new Error("Please select a valid subcategory for this category.");
  }

  const payload: CreateCourseRequest = {
    title: values.title.trim(),
    subtitle: values.subtitle.trim(),
    category_id: categoryId,
    subcategory_id: subcategoryId,
    topic: values.topic.trim(),
    language: values.language,

    level:
      values.level === "advanced"
        ? "expert"
        : values.level === "all-levels"
          ? "all"
          : (values.level as CreateCourseRequest["level"]),

    duration_value: Number(values.duration),

    duration_unit: values.durationUnit as CreateCourseRequest["duration_unit"],
  };

  if (values.subtitleLanguage.trim()) {
    payload.subtitle_language = values.subtitleLanguage.trim();
  }

  return payload;
}

export default function BasicInformationForm({
  categories,
}: BasicInformationFormProps) {
  const t = useTranslations("createCourse");
  const router = useRouter();

  const {
    courseId,
    basicInformation,
    isDraftHydrated,
    setCourseId,
    setBasicInformation,
    clearDraft,
  } = useCourseCreation();

  const createCourse = useCreateCourse();
  const updateCourse = useUpdateCourseBasic();

  const [status, setStatus] = useState("");
  const [statusError, setStatusError] = useState(false);

  const courseSchema = useMemo(
    () => createCourseSchema(t, categories),
    [t, categories],
  );

  const {
    register,
    control,
    watch,
    setValue,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CourseFormValues>({
    resolver: zodResolver(courseSchema),
    defaultValues: defaultCourseValues,
    mode: "onTouched",
  });

  useEffect(() => {
    if (isDraftHydrated) {
      reset(basicInformation);
    }
  }, [isDraftHydrated, basicInformation, reset]);

  const title = watch("title");
  const subtitle = watch("subtitle");
  const selectedCategoryId = watch("category");

  const selectedCategory = categories.find(
    (category) => category.id === Number(selectedCategoryId),
  );

  const subcategories = selectedCategory?.children ?? [];
  const selectableCategories = categories.filter(
    (category) => category.children.length > 0,
  );

  useEffect(() => {
    const currentSubcategory = watch("subcategory");

    if (
      currentSubcategory &&
      !subcategories.some(
        (subcategory) => subcategory.id === Number(currentSubcategory),
      )
    ) {
      setValue("subcategory", "", {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
  }, [selectedCategoryId, subcategories, setValue, watch]);

  const navigateToAdvanced = (id: number) => {
    router.push(`/instructor/create-course/advanced?courseId=${id}`);
  };

  const persistCourse = async (values: CourseFormValues, mode: SubmitMode) => {
    setStatus("");
    setStatusError(false);

    setBasicInformation(values);

    try {
      let savedCourseId = courseId;

      const payload = mapCoursePayload(values, categories);

      if (!savedCourseId) {
        const createdCourse = await createCourse.mutateAsync(payload);
        savedCourseId = createdCourse.id;
        setCourseId(savedCourseId);
      } else {
        await updateCourse.mutateAsync({
          courseId: savedCourseId,
          payload,
        });
      }

      if (mode === "next") {
        navigateToAdvanced(savedCourseId);
        return;
      }

      if (mode === "preview") {
        setStatus(t("basic.status.previewNotConnected"));
        return;
      }

      setStatus("Course information saved successfully.");
    } catch (error) {
      setStatusError(true);

      setStatus(
        error instanceof Error
          ? error.message
          : "Unable to save course information.",
      );
    }
  };

  const handleSave = () => {
    setStatus("");

    void handleSubmit((values) => persistCourse(values, "save"))();
  };

  const handleSaveAndPreview = () => {
    setStatus("");

    void handleSubmit((values) => persistCourse(values, "preview"))();
  };

  const handleSaveAndNext = handleSubmit((values) =>
    persistCourse(values, "next"),
  );

  const handleCancel = () => {
    clearDraft();
    reset(defaultCourseValues);

    setStatus("");
    setStatusError(false);
  };

  const isBusy =
    !isDraftHydrated ||
    isSubmitting ||
    createCourse.isPending ||
    updateCourse.isPending;

  return (
    <section className="bg-white">
      <div className="flex flex-col gap-4 border-b border-gray-100 px-6 py-6 sm:flex-row sm:items-center sm:justify-between lg:px-10">
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
          {t("basic.heading")}
        </h1>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="primary-soft"
            size="lg"
            className="rounded-none px-6"
            onClick={handleSave}
            disabled={isBusy}
          >
            {t("common.save")}
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="lg"
            className="rounded-none text-orange-400 hover:bg-orange-50 hover:text-orange-500"
            onClick={handleSaveAndPreview}
            disabled={isBusy}
          >
            {t("common.saveAndPreview")}
          </Button>
        </div>
      </div>

      <form
        id="basic-information-form"
        onSubmit={handleSaveAndNext}
        noValidate
        className="flex flex-col gap-6 px-6 py-8 lg:px-10 lg:py-9"
      >
        <CourseFormField
          label={t("basic.title")}
          htmlFor="course-title"
          error={errors.title?.message}
        >
          <div className="relative">
            <Input
              id="course-title"
              {...register("title")}
              maxLength={80}
              placeholder={t("basic.titlePlaceholder")}
              aria-invalid={!!errors.title}
              className={`${inputClassName} pr-20`}
            />

            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-gray-600">
              {title.length}/80
            </span>
          </div>
        </CourseFormField>

        <CourseFormField
          label={t("basic.subtitle")}
          htmlFor="course-subtitle"
          error={errors.subtitle?.message}
        >
          <div className="relative">
            <Input
              id="course-subtitle"
              {...register("subtitle")}
              maxLength={120}
              placeholder={t("basic.subtitlePlaceholder")}
              aria-invalid={!!errors.subtitle}
              className={`${inputClassName} pr-20`}
            />

            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-gray-600">
              {subtitle.length}/120
            </span>
          </div>
        </CourseFormField>

        {/* Category and required child category */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <CourseFormField
            label={t("basic.category")}
            htmlFor="course-category"
            error={errors.category?.message}
          >
            <Controller
              name="category"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(value) => {
                    field.onChange(value);

                    setValue("subcategory", "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  }}
                >
                  <SelectTrigger
                    id="course-category"
                    aria-invalid={!!errors.category}
                    className={selectTriggerClassName}
                  >
                    <SelectValue placeholder={t("common.select")} />
                  </SelectTrigger>

                  <SelectContent>
                    {selectableCategories.map((category) => (
                      <SelectItem key={category.id} value={String(category.id)}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </CourseFormField>

          <CourseFormField
            label={t("basic.subcategory")}
            htmlFor="course-subcategory"
            error={errors.subcategory?.message}
          >
            <Controller
              name="subcategory"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={!selectedCategory || subcategories.length === 0}
                >
                  <SelectTrigger
                    id="course-subcategory"
                    aria-invalid={!!errors.subcategory}
                    className={selectTriggerClassName}
                  >
                    <SelectValue placeholder={t("common.select")} />
                  </SelectTrigger>

                  <SelectContent>
                    {subcategories.map((subcategory) => (
                      <SelectItem
                        key={subcategory.id}
                        value={String(subcategory.id)}
                      >
                        {subcategory.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </CourseFormField>
        </div>

        <CourseFormField
          label={t("basic.topic")}
          htmlFor="course-topic"
          error={errors.topic?.message}
        >
          <Input
            id="course-topic"
            {...register("topic")}
            maxLength={120}
            placeholder={t("basic.topicPlaceholder")}
            aria-invalid={!!errors.topic}
            className={inputClassName}
          />
        </CourseFormField>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          <CourseFormField
            label={t("basic.language")}
            htmlFor="course-language"
            error={errors.language?.message}
          >
            <Controller
              name="language"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger
                    id="course-language"
                    aria-invalid={!!errors.language}
                    className={selectTriggerClassName}
                  >
                    <SelectValue placeholder={t("common.select")} />
                  </SelectTrigger>

                  <SelectContent>
                    {courseLanguages.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {t(option.labelKey)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </CourseFormField>

          <CourseFormField
            label={t("basic.subtitleLanguage")}
            htmlFor="subtitle-language"
            optional
            error={errors.subtitleLanguage?.message}
          >
            <Controller
              name="subtitleLanguage"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger
                    id="subtitle-language"
                    className={selectTriggerClassName}
                  >
                    <SelectValue placeholder={t("common.select")} />
                  </SelectTrigger>

                  <SelectContent>
                    {courseLanguages.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {t(option.labelKey)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </CourseFormField>

          <CourseFormField
            label={t("basic.level")}
            htmlFor="course-level"
            error={errors.level?.message}
          >
            <Controller
              name="level"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger
                    id="course-level"
                    aria-invalid={!!errors.level}
                    className={selectTriggerClassName}
                  >
                    <SelectValue placeholder={t("common.select")} />
                  </SelectTrigger>

                  <SelectContent>
                    {courseLevels.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {t(option.labelKey)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </CourseFormField>

          <CourseFormField
            label={t("basic.duration")}
            htmlFor="course-duration"
            error={errors.duration?.message || errors.durationUnit?.message}
          >
            <div className="flex h-12 w-full items-center border border-gray-100">
              <Input
                id="course-duration"
                type="number"
                min="1"
                max="1000"
                step="1"
                {...register("duration")}
                placeholder={t("basic.durationPlaceholder")}
                aria-invalid={!!errors.duration}
                className="h-full min-w-0 flex-1 rounded-none border-0 px-4 shadow-none focus-visible:ring-0"
              />

              <Controller
                name="durationUnit"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger
                      aria-label={t("basic.durationUnitAria")}
                      className="h-full w-24 shrink-0 rounded-none border-0 px-2 shadow-none focus-visible:ring-0"
                    >
                      <SelectValue />
                    </SelectTrigger>

                    <SelectContent>
                      {durationUnits.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label ?? t(option.labelKey!)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </CourseFormField>
        </div>

        {status && (
          <p
            role={statusError ? "alert" : "status"}
            className={
              statusError ? "text-sm text-red-600" : "text-sm text-green-600"
            }
          >
            {status}
          </p>
        )}

        <div className="flex flex-col-reverse gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-14 w-full rounded-none border-gray-100 px-8 text-gray-600 sm:w-auto"
            onClick={handleCancel}
            disabled={isBusy}
          >
            {t("common.cancel")}
          </Button>

          <Button
            type="submit"
            size="lg"
            className="h-14 w-full rounded-none px-8 sm:w-auto"
            disabled={isBusy}
          >
            {createCourse.isPending || updateCourse.isPending
              ? "Saving course..."
              : t("common.saveAndNext")}
          </Button>
        </div>
      </form>
    </section>
  );
}
