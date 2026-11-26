"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";

import { useRouter } from "@/i18n/navigation";

import CourseMessagesForm from "./course-messages-form";
import InstructorSelector from "./instructor-selector";
import PublishCourseFooter from "./publish-course-footer";
import PublishCourseHeader from "./publish-course-header";

import {
  createPublishCourseSchema,
  type PublishCourseFormValues,
} from "../../schemas/course-schema";
import { useCourseCreation } from "../../context/course-creation-context";
import {
  useAddCourseInstructor,
  useCourseInstructors,
  useRemoveCourseInstructor,
  useUpdateCourseMessages,
} from "../../hooks/use-publish-course";

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export default function PublishCoursePage() {
  const t = useTranslations("createCourse");
  const router = useRouter();

  const {
    courseId,
    publishInformation,
    isDraftHydrated,
    setPublishInformation,
  } = useCourseCreation();

  const [feedback, setFeedback] = useState("");
  const [preview, setPreview] = useState<PublishCourseFormValues | null>(null);

  const publishCourseSchema = useMemo(() => createPublishCourseSchema(t), [t]);

  const instructorsQuery = useCourseInstructors(courseId);
  const updateMessagesMutation = useUpdateCourseMessages();
  const addInstructorMutation = useAddCourseInstructor();
  const removeInstructorMutation = useRemoveCourseInstructor();

  const instructors = instructorsQuery.data ?? [];

  const { control, handleSubmit, reset } = useForm<PublishCourseFormValues>({
    resolver: zodResolver(publishCourseSchema),
    defaultValues: {
      welcomeMessage: "",
      congratulationsMessage: "",
    },
  });

  useEffect(() => {
    if (isDraftHydrated) {
      reset(publishInformation);
    }
  }, [isDraftHydrated, publishInformation, reset]);

  const saveMessages = async (values: PublishCourseFormValues) => {
    if (!courseId) {
      throw new Error(t("publish.courseRequired"));
    }

    setPublishInformation(values);

    const savedMessages = await updateMessagesMutation.mutateAsync({
      courseId,
      payload: {
        welcome_message: values.welcomeMessage,
        congratulation_message: values.congratulationsMessage,
      },
    });

    setPublishInformation({
      welcomeMessage: savedMessages.welcome_message,
      congratulationsMessage: savedMessages.congratulation_message,
    });
  };

  const handleSave = handleSubmit(async (values) => {
    try {
      await saveMessages(values);
      setPreview(null);
      setFeedback(t("publish.feedback.saved"));
    } catch (error) {
      setFeedback(getErrorMessage(error, t("publish.feedback.saveFailed")));
    }
  });

  const handleSaveAndPreview = handleSubmit(async (values) => {
    try {
      await saveMessages(values);
      setPreview(values);
      setFeedback(t("publish.feedback.previewGenerated"));
    } catch (error) {
      setFeedback(getErrorMessage(error, t("publish.feedback.saveFailed")));
    }
  });

  const handleReview = handleSubmit(async (values) => {
    try {
      await saveMessages(values);
      setPreview(null);
      setFeedback(t("publish.feedback.reviewEndpointMissing"));
    } catch (error) {
      setFeedback(getErrorMessage(error, t("publish.feedback.saveFailed")));
    }
  });

  const addInstructor = async (username: string) => {
    if (!courseId) {
      setFeedback(t("publish.courseRequired"));
      return;
    }

    try {
      await addInstructorMutation.mutateAsync({ courseId, username });
      setFeedback(t("publish.feedback.instructorAdded"));
    } catch (error) {
      setFeedback(
        getErrorMessage(error, t("publish.feedback.instructorAddFailed")),
      );
    }
  };

  const removeInstructor = async (instructorId: number) => {
    if (!courseId) {
      setFeedback(t("publish.courseRequired"));
      return;
    }

    try {
      await removeInstructorMutation.mutateAsync({
        courseId,
        coInstructorId: instructorId,
      });
      setFeedback(t("publish.feedback.instructorRemoved"));
    } catch (error) {
      setFeedback(
        getErrorMessage(error, t("publish.feedback.instructorRemoveFailed")),
      );
    }
  };

  const handlePrevious = () => {
    if (!courseId) {
      router.push("/instructor/create-course");
      return;
    }

    router.push(`/instructor/create-course/curriculum?courseId=${courseId}`);
  };

  return (
    <main className="flex min-h-screen flex-col bg-white">
      <PublishCourseHeader
        onSave={handleSave}
        onSaveAndPreview={handleSaveAndPreview}
        isSaving={updateMessagesMutation.isPending}
      />

      <form onSubmit={handleReview} className="flex flex-1 flex-col" noValidate>
        <div className="space-y-10 px-5 pt-10 sm:px-10">
          <CourseMessagesForm control={control} />

          <InstructorSelector
            instructors={instructors}
            hasCourse={Boolean(courseId)}
            isLoading={!isDraftHydrated || instructorsQuery.isLoading}
            isError={instructorsQuery.isError}
            isAdding={addInstructorMutation.isPending}
            isRemoving={removeInstructorMutation.isPending}
            onAdd={addInstructor}
            onRemove={removeInstructor}
          />

          {preview && (
            <section
              aria-label={t("publish.preview.ariaLabel")}
              className="max-w-4xl border border-gray-100 bg-gray-50 p-5"
            >
              <h2 className="text-base font-semibold text-gray-900">
                {t("publish.preview.title")}
              </h2>

              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">
                    {t("publish.preview.welcome")}
                  </h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-gray-600">
                    {preview.welcomeMessage || t("publish.preview.noWelcome")}
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-900">
                    {t("publish.preview.congratulations")}
                  </h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-gray-600">
                    {preview.congratulationsMessage ||
                      t("publish.preview.noCongratulations")}
                  </p>
                </div>
              </div>
            </section>
          )}
        </div>

        {feedback && (
          <p
            role="status"
            aria-live="polite"
            className="mx-5 mt-6 text-sm text-gray-600 sm:mx-10"
          >
            {feedback}
          </p>
        )}

        <PublishCourseFooter
          onPreviousStep={handlePrevious}
          isSubmitting={updateMessagesMutation.isPending}
        />
      </form>
    </main>
  );
}
