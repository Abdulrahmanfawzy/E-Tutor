"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/navigation";

import { MediaUploadField } from "./media-upload-field";
import { CourseDescriptionField } from "./course-description-field";
import { RepeatableTextSection } from "./repeatable-text-section";

import { createCourseAdvanceInformationSchema } from "../../schemas/course-schema";

import { advanceInformationInitialValues } from "../../data/course-options";

import type {
  CourseAdvanceInformationFormValues,
  SubmitAction,
} from "../../types/course-types";

import { useCourseCreation } from "../../context/course-creation-context";
import {
  useUpdateCourseAdvanced,
  useUploadCourseThumbnail,
  useUploadCourseTrailer,
} from "../../hooks/use-create-course";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatInlineDescription(value: string): string {
  return escapeHtml(value)
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/__(.+?)__/g, "<u>$1</u>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/~~(.+?)~~/g, "<s>$1</s>");
}

function descriptionToHtml(value: string): string {
  const lines = value.split(/\r?\n/);
  const html: string[] = [];
  let openList: "ul" | "ol" | null = null;

  const closeList = () => {
    if (openList) {
      html.push(`</${openList}>`);
      openList = null;
    }
  };

  for (const line of lines) {
    const unorderedItem = line.match(/^\s*[-*]\s+(.+)$/);
    const orderedItem = line.match(/^\s*\d+\.\s+(.+)$/);
    const listType = unorderedItem ? "ul" : orderedItem ? "ol" : null;

    if (listType) {
      if (openList !== listType) {
        closeList();
        openList = listType;
        html.push(`<${listType}>`);
      }

      const itemText = (unorderedItem ?? orderedItem)![1];
      html.push(`<li>${formatInlineDescription(itemText)}</li>`);
      continue;
    }

    closeList();
    html.push(
      line.trim() ? `<p>${formatInlineDescription(line)}</p>` : "<p><br></p>",
    );
  }

  closeList();
  return html.join("");
}

