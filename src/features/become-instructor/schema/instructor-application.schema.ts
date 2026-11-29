import { z } from "zod";

export interface InstructorApplicationValidationMessages {
  expertiseRequired: string;
  expertiseMax: string;
  categoryRequired: string;
  categoryInteger: string;
  sampleUrlInvalid: string;
  bioMin: string;
  bioMax: string;
  payoutCountryInvalid: string;
  termsRequired: string;
}

export function createInstructorApplicationSchema(
  messages: InstructorApplicationValidationMessages,
) {
  return z.object({
    expertise: z
      .string()
      .trim()
      .min(1, { error: messages.expertiseRequired })
      .max(255, { error: messages.expertiseMax }),

    category_id: z
      .number({ error: messages.categoryRequired })
      .int({ error: messages.categoryInteger })
      .min(1, { error: messages.categoryRequired }),

    sample_url: z
      .string()
      .trim()
      .refine(
        (value) => value.length === 0 || z.url().safeParse(value).success,
        { error: messages.sampleUrlInvalid },
      ),

    bio: z
      .string()
      .trim()
      .min(30, { error: messages.bioMin })
      .max(5000, { error: messages.bioMax }),

    payout_country: z
      .string()
      .trim()
      .regex(/^[A-Za-z]{2}$/, {
        error: messages.payoutCountryInvalid,
      }),

    agree_terms: z.boolean().refine((value) => value, {
      error: messages.termsRequired,
    }),
  });
}

export type InstructorApplicationFormValues = z.infer<
  ReturnType<typeof createInstructorApplicationSchema>
>;
