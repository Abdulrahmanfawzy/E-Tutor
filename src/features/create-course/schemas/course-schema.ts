import { z } from "zod";
import type { CourseCategory } from "../types/course-api.types";

export type CourseTranslator = (
  key: string,
  values?: Record<string, string | number>,
) => string;

export const createCourseSchema = (
  t: CourseTranslator,
  categories: CourseCategory[],
) =>
  z
    .object({
      title: z
        .string()
        .trim()
        .min(1, t("validation.titleRequired"))
        .max(80, t("validation.titleMax")),

      subtitle: z
        .string()
        .trim()
        .min(1, t("validation.subtitleRequired"))
        .max(120, t("validation.subtitleMax")),

      category: z.string().min(1, t("validation.categoryRequired")),

      subcategory: z.string(),

      topic: z.string().trim().min(1, t("validation.topicRequired")).max(120),

      language: z.string().min(1, t("validation.languageRequired")).max(30),

      subtitleLanguage: z.string().max(30),

      level: z.string().min(1, t("validation.levelRequired")),

      duration: z
        .string()
        .min(1, t("validation.durationRequired"))
        .refine(
          (value) =>
            Number.isInteger(Number(value)) &&
            Number(value) >= 1 &&
            Number(value) <= 1000,
          t("validation.durationPositive"),
        ),

      durationUnit: z.enum(["hour", "day", "week", "month"]),
    })
    .superRefine((values, context) => {
      const selectedCategory = categories.find(
        (category) => category.id === Number(values.category),
      );

      if (!selectedCategory) {
        context.addIssue({
          code: "custom",
          path: ["category"],
          message: t("validation.categoryRequired"),
        });

        return;
      }

      const validSubcategory = selectedCategory.children.some(
        (child) => child.id === Number(values.subcategory),
      );

      if (!values.subcategory || !validSubcategory) {
        context.addIssue({
          code: "custom",
          path: ["subcategory"],
          message: t("validation.subcategoryRequired"),
        });
      }
    });

export type CourseFormValues = z.infer<ReturnType<typeof createCourseSchema>>;

export const defaultCourseValues: CourseFormValues = {
  title: "",
  subtitle: "",
  category: "",
  subcategory: "",
  topic: "",
  language: "",
  subtitleLanguage: "",
  level: "",
  duration: "",
  durationUnit: "day",
};

export const createCourseAdvanceInformationSchema = (t: CourseTranslator) => {
  const uploadedFileSchema = z.custom<File | null>(
    (value) =>
      value === null || (typeof File !== "undefined" && value instanceof File),
    {
      message: t("validation.invalidFile"),
    },
  );

  const repeatedTextSchema = z.object({
    value: z.string().max(120, t("validation.maxCharacters", { max: 120 })),
  });

  return z.object({
    thumbnail: uploadedFileSchema,
    trailer: uploadedFileSchema,

    courseDescription: z
      .string()
      .max(20000, t("validation.descriptionTooLong")),

    whatYouWillLearn: z.array(repeatedTextSchema).min(4).max(8),

    targetAudience: z.array(repeatedTextSchema).min(4).max(8),

    courseRequirements: z.array(repeatedTextSchema).min(4).max(8),
  });
};

export type CourseAdvanceInformationFormValues = z.infer<
  ReturnType<typeof createCourseAdvanceInformationSchema>
>;

export const createPublishCourseSchema = (t: CourseTranslator) =>
  z.object({
    welcomeMessage: z.string().max(2000, t("validation.welcomeMax")),

    congratulationsMessage: z
      .string()
      .max(2000, t("validation.congratulationsMax")),
  });

export type PublishCourseFormValues = z.infer<
  ReturnType<typeof createPublishCourseSchema>
>;

export const createCurriculumNameSchema = (t: CourseTranslator) =>
  z.object({
    name: z
      .string()
      .trim()
      .min(1, t("validation.nameRequired"))
      .max(255, "Name cannot exceed 255 characters."),
  });
export type CurriculumNameValues = z.infer<
  ReturnType<typeof createCurriculumNameSchema>
>;