export function AdvanceInformationForm() {
  const t = useTranslations("createCourse");
  const router = useRouter();

  const {
    courseId,
    advanceInformation,
    isDraftHydrated,
    setAdvanceInformation,
  } = useCourseCreation();

  const formRef = useRef<HTMLFormElement>(null);

  const submitAction = useRef<SubmitAction>("save");

  const [status, setStatus] = useState("");
  const [statusError, setStatusError] = useState(false);

  const updateAdvanced = useUpdateCourseAdvanced();
  const uploadThumbnail = useUploadCourseThumbnail();
  const uploadTrailer = useUploadCourseTrailer();

  const courseAdvanceInformationSchema = useMemo(
    () => createCourseAdvanceInformationSchema(t),
    [t],
  );

  const {
    control,
    register,
    watch,
    getValues,
    setValue,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CourseAdvanceInformationFormValues>({
    resolver: zodResolver(courseAdvanceInformationSchema),
    defaultValues: advanceInformationInitialValues,
    mode: "onBlur",
  });

  useEffect(() => {
    if (isDraftHydrated) {
      reset(advanceInformation);
    }
  }, [isDraftHydrated, advanceInformation, reset]);

  const learnArray = useFieldArray({
    control,
    name: "whatYouWillLearn",
  });

  const audienceArray = useFieldArray({
    control,
    name: "targetAudience",
  });

  const requirementsArray = useFieldArray({
    control,
    name: "courseRequirements",
  });

  const runSubmit = (action: SubmitAction) => {
    submitAction.current = action;
    setStatus("");
    formRef.current?.requestSubmit();
  };

  const onSubmit = async (values: CourseAdvanceInformationFormValues) => {
    setStatus("");
    setStatusError(false);

    if (!courseId) {
      setStatusError(true);
      setStatus(
        "Course ID is missing. Return to Basic Information and create the draft first.",
      );
      return;
    }

    setAdvanceInformation(values);

    try {
      await updateAdvanced.mutateAsync({
        courseId,
        payload: {
          description: descriptionToHtml(values.courseDescription),
          outcomes: {
            learn: values.whatYouWillLearn
              .map((item) => item.value.trim())
              .filter(Boolean),
            audience: values.targetAudience
              .map((item) => item.value.trim())
              .filter(Boolean),
            requirement: values.courseRequirements
              .map((item) => item.value.trim())
              .filter(Boolean),
          },
        },
      });

      if (values.thumbnail) {
        await uploadThumbnail.mutateAsync({
          courseId,
          file: values.thumbnail,
        });
        setValue("thumbnail", null);
        setAdvanceInformation({ ...getValues(), thumbnail: null });
      }

      if (values.trailer) {
        await uploadTrailer.mutateAsync({
          courseId,
          file: values.trailer,
        });
        setValue("trailer", null);
        setAdvanceInformation({ ...getValues(), trailer: null });
      }

      const action = submitAction.current;

      const messages: Record<SubmitAction, string> = {
        save: t("advanced.status.save"),
        preview: t("advanced.status.preview"),
        next: t("advanced.status.next"),
      };

      if (action === "next") {
        router.push(
          `/instructor/create-course/curriculum?courseId=${courseId}`,
        );
        return;
      }

      setStatus(messages[action]);
    } catch (error) {
      setStatusError(true);
      setStatus(
        error instanceof Error
          ? error.message
          : "Unable to save advanced course information.",
      );
    }
  };

  const handlePrevious = () => {
    router.push("/instructor/create-course");
  };

  return (
    <div className="min-h-screen bg-white">
      <form
        ref={formRef}
        onSubmit={(event) => {
          void handleSubmit(onSubmit)(event);
        }}
        noValidate
        className="mx-auto w-full"
      >
        <header className="flex flex-col gap-4 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <h1 className="text-base font-semibold text-gray-900">
            {t("advanced.heading")}
          </h1>

          <div className="flex items-center gap-3">
            <Button
              type="button"
              size="sm"
              variant="primary-soft"
              onClick={() => runSubmit("save")}
              disabled={
                !isDraftHydrated ||
                isSubmitting ||
                updateAdvanced.isPending ||
                uploadThumbnail.isPending ||
                uploadTrailer.isPending
              }
            >
              {t("common.save")}
            </Button>

            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="text-orange-400 hover:bg-orange-50 hover:text-orange-500"
              onClick={() => runSubmit("preview")}
              disabled={
                !isDraftHydrated ||
                isSubmitting ||
                updateAdvanced.isPending ||
                uploadThumbnail.isPending ||
                uploadTrailer.isPending
              }
            >
              {t("common.saveAndPreview")}
            </Button>
          </div>
        </header>

        <section className="grid gap-7 border-b border-gray-100 px-5 py-6 sm:px-7 lg:grid-cols-2 lg:gap-8">
          <MediaUploadField
            control={control}
            name="thumbnail"
            title={t("advanced.thumbnailTitle")}
            description={t("advanced.thumbnailDescription")}
            accept="image/jpeg,image/png"
            mediaType="image"
          />

          <MediaUploadField
            control={control}
            name="trailer"
            title={t("advanced.trailerTitle")}
            description={t("advanced.trailerDescription")}
            accept="video/mp4,video/webm,video/quicktime"
            mediaType="video"
          />
        </section>

        <CourseDescriptionField
          control={control}
          getValues={getValues}
          setValue={setValue}
          error={errors.courseDescription?.message}
        />

        <RepeatableTextSection
          title={t("advanced.whatYouWillLearn")}
          name="whatYouWillLearn"
          fields={learnArray.fields}
          register={register}
          watch={watch}
          onAdd={() => learnArray.append({ value: "" })}
          onRemove={learnArray.remove}
        />

        <RepeatableTextSection
          title={t("advanced.targetAudience")}
          name="targetAudience"
          fields={audienceArray.fields}
          register={register}
          watch={watch}
          onAdd={() => audienceArray.append({ value: "" })}
          onRemove={audienceArray.remove}
        />

        <RepeatableTextSection
          title={t("advanced.courseRequirements")}
          name="courseRequirements"
          fields={requirementsArray.fields}
          register={register}
          watch={watch}
          onAdd={() => requirementsArray.append({ value: "" })}
          onRemove={requirementsArray.remove}
        />

        <footer className="flex flex-col-reverse gap-3 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <Button
            type="button"
            variant="outline"
            size="default"
            className="w-full rounded-none border-gray-100 text-gray-600 sm:w-auto"
            onClick={handlePrevious}
          >
            {t("common.previous")}
          </Button>

          <Button
            type="button"
            size="default"
            className="w-full rounded-none sm:w-auto"
            disabled={
              !isDraftHydrated ||
              isSubmitting ||
              updateAdvanced.isPending ||
              uploadThumbnail.isPending ||
              uploadTrailer.isPending
            }
            onClick={() => runSubmit("next")}
          >
            {t("common.saveAndNext")}
          </Button>
        </footer>

        {status && (
          <p
            role="status"
            aria-live="polite"
            className={`mx-5 mb-6 border px-4 py-3 text-xs sm:mx-7 ${
              statusError
                ? "border-red-100 bg-red-50 text-red-700"
                : "border-green-100 bg-green-50 text-green-700"
            }`}
          >
            {status}
          </p>
        )}
      </form>
    </div>
  );
}
