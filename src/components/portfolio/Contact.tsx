import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Github, Linkedin, LoaderCircle, Send } from "lucide-react";
import { useId, useRef, useState, type FormEvent } from "react";
import stampUrl from "@/assets/mitzu-sit.webp";
import { contact, footerLine, identity, navItems } from "@/content/portfolio";
import { fieldErrors, type ContactStatus, type FieldErrors } from "@/lib/contact";
import { sendContactMessage } from "@/lib/contact.functions";
import sleepUrl from "@/assets/mitzu-sleep.webp";
import { cn } from "@/lib/utils";
import { ArrowUp } from "lucide-react";
import { Reveal, Section, SectionHeading } from "./primitives";
import { usePending, useSound } from "./providers";

const NOTICES: Record<ContactStatus, { tone: "good" | "warn" | "bad"; text: string }> = {
  sent: { tone: "good", text: "Sent! Your message is on its way to Adrita's inbox." },
  stored_not_sent: {
    tone: "warn",
    text: "Your message was saved safely, but email delivery isn't switched on for this mailbox yet, so Adrita may not see it right away.",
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
      <g className="transition-transform duration-700 ease-out" style={{ transformOrigin: "196px 118px", transform: raised ? "rotate(-90deg)" : "none" }}>
        <rect x="192" y="114" width="46" height="8" rx="4" className="fill-background" />
        <rect x="222" y="98" width="20" height="18" rx="3" className="fill-sky" />
      </g>
      <circle cx="196" cy="118" r="6" className="fill-background" />
    </svg>
  );
}

