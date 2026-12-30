import { describe, expect, it } from "vitest";
import { contactSchema, fieldErrors, repeatAction } from "@/lib/contact";

const valid = {
  requestId: "5b0f6f0e-6c1b-4a8e-9a55-0d6c1d1f2a33",
  fromEmail: "visitor@example.com",
  subject: "A book recommendation",
  message: "Have you read this one?",
};

describe("mailbox validation", () => {
  it("accepts a complete message and trims it", () => {
    const parsed = contactSchema.parse({ ...valid, subject: "  Hello  " });
    expect(parsed.subject).toBe("Hello");
  });

  it("requires a real From email, a subject and a message", () => {
    expect(fieldErrors({ ...valid, fromEmail: "not-an-email" }).fromEmail).toBeTruthy();
    expect(fieldErrors({ ...valid, subject: "   " }).subject).toBeTruthy();
    expect(fieldErrors({ ...valid, message: "" }).message).toBeTruthy();
  });

  it("rejects oversized fields and multi-line subjects", () => {
    expect(contactSchema.safeParse({ ...valid, subject: "a".repeat(151) }).success).toBe(false);
    expect(contactSchema.safeParse({ ...valid, message: "a".repeat(4001) }).success).toBe(false);
    expect(contactSchema.safeParse({ ...valid, subject: "Hi\r\nBcc: someone@example.com" }).success).toBe(false);
  });
});

describe("repeat submissions", () => {
  it("reports an already delivered message as sent without sending again", () => {
    expect(repeatAction("sent")).toBe("report_sent");
  });

  it("retries delivery for a stored message that was never delivered", () => {
    expect(repeatAction("stored")).toBe("retry_send");
    expect(repeatAction("failed")).toBe("retry_send");
    expect(repeatAction("not_configured")).toBe("retry_send");
  });
});
