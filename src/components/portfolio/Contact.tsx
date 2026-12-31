import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Github, Linkedin, LoaderCircle, Send } from "lucide-react";
import { useId, useRef, useState, type FormEvent } from "react";
import stampUrl from "@/assets/mitzu-sit.webp";
import { contact, footerLine, identity } from "@/content/portfolio";
import {
  fieldErrors,
  INVALID_EMAIL_MESSAGE,
  type ContactStatus,
  type FieldErrors,
} from "@/lib/contact";
import { sendContactMessage } from "@/lib/contact.functions";
import { cn } from "@/lib/utils";
import { RadialFooterNav } from "./RadialFooterNav";
import { Reveal, Section, SectionHeading } from "./primitives";
import { useSound } from "./providers";

const NOTICES: Record<
  Exclude<ContactStatus, "invalid_email">,
  { tone: "good" | "warn" | "bad"; text: string }
> = {
  sent: { tone: "good", text: "Sent! Your message is on its way to Adrita's inbox." },
  stored_not_sent: {
    tone: "warn",
    text: "Your message was saved safely, but live email delivery awaits server Resend keys.",
  },
  send_failed: {
    tone: "warn",
    text: "Your message was saved, but the email couldn't be sent just now. Press Send Message to try again.",
  },
  error: { tone: "bad", text: "Something went wrong and your message wasn't saved. Please try again." },
};

function MailboxArt({ raised }: { raised: boolean }) {
  return (
    <svg viewBox="0 0 260 300" className="mx-auto w-full max-w-64" role="img" aria-label="A mailbox">
      <rect x="118" y="150" width="24" height="140" rx="6" className="fill-plum/50" />
      <ellipse cx="130" cy="292" rx="70" ry="6" className="fill-lavender" />
      <path d="M30 170 V95 a55 55 0 0 1 55 -55 h95 a55 55 0 0 1 55 55 v75 z" className="fill-primary" />
      <path d="M30 170 V95 a55 55 0 0 1 110 0 v75 z" className="fill-lavender" />
      <rect x="52" y="112" width="66" height="9" rx="4.5" className="fill-primary" />
      <g
        className="transition-transform duration-700 ease-out"
        style={{ transformOrigin: "196px 118px", transform: raised ? "rotate(-90deg)" : "none" }}
      >
        <rect x="192" y="114" width="46" height="8" rx="4" className="fill-background" />
        <rect x="222" y="98" width="20" height="18" rx="3" className="fill-sky" />
      </g>
      <circle cx="196" cy="118" r="6" className="fill-background" />
    </svg>
  );
}

