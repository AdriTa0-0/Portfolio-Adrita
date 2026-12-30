import { createServerFn } from "@tanstack/react-start";
import { contactSchema, type ContactResult } from "./contact";
import { submitContact } from "./contact.server";

// Public by design: anyone may write to the mailbox. It only ever inserts one
// validated row and returns a status; it never reads messages back to callers.
export const sendContactMessage = createServerFn({ method: "POST" })
  .inputValidator((data) => contactSchema.parse(data))
  .handler(async ({ data }): Promise<ContactResult> => submitContact(data));
