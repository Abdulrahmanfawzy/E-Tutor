"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import CourseMessagesForm from "./course-messages-form";
import InstructorSelector from "./instructor-selector";
import PublishCourseFooter from "./publish-course-footer";
import PublishCourseHeader from "./publish-course-header";

import {
  createPublishCourseSchema,
  type PublishCourseFormValues,
} from "../../schemas/course-schema";
import type { ApiCurriculumSection } from "../../types/curriculum-api.types";
import { useCourseCreation } from "../../context/course-creation-context";
import {
  useAddCourseInstructor,
  useCourseInstructors,
  useRemoveCourseInstructor,
  useUpdateCourseMessages,
} from "../../hooks/use-publish-course";

interface PublishCoursePageProps {
  initialCourseId?: number | null;
  initialCurriculum?: ApiCurriculumSection[] | null;
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export default function PublishCoursePage({
  initialCourseId = null,
  initialCurriculum = null,
}: PublishCoursePageProps) {
  const t = useTranslations("createCourse");
  const router = useRouter();

  const {
    courseId,
    basicInformation,
    advanceInformation,
    curriculum,
    publishInformation,
    isDraftHydrated,
    setCourseId,
    setPublishInformation,
  } = useCourseCreation();

  const activeCourseId = initialCourseId ?? courseId;

  useEffect(() => {
    if (initialCourseId && initialCourseId !== courseId) {
      setCourseId(initialCourseId);
    }
  }, [initialCourseId, courseId, setCourseId]);

  const [preview, setPreview] = useState<PublishCourseFormValues | null>(null);

  const publishCourseSchema = useMemo(() => createPublishCourseSchema(t), [t]);

  const instructorsQuery = useCourseInstructors(activeCourseId);
  const updateMessagesMutation = useUpdateCourseMessages();
  const addInstructorMutation = useAddCourseInstructor();
  const removeInstructorMutation = useRemoveCourseInstructor();

  const instructors = instructorsQuery.data ?? [];
  const previewSections =
    initialCurriculum && initialCurriculum.length > 0
      ? initialCurriculum
      : (curriculum ?? initialCurriculum ?? []);

  const { control, handleSubmit, reset } = useForm<PublishCourseFormValues>({
    resolver: zodResolver(publishCourseSchema),
    defaultValues: {
      welcomeMessage: "",
      congratulationsMessage: "",
    },
  });

  useEffect(() => {
    if (isDraftHydrated) {
      reset({
        welcomeMessage: publishInformation.welcomeMessage ?? "",
        congratulationsMessage: publishInformation.congratulationsMessage ?? "",
      });
    }
  }, [isDraftHydrated, publishInformation, reset]);

  const saveMessages = async (values: PublishCourseFormValues) => {
    if (!activeCourseId) {
      throw new Error(t("publish.courseRequired"));
    }

    const savedMessages = await updateMessagesMutation.mutateAsync({
      courseId: activeCourseId,
      payload: {
        welcome_message: values.welcomeMessage,
        congratulation_message: values.congratulationsMessage,
      },
    });

    setPublishInformation({
      welcomeMessage: savedMessages?.welcome_message ?? values.welcomeMessage,
      congratulationsMessage:
        savedMessages?.congratulation_message ?? values.congratulationsMessage,
    });
  };

  const handleSave = handleSubmit(async (values) => {
    try {
      await saveMessages(values);
      setPreview(null);
      toast.success(t("publish.feedback.saved"));
    } catch (error) {
      toast.error(getErrorMessage(error, t("publish.feedback.saveFailed")));
    }
  });

  const handleSaveAndPreview = handleSubmit(async (values) => {
    try {
      await saveMessages(values);
      setPreview(values);
    } catch (error) {
      toast.error(getErrorMessage(error, t("publish.feedback.saveFailed")));
    }
  });

  const handleReview = handleSubmit(async (values) => {
    try {
      await saveMessages(values);
      setPreview(null);
      toast.success(t("publish.feedback.submitted"));
    } catch (error) {
      toast.error(getErrorMessage(error, t("publish.feedback.saveFailed")));
    }
  });

  const addInstructor = async (username: string) => {
    if (!activeCourseId) {
      toast.error(t("publish.courseRequired"));
      return;
    }

    try {
      await addInstructorMutation.mutateAsync({
        courseId: activeCourseId,
        username,
      });
      toast.success(t("publish.feedback.instructorAdded"));
    } catch (error) {
      toast.error(
        getErrorMessage(error, t("publish.feedback.instructorAddFailed")),
      );
    }
  };

  const removeInstructor = async (instructorId: number) => {
    if (!activeCourseId) {
      toast.error(t("publish.courseRequired"));
      return;
    }

    try {
      await removeInstructorMutation.mutateAsync({
        courseId: activeCourseId,
        coInstructorId: instructorId,
      });
      toast.success(t("publish.feedback.instructorRemoved"));
    } catch (error) {
      toast.error(
        getErrorMessage(error, t("publish.feedback.instructorRemoveFailed")),
      );
    }
  };

  const handlePrevious = () => {
    if (!activeCourseId) {
      router.push("/instructor/create-course");
      return;
    }

    router.push(
      `/instructor/create-course/curriculum?courseId=${activeCourseId}`,
    );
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
            hasCourse={Boolean(activeCourseId)}
            isLoading={!isDraftHydrated || instructorsQuery.isLoading}
            isError={instructorsQuery.isError}
            isAdding={addInstructorMutation.isPending}
            isRemoving={removeInstructorMutation.isPending}
            onAdd={addInstructor}
            onRemove={removeInstructor}
          />

        </div>

        <PublishCourseFooter
          onPreviousStep={handlePrevious}
          isSubmitting={updateMessagesMutation.isPending}
        />
      </form>

      <Dialog
        open={preview !== null}
        onOpenChange={(open) => {
          if (!open) setPreview(null);
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="max-h-[85vh] max-w-3xl overflow-y-auto p-6 sm:p-7"
        >
          <DialogHeader>
            <DialogTitle>{t("publish.preview.title")}</DialogTitle>
            <DialogDescription>
              {t("publish.preview.reviewDescription")}
            </DialogDescription>
          </DialogHeader>

          <div
            aria-label={t("publish.preview.ariaLabel")}
            className="grid gap-4 sm:grid-cols-2"
          >
            <PreviewStep
              title={t("publish.preview.basicInformation")}
              lines={[
                `${t("publish.preview.courseTitle")}: ${basicInformation.title || "—"}`,
                `${t("publish.preview.courseSubtitle")}: ${basicInformation.subtitle || "—"}`,
              ]}
            />
            <PreviewStep
              title={t("publish.preview.advanceInformation")}
              lines={[
                `${t("publish.preview.description")}: ${advanceInformation.courseDescription || "—"}`,
                t("publish.preview.learningOutcomes", {
                  count: advanceInformation.whatYouWillLearn.filter(
                    ({ value }) => value.trim(),
                  ).length,
                }),
              ]}
            />
            <PreviewStep
              title={t("publish.preview.curriculum")}
              lines={[
                t("publish.preview.sections", {
                  count: previewSections.length,
                }),
                t("publish.preview.lectures", {
                  count: previewSections.reduce(
                    (total, section) => total + section.lectures.length,
                    0,
                  ),
                }),
              ]}
            />
            <PreviewStep
              title={t("publish.preview.publishInformation")}
              lines={[
                `${t("publish.preview.welcome")}: ${preview?.welcomeMessage || t("publish.preview.noWelcome")}`,
                `${t("publish.preview.congratulations")}: ${preview?.congratulationsMessage || t("publish.preview.noCongratulations")}`,
              ]}
            />
          </div>

          <DialogFooter className="-mx-6 -mb-6 sm:-mx-7 sm:-mb-7">
            <Button
              type="button"
              variant="outline"
              onClick={() => setPreview(null)}
            >
              {t("common.cancel")}
            </Button>
            <Button type="button" onClick={() => setPreview(null)}>
              {t("publish.preview.ok")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}

function PreviewStep({ title, lines }: { title: string; lines: string[] }) {
  return (
    <section className="border border-gray-100 bg-gray-50 p-4">
      <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
      <div className="mt-3 space-y-2">
        {lines.map((line, index) => (
          <p key={`${title}-${index}`} className="break-words text-sm text-gray-600">
            {line}
          </p>
        ))}
      </div>
    </section>
  );
}