export function Contact() {
  const showPending = usePending();
  const { pop } = useSound();
  const send = useServerFn(sendContactMessage);
  const formId = useId();
  const requestId = useRef<string | null>(null);
  const [values, setValues] = useState({ fromEmail: "", subject: "", message: "", website: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<ContactStatus | null>(null);

  const mutation = useMutation({
    mutationFn: (payload: Parameters<typeof send>[0]) => send(payload),
    onSuccess: (result) => {
      setStatus(result.status);
      // A saved message is done: clear the letter. A failed send keeps it for a retry.
      if (result.status === "sent" || result.status === "stored_not_sent") {
        setValues({ fromEmail: "", subject: "", message: "", website: "" });
        requestId.current = null;
      }
    },
    onError: () => setStatus("error"),
  });

  const update = (key: keyof typeof values) => (event: { target: { value: string } }) => {
    setValues((current) => ({ ...current, [key]: event.target.value }));
    // Edited text is a new message, so it gets a new id on the next send.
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

  const notice = status ? NOTICES[status] : null;
  const field = "w-full border-0 border-b border-input bg-transparent px-0 py-2.5 text-lg text-ink placeholder:text-muted-foreground/60 focus:border-primary focus:outline-hidden focus:ring-0 focus-visible:rounded-none";
  const social = "inline-flex items-center gap-2 rounded-full border border-primary/25 bg-background px-5 py-3 text-sm font-medium text-ink transition-colors hover:bg-lavender-soft";

  return (
    <Section id="contact" className="bg-lavender-soft">
      <div className="grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeading index="10" eyebrow="Contact" title={contact.heading} subtitle={contact.description} />
          <Reveal className="mt-10" delay={0.1}>
            <MailboxArt raised={mutation.isPending || status === "sent"} />
          </Reveal>
          <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
            {identity.githubUrl ? (
              <a href={identity.githubUrl} target="_blank" rel="noreferrer" className={social}><Github className="size-4" /> GitHub</a>
            ) : (
              <button type="button" className={social} onClick={() => showPending({ title: "GitHub link on its way", body: "Adrita's GitHub profile link hasn't been added yet." })}>
                <Github className="size-4" /> GitHub
              </button>
            )}
            {identity.linkedinUrl ? (
              <a href={identity.linkedinUrl} target="_blank" rel="noreferrer" className={social}><Linkedin className="size-4" /> LinkedIn</a>
            ) : (
              <button type="button" className={social} onClick={() => showPending({ title: "LinkedIn link on its way", body: "Adrita's LinkedIn profile link hasn't been added yet." })}>
                <Linkedin className="size-4" /> LinkedIn
              </button>
            )}
          </div>
        </div>

        <Reveal className="lg:col-span-7" delay={0.15}>
          <form
            onSubmit={onSubmit}
            noValidate
            aria-label="Send Adrita a message"
            className="relative rounded-[2rem] bg-card p-7 shadow-lift transition-transform duration-500 focus-within:-rotate-0 sm:p-10 lg:rotate-1"
          >
            <div className="absolute right-6 top-6 hidden rotate-6 rounded-md border-2 border-dashed border-plum/50 bg-sky-soft p-1.5 sm:block" aria-hidden>
              <img src={stampUrl} alt="" width={64} height={64} loading="lazy" className="size-14" />
            </div>
            <p className="eyebrow">A letter for Adrita</p>

            {/* Spam trap: hidden from people and assistive tech; bots tend to fill it. */}
            <div className="absolute -left-[9999px] top-auto size-px overflow-hidden" aria-hidden>
              <label htmlFor={`${formId}-website`}>Website</label>
              <input id={`${formId}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" value={values.website} onChange={update("website")} />
            </div>

            <div className="mt-8 space-y-7 sm:pr-24">
              <div>
                <label htmlFor={`${formId}-from`} className="font-mono text-xs uppercase tracking-[0.16em] text-plum">From</label>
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
                {errors.fromEmail ? <p id={`${formId}-from-error`} className="mt-1.5 text-sm text-destructive">{errors.fromEmail}</p> : null}
              </div>
              <div>
                <label htmlFor={`${formId}-subject`} className="font-mono text-xs uppercase tracking-[0.16em] text-plum">Subject</label>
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
                {errors.subject ? <p id={`${formId}-subject-error`} className="mt-1.5 text-sm text-destructive">{errors.subject}</p> : null}
              </div>
            </div>
            <div className="mt-7">
              <label htmlFor={`${formId}-message`} className="font-mono text-xs uppercase tracking-[0.16em] text-plum">Message</label>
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
              {errors.message ? <p id={`${formId}-message-error`} className="mt-1.5 text-sm text-destructive">{errors.message}</p> : null}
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
              <p className="text-sm text-muted-foreground">Your email is only used so Adrita can reply.</p>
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
  const showPending = usePending();
  const link = "text-sm text-muted-foreground transition-colors hover:text-ink";
  return (
    <footer className="relative overflow-hidden px-6 pb-32 pt-20 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-10">
          <div>
            <div className="relative w-28">
              <img src={sleepUrl} alt="Mitzu the cat curled up asleep" width={320} height={320} loading="lazy" className="breathe w-full" />
              <span aria-hidden className="absolute right-0 top-3 font-display italic text-plum motion-safe:animate-[zzz_2.4s_ease-out_infinite]">z</span>
              <span aria-hidden className="absolute -right-3 top-0 font-display text-sm italic text-plum motion-safe:animate-[zzz_2.4s_ease-out_1.2s_infinite]">z</span>
            </div>
            <p className="mt-4 max-w-md font-display text-2xl leading-snug text-ink sm:text-3xl">{footerLine}</p>
          </div>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="group inline-flex items-center gap-3 rounded-full border border-primary/25 px-6 py-3.5 text-sm font-medium text-ink transition-colors hover:bg-lavender-soft"
          >
            Back to top
            <ArrowUp className="size-4 transition-transform group-hover:-translate-y-1" />
          </button>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-6 border-t border-border pt-8">
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {navItems.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`} className={link}>{item.label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-5">
            {identity.githubUrl ? (
              <a href={identity.githubUrl} target="_blank" rel="noreferrer" className={link}>GitHub</a>
            ) : (
              <button type="button" className={link} onClick={() => showPending({ title: "GitHub link on its way", body: "Adrita's GitHub profile link hasn't been added yet." })}>GitHub</button>
            )}
            {identity.linkedinUrl ? (
              <a href={identity.linkedinUrl} target="_blank" rel="noreferrer" className={link}>LinkedIn</a>
            ) : (
              <button type="button" className={link} onClick={() => showPending({ title: "LinkedIn link on its way", body: "Adrita's LinkedIn profile link hasn't been added yet." })}>LinkedIn</button>
            )}
            <span className="text-sm text-muted-foreground">© {identity.name}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