export function Contact() {
  const { pop } = useSound();
  const send = useServerFn(sendContactMessage);
  const formId = useId();
  const requestId = useRef<string | null>(null);
  const [values, setValues] = useState({
    name: "",
    fromEmail: "",
    subject: "",
    message: "",
    website: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<ContactStatus | null>(null);

  const mutation = useMutation({
    mutationFn: (payload: Parameters<typeof send>[0]) => send(payload),
    onSuccess: (result) => {
      if (result.status === "invalid_email") {
        setStatus(null);
        setErrors((current) => ({ ...current, fromEmail: INVALID_EMAIL_MESSAGE }));
        requestId.current = null;
        return;
      }
      setStatus(result.status);
      if (result.status === "sent" || result.status === "stored_not_sent") {
        setValues({ name: "", fromEmail: "", subject: "", message: "", website: "" });
        requestId.current = null;
      }
    },
    onError: () => setStatus("error"),
  });

  const update = (key: keyof typeof values) => (event: { target: { value: string } }) => {
    setValues((current) => ({ ...current, [key]: event.target.value }));
    requestId.current = null;
    if (key !== "website" && errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (mutation.isPending) return;
    requestId.current ??= crypto.randomUUID();
    const payload = { requestId: requestId.current, ...values };
    const found = fieldErrors(payload);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setStatus(null);
      return;
    }
    pop();
    setStatus(null);
    mutation.mutate({ data: payload });
  };

  const notice = status && status !== "invalid_email" ? NOTICES[status] : null;
  const field =
    "w-full border-0 border-b border-input bg-transparent px-0 py-2.5 text-lg text-ink placeholder:text-muted-foreground/60 focus:border-primary focus:outline-hidden focus:ring-0 focus-visible:rounded-none";
  const social =
    "inline-flex items-center gap-2 rounded-full border border-primary/25 bg-background px-5 py-3 text-sm font-medium text-ink shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/45 hover:bg-lavender-soft";

  return (
    <Section id="contact" className="bg-lavender-soft/65 py-16 sm:py-24">
      <div className="grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeading
            index="09"
            eyebrow="Contact"
            title={contact.heading}
            subtitle={contact.description}
          />
          <Reveal className="mt-10" delay={0.1}>
            <MailboxArt raised={mutation.isPending || status === "sent"} />
          </Reveal>
          {/* Centered neatly beneath the mailbox */}
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {identity.githubUrl ? (
              <a
                href={identity.githubUrl}
                target="_blank"
                rel="noreferrer"
                className={social}
                aria-label="Adrita Guha on GitHub (opens in a new tab)"
              >
                <Github className="size-4" /> GitHub
              </a>
            ) : null}
            {identity.linkedinUrl ? (
              <a
                href={identity.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className={social}
                aria-label="Adrita Guha on LinkedIn (opens in a new tab)"
              >
                <Linkedin className="size-4" /> LinkedIn
              </a>
            ) : null}
          </div>
        </div>

        <Reveal className="lg:col-span-7" delay={0.15}>
          <form
            onSubmit={onSubmit}
            noValidate
            aria-label="Send Adrita a message"
            className="relative rounded-[2rem] bg-card p-7 shadow-lift transition-transform duration-500 focus-within:-rotate-0 sm:p-10 lg:rotate-1"
          >
            <div
              className="absolute right-6 top-6 hidden rotate-6 rounded-md border-2 border-dashed border-plum/50 bg-sky-soft p-1.5 sm:block"
              aria-hidden
            >
              <img src={stampUrl} alt="" width={64} height={64} loading="lazy" className="size-14" />
            </div>
            <p className="eyebrow">A letter for Adrita</p>

            {/* Spam trap: hidden from people and assistive tech; bots tend to fill it. */}
            <div className="absolute -left-[9999px] top-auto size-px overflow-hidden" aria-hidden>
              <label htmlFor={`${formId}-website`}>Website</label>
              <input
                id={`${formId}-website`}
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={values.website}
                onChange={update("website")}
              />
            </div>

            <div className="mt-8 space-y-7 sm:pr-24">
              <div>
                <label
                  htmlFor={`${formId}-name`}
                  className="font-mono text-xs uppercase tracking-[0.16em] text-plum"
                >
                  Name
                </label>
                <input
                  id={`${formId}-name`}
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Your name"
                  maxLength={80}
                  value={values.name}
                  onChange={update("name")}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? `${formId}-name-error` : undefined}
                  className={field}
                />
                {errors.name ? (
                  <p id={`${formId}-name-error`} className="mt-1.5 text-sm text-destructive">
                    {errors.name}
                  </p>
                ) : null}
              </div>
              <div>
                <label
                  htmlFor={`${formId}-from`}
                  className="font-mono text-xs uppercase tracking-[0.16em] text-plum"
                >
                  From
                </label>
                <input
                  id={`${formId}-from`}
                  name="fromEmail"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  maxLength={255}
                  value={values.fromEmail}
                  onChange={update("fromEmail")}
                  aria-invalid={Boolean(errors.fromEmail)}
                  aria-describedby={errors.fromEmail ? `${formId}-from-error` : undefined}
                  className={field}
                />
                {errors.fromEmail ? (
                  <p id={`${formId}-from-error`} className="mt-1.5 text-sm text-destructive">
                    {errors.fromEmail}
                  </p>
                ) : null}
              </div>
              <div>
                <label
                  htmlFor={`${formId}-subject`}
                  className="font-mono text-xs uppercase tracking-[0.16em] text-plum"
                >
                  Subject
                </label>
                <input
                  id={`${formId}-subject`}
                  name="subject"
                  type="text"
                  placeholder="What's this about?"
                  maxLength={150}
                  value={values.subject}
                  onChange={update("subject")}
                  aria-invalid={Boolean(errors.subject)}
                  aria-describedby={errors.subject ? `${formId}-subject-error` : undefined}
                  className={field}
                />
                {errors.subject ? (
                  <p id={`${formId}-subject-error`} className="mt-1.5 text-sm text-destructive">
                    {errors.subject}
                  </p>
                ) : null}
              </div>
            </div>
            <div className="mt-7">
              <label
                htmlFor={`${formId}-message`}
                className="font-mono text-xs uppercase tracking-[0.16em] text-plum"
              >
                Message
              </label>
              <textarea
                id={`${formId}-message`}
                name="message"
                rows={6}
                placeholder="Write your message here…"
                maxLength={4000}
                value={values.message}
                onChange={update("message")}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? `${formId}-message-error` : undefined}
                className={cn(field, "resize-y leading-relaxed")}
              />
              {errors.message ? (
                <p id={`${formId}-message-error`} className="mt-1.5 text-sm text-destructive">
                  {errors.message}
                </p>
              ) : null}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="submit"
                disabled={mutation.isPending}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-medium text-primary-foreground shadow-soft transition-transform hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-70"
              >
                {mutation.isPending ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" /> Sending…
                  </>
                ) : (
                  <>
                    <Send className="size-4" /> Send Message
                  </>
                )}
              </button>
              <p className="text-sm text-muted-foreground">
                Your email stays private and is only used so Adrita can reply.
              </p>
            </div>

            <div role="status" aria-live="polite" className="mt-6 min-h-6">
              {notice ? (
                <p
                  className={cn(
                    "rounded-2xl px-4 py-3 text-sm",
                    notice.tone === "good" && "bg-sky-soft text-secondary-foreground",
                    notice.tone === "warn" && "bg-lavender-soft text-accent-foreground",
                    notice.tone === "bad" && "bg-destructive/10 text-destructive",
                  )}
                >
                  {notice.text}
                </p>
              ) : null}
            </div>
          </form>
        </Reveal>
      </div>
    </Section>
  );
}

