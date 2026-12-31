import { z } from "zod";

export const INVALID_EMAIL_MESSAGE =
  "This email address doesn't seem to exist. Please check it.";

// Shared by the mailbox form and the server, so both enforce the same rules.
export const contactSchema = z.object({
  requestId: z.string().uuid(),
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(80, "Name must be 80 characters or fewer.")
    .refine((value) => !/[\r\n]/.test(value), "Name must be a single line."),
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
export type ContactStatus =
  | "sent"
  | "stored_not_sent"
  | "send_failed"
  | "error"
  | "invalid_email";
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

export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export type FieldErrorKey = "name" | "fromEmail" | "subject" | "message";
export type FieldErrors = Partial<Record<FieldErrorKey, string>>;

export function fieldErrors(input: unknown): FieldErrors {
  const parsed = contactSchema.safeParse(input);
  if (parsed.success) return {};
  const errors: FieldErrors = {};
  for (const issue of parsed.error.issues) {
    const key = issue.path[0];
    if (
      (key === "name" || key === "fromEmail" || key === "subject" || key === "message") &&
      !errors[key]
    ) {
      errors[key] = issue.message;
    }
  }
  return errors;
}
