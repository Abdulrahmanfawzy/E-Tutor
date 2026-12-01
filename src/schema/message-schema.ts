import { z } from "zod";

export interface MessageValidationMessages {
  messageRequired: string;
  messageMax: string;
}

export interface NewMessageValidationMessages extends MessageValidationMessages {
  recipientRequired: string;
}

const defaultMessageValidation: MessageValidationMessages = {
  messageRequired: "Please enter a message.",
  messageMax: "Message cannot exceed 2000 characters.",
};

const defaultNewMessageValidation: NewMessageValidationMessages = {
  ...defaultMessageValidation,
  recipientRequired: "Please select a recipient.",
};

function createMessageBodyField(messages: MessageValidationMessages) {
  return z
    .string()
    .trim()
    .min(1, messages.messageRequired)
    .max(2000, messages.messageMax);
}

/** Creates a Zod schema for composing a reply message with localized errors. */
export function createMessageSchema(
  messages: MessageValidationMessages = defaultMessageValidation,
) {
  return z.object({
    message: createMessageBodyField(messages),
  });
}

/** Creates a Zod schema for starting a new message thread with localized errors. */
export function createNewMessageSchema(
  messages: NewMessageValidationMessages = defaultNewMessageValidation,
) {
  return z.object({
    teacherId: z.string().min(1, messages.recipientRequired),
    message: createMessageBodyField(messages),
  });
}

export const messageSchema = createMessageSchema();
export const newMessageSchema = createNewMessageSchema();

export type NewMessageFormValues = z.infer<typeof newMessageSchema>;
export type MessageFormValues = z.infer<typeof messageSchema>;