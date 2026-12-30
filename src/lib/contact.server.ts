import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { repeatAction, type ContactInput, type ContactResult, type StoredDeliveryStatus } from "./contact";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/resend";

type Stored = { id: string; from_email: string; subject: string; message: string };

async function setStatus(id: string, status: StoredDeliveryStatus) {
  const { error } = await supabaseAdmin
    .from("contact_submissions")
    .update({ delivery_status: status })
    .eq("id", id);
  if (error) console.error("[contact] could not record delivery status", error.code);
}

/**
 * Sends the stored message to Adrita's private inbox through Resend.
 * Needs, all server-side only:
 *   CONTACT_TO_EMAIL   - Adrita's private address (never sent to the browser)
 *   CONTACT_FROM_EMAIL - a sender on a domain verified in Resend
 *   RESEND_API_KEY + LOVABLE_API_KEY - created by connecting Resend
 */
async function deliver(row: Stored): Promise<StoredDeliveryStatus> {
  const to = process.env["CONTACT_TO_EMAIL"];
  const from = process.env["CONTACT_FROM_EMAIL"];
  const resendKey = process.env["RESEND_API_KEY"];
  const lovableKey = process.env["LOVABLE_API_KEY"];
  if (!to || !from || !resendKey || !lovableKey) return "not_configured";

  try {
    const response = await fetch(`${GATEWAY_URL}/emails`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${lovableKey}`,
        "X-Connection-Api-Key": resendKey,
        "Idempotency-Key": `contact-${row.id}`,
      },
      body: JSON.stringify({
        from: `Portfolio mailbox <${from}>`,
        to: [to],
        reply_to: row.from_email,
        subject: `[Portfolio] ${row.subject}`,
        text: `From: ${row.from_email}\nSubject: ${row.subject}\n\n${row.message}`,
      }),
    });
    if (!response.ok) {
      const body = await response.text();
      console.error(`[contact] email request failed [${response.status}]: ${body}`);
      return "failed";
    }
    return "sent";
  } catch (error) {
    console.error("[contact] email request threw", error instanceof Error ? error.message : "unknown");
    return "failed";
  }
}

function toResult(status: StoredDeliveryStatus): ContactResult {
  if (status === "sent") return { status: "sent" };
  if (status === "failed") return { status: "send_failed" };
  return { status: "stored_not_sent" };
}

export async function submitContact(input: ContactInput): Promise<ContactResult> {
  const isBot = Boolean(input.website && input.website.trim().length > 0);
  const row: Stored = {
    id: input.requestId,
    from_email: input.fromEmail,
    subject: input.subject,
    message: input.message,
  };

  const { error } = await supabaseAdmin
    .from("contact_submissions")
    .insert({ ...row, flagged_spam: isBot });

  let stored = row;
  if (error) {
    // 23505: this requestId is already stored, so this is a repeat of the same message.
    if (error.code !== "23505") {
      console.error("[contact] could not store message", error.code);
      return { status: "error" };
    }
    const existing = await supabaseAdmin
      .from("contact_submissions")
      .select("id, from_email, subject, message, delivery_status, flagged_spam")
      .eq("id", input.requestId)
      .maybeSingle();
    if (existing.error || !existing.data) return { status: "error" };
    if (existing.data.flagged_spam) return { status: "stored_not_sent" };
    if (repeatAction(existing.data.delivery_status) === "report_sent") return { status: "sent" };
    stored = existing.data;
  }

  // Trapped submissions are kept for review but never emailed.
  if (isBot) return { status: "stored_not_sent" };

  const status = await deliver(stored);
  await setStatus(stored.id, status);
  return toResult(status);
}
