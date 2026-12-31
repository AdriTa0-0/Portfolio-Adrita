import { describe, expect, it } from "vitest";
import { contactSchema, escapeHtml, fieldErrors, repeatAction } from "@/lib/contact";
import { buildContactEmailPayload } from "@/lib/contact.server";

const valid = {
  requestId: "5b0f6f0e-6c1b-4a8e-9a55-0d6c1d1f2a33",
  name: "Adrita Visitor",
  fromEmail: "visitor@example.com",
  subject: "A book recommendation",
  message: "Have you read this one?",
};

describe("mailbox validation", () => {
  it("accepts a complete message and trims fields", () => {
    const parsed = contactSchema.parse({
      ...valid,
      name: "  Alex Morgan  ",
      subject: "  Hello  ",
    });
    expect(parsed.name).toBe("Alex Morgan");
    expect(parsed.subject).toBe("Hello");
  });

  it("requires a valid Name, real From email, subject, and message", () => {
    expect(fieldErrors({ ...valid, name: " " }).name).toBeTruthy();
    expect(fieldErrors({ ...valid, name: "A" }).name).toBeTruthy();
    expect(fieldErrors({ ...valid, name: "a".repeat(81) }).name).toBeTruthy();
    expect(fieldErrors({ ...valid, name: "Alex\nInjected" }).name).toBeTruthy();
    expect(fieldErrors({ ...valid, fromEmail: "not-an-email" }).fromEmail).toBeTruthy();
    expect(fieldErrors({ ...valid, subject: "   " }).subject).toBeTruthy();
    expect(fieldErrors({ ...valid, message: "" }).message).toBeTruthy();
  });

  it("rejects oversized fields and multi-line subjects", () => {
    expect(contactSchema.safeParse({ ...valid, subject: "a".repeat(151) }).success).toBe(false);
    expect(contactSchema.safeParse({ ...valid, message: "a".repeat(4001) }).success).toBe(false);
    expect(
      contactSchema.safeParse({ ...valid, subject: "Hi\r\nBcc: someone@example.com" }).success,
    ).toBe(false);
  });
});

describe("email escaping and payload formatting", () => {
  it("escapes HTML special characters in user content", () => {
    expect(escapeHtml(`<script>alert("x")</script> & 'y'`)).toBe(
      "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;y&#39;",
    );
  });

  it("includes sender name in subject and body with reply_to preserved and HTML escaped", () => {
    const payload = buildContactEmailPayload(
      {
        id: valid.requestId,
        sender_name: `Jane <b>"Doe"</b>`,
        from_email: valid.fromEmail,
        subject: "Hello <world>",
        message: "Line 1\n<img src=x onerror=alert(1)>",
      },
      "mailbox@example.org",
      "owner@example.org",
    );

    expect(payload.reply_to).toBe(valid.fromEmail);
    expect(payload.subject).toBe(`[Portfolio] From Jane <b>"Doe"</b>: Hello <world>`);
    expect(payload.text).toContain(`Name: Jane <b>"Doe"</b>`);
    expect(payload.text).toContain(`From: ${valid.fromEmail}`);
    expect(payload.html).toContain("&lt;b&gt;&quot;Doe&quot;&lt;/b&gt;");
    expect(payload.html).toContain("Line 1<br />&lt;img src=x onerror=alert(1)&gt;");
    expect(payload.html).not.toContain("<img ");
    expect(payload.html).not.toContain("<b>");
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
