import { z } from "zod";

// Shared by the mailbox form and the server, so both enforce the same rules.
export const contactSchema = z.object({
  requestId: z.string().uuid(),
  fromEmail: z
    .string()
    .trim()
    .min(1, "Please add your email so Adrita can reply.")
    .max(255, "That email is too long.")
    .email("That doesn't look like a valid email address."),
  subject: z
    .string()
    .trim()
    .min(1, "Please add a subject.")
    .max(150, "Subject must be 150 characters or fewer.")
    .refine((value) => !/[\r\n]/.test(value), "Subject must be a single line."),
  message: z
    .string()
    .trim()
    .min(1, "Please write a message.")
    .max(4000, "Message must be 4000 characters or fewer."),
  // Hidden field a person leaves empty; bots tend to fill it.
  website: z.string().max(200).optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;

/** What the visitor is told. "sent" only ever means the email service accepted it. */
export type ContactStatus = "sent" | "stored_not_sent" | "send_failed" | "error";
export type ContactResult = { status: ContactStatus };

export type StoredDeliveryStatus = "stored" | "sent" | "not_configured" | "failed";

/**
 * A repeat of an already-stored message (double click, retry) never creates a
 * second row. If the first attempt was delivered we report that; otherwise the
 * server may try the email again.
 */
export function repeatAction(stored: string): "report_sent" | "retry_send" {
  return stored === "sent" ? "report_sent" : "retry_send";
}

export type FieldErrors = Partial<Record<"fromEmail" | "subject" | "message", string>>;

export function fieldErrors(input: unknown): FieldErrors {
  const parsed = contactSchema.safeParse(input);
  if (parsed.success) return {};
  const errors: FieldErrors = {};
  for (const issue of parsed.error.issues) {
    const key = issue.path[0];
    if ((key === "fromEmail" || key === "subject" || key === "message") && !errors[key]) {
      errors[key] = issue.message;
    }
  }
  return errors;
}