export function Footer() {
  const socialLink =
    "inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-plum/20 bg-white/75 px-3.5 py-2 text-sm font-medium text-ink shadow-xs backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:bg-white";

  // Seamless repeating scalloped wave matching reference shape in calm lavender-plum tone
  const waveSvg = encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="22" viewBox="0 0 64 22"><path d="M0,12 Q16,22 32,12 T64,12 L64,22 L0,22 Z" fill="#f3effc"/><path d="M0,12 Q16,22 32,12 T64,12" fill="none" stroke="rgba(110,96,162,0.28)" stroke-width="1.4"/></svg>`,
  );

  return (
    <footer className="relative bg-lavender-soft/65 pt-5">
      {/* Seamless scalloped wavy top border ("dheu dheu" effect) */}
      <div
        aria-hidden
        className="pointer-events-none h-[22px] w-full bg-repeat-x"
        style={{
          backgroundImage: `url("data:image/svg+xml,${waveSvg}")`,
          backgroundSize: "64px 22px",
        }}
      />

      {/* Soft lavender-tinted notebook graph paper body */}
      <div className="relative overflow-hidden bg-[#f3effc] px-6 pb-14 pt-12 lg:px-10">
        {/* Background grid lines strictly behind all foreground content */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(120,104,178,0.13) 1px, transparent 1px), linear-gradient(to bottom, rgba(120,104,178,0.13) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        <div className="relative z-10 mx-auto max-w-6xl">
          {/* 3-part balanced spread: Closing note + socials | Larger opaque desk nook art | Compact radial wheel */}
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left: Closing note with GitHub & LinkedIn moved up (Back to top removed) */}
            <div className="space-y-3.5 lg:col-span-3">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-plum">
                Closing note
              </p>
              <h2 className="font-display text-3xl font-medium italic tracking-tight text-ink sm:text-4xl">
                {identity.name}
              </h2>
              <p className="max-w-xs text-base leading-relaxed text-muted-foreground">
                {footerLine}
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-1.5">
                {identity.githubUrl ? (
                  <a
                    href={identity.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={socialLink}
                    aria-label="GitHub (opens in a new tab)"
                  >
                    <Github className="size-4" /> GitHub
                  </a>
                ) : null}
                {identity.linkedinUrl ? (
                  <a
                    href={identity.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={socialLink}
                    aria-label="LinkedIn (opens in a new tab)"
                  >
                    <Linkedin className="size-4" /> LinkedIn
                  </a>
                ) : null}
              </div>
            </div>

            {/* Center: Larger Cozy Cat Desk Study Nook illustration layered cleanly on top of grid lines */}
            <div className="relative z-10 flex items-center justify-center lg:col-span-6">
              <img
                src="/assets/aistudio/Cozy_Cat_Desk_Study_Nook_53be52e8.png"
                alt="Cozy illustration of Adrita studying at her desk with a sleeping cat and warm lamp"
                width={1774}
                height={887}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="relative z-10 w-full max-w-[360px] select-none object-contain sm:max-w-[420px] lg:max-w-[460px]"
              />
            </div>

            {/* Right: Compact ~184px frosted glassmorphic radial navigation wheel */}
            <div className="flex justify-center lg:col-span-3 lg:justify-end">
              <RadialFooterNav />
            </div>
          </div>

          {/* Stronger dashed notebook divider and centered copyright without trailing period */}
          <div className="mt-10 flex items-center justify-center border-t-[1.5px] border-dashed border-plum/55 pt-6 text-center">
            <p className="text-sm text-muted-foreground">
              © 2026 {identity.name}. All rights reserved
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
