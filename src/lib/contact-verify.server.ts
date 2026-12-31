// Server-only email verification: disposable domain filtering, DNS MX/A/AAAA
// lookup via node:dns/promises, and optional QuickEmailVerification API check.
// All network/DNS errors and timeouts fail open so genuine visitors are never blocked.

export type MxRecord = { exchange: string; priority: number };

export type DnsResolver = {
  resolveMx: (domain: string) => Promise<MxRecord[]>;
  resolve4: (domain: string) => Promise<string[]>;
  resolve6: (domain: string) => Promise<string[]>;
};

export type EmailVerificationResult =
  | { deliverable: true }
  | { deliverable: false; reason: "disposable" | "dns" | "undeliverable" };

export type VerifyEmailOptions = {
  dns?: DnsResolver;
  fetchFn?: typeof fetch;
  apiKey?: string | undefined;
  dnsTimeoutMs?: number;
  apiTimeoutMs?: number;
};

export const DISPOSABLE_EMAIL_DOMAINS = new Set<string>([
  "10minemail.com",
  "10minutemail.com",
  "10minutemail.net",
  "20minutemail.com",
  "burnermail.io",
  "dispostable.com",
  "dropmail.me",
  "emailondeck.com",
  "fakeinbox.com",
  "fakemailgenerator.com",
  "getairmail.com",
  "getnada.com",
  "grr.la",
  "guerrillamail.biz",
  "guerrillamail.com",
  "guerrillamail.de",
  "guerrillamail.info",
  "guerrillamail.net",
  "guerrillamail.org",
  "guerrillamailblock.com",
  "inboxbear.com",
  "jetable.org",
  "mailcatch.com",
  "maildrop.cc",
  "mailinator.com",
  "mailinator.net",
  "mailinator.org",
  "mailnesia.com",
  "mintemail.com",
  "mohmal.com",
  "mytemp.email",
  "nada.email",
  "sharklasers.com",
  "spam4.me",
  "spambog.com",
  "spamgourmet.com",
  "temp-mail.io",
  "temp-mail.org",
  "tempail.com",
  "tempmail.com",
  "tempmail.net",
  "tempmail.plus",
  "tempmailo.com",
  "throwawaymail.com",
  "tmpmail.net",
  "tmpmail.org",
  "trashmail.com",
  "trashmail.de",
  "trashmail.net",
  "yopmail.com",
  "yopmail.fr",
  "yopmail.net",
]);

const DEFAULT_DNS_TIMEOUT_MS = 3500;
const DEFAULT_API_TIMEOUT_MS = 4000;
const QUICK_EMAIL_VERIFY_ENDPOINT = "https://api.quickemailverification.com/v1/verify";

export function extractDomain(email: string): string | null {
  const trimmed = email.trim().toLowerCase();
  const atIndex = trimmed.lastIndexOf("@");
  if (atIndex <= 0 || atIndex === trimmed.length - 1) return null;
  const domain = trimmed.slice(atIndex + 1).replace(/\.+$/, "");
  return domain.length > 0 ? domain : null;
}

export function isDisposableDomain(domain: string): boolean {
  const normalized = domain.trim().toLowerCase().replace(/\.+$/, "");
  if (!normalized) return false;
  if (DISPOSABLE_EMAIL_DOMAINS.has(normalized)) return true;

  // Also match subdomains of known disposable providers (e.g. box.mailinator.com).
  const labels = normalized.split(".");
  for (let i = 1; i < labels.length - 1; i += 1) {
    const parent = labels.slice(i).join(".");
    if (DISPOSABLE_EMAIL_DOMAINS.has(parent)) return true;
  }
  return false;
}

function getDnsErrorCode(error: unknown): string | undefined {
  if (error != null && typeof error === "object" && "code" in error) {
    const code = (error as { code?: unknown }).code;
    return typeof code === "string" ? code : undefined;
  }
  return undefined;
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timerId: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timerId = setTimeout(() => {
          const err = new Error("DNS lookup timed out") as Error & { code?: string };
          err.code = "ETIMEOUT";
          reject(err);
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timerId !== undefined) clearTimeout(timerId);
  }
}

async function getDefaultDnsResolver(): Promise<DnsResolver> {
  const dns = await import("node:dns/promises");
  return {
    resolveMx: (domain) => dns.resolveMx(domain),
    resolve4: (domain) => dns.resolve4(domain),
    resolve6: (domain) => dns.resolve6(domain),
  };
}

function isNullMx(records: MxRecord[]): boolean {
  if (records.length === 0) return false;
  return records.every((record) => {
    const exchange = record.exchange.trim();
    return exchange === "" || exchange === ".";
  });
}

async function hasAddressRecord(
  domain: string,
  resolver: DnsResolver,
  timeoutMs: number,
): Promise<boolean> {
  let foundAddress = false;
  let sawTransientError = false;

  const [v4Result, v6Result] = await Promise.allSettled([
    withTimeout(resolver.resolve4(domain), timeoutMs),
    withTimeout(resolver.resolve6(domain), timeoutMs),
  ]);

  for (const result of [v4Result, v6Result]) {
    if (result.status === "fulfilled") {
      if (result.value.length > 0) foundAddress = true;
    } else {
      const code = getDnsErrorCode(result.reason);
      if (code !== "ENODATA" && code !== "ENOTFOUND" && code !== "ENOENT") {
        sawTransientError = true;
      }
    }
  }

  // Fail open if lookups timed out or hit a transient DNS error.
  if (foundAddress) return true;
  if (sawTransientError) return true;
  return false;
}

export async function verifyDomainCanReceiveMail(
  domain: string,
  resolver?: DnsResolver,
  timeoutMs = DEFAULT_DNS_TIMEOUT_MS,
): Promise<boolean> {
  let dnsResolver: DnsResolver;
  try {
    dnsResolver = resolver ?? (await getDefaultDnsResolver());
  } catch {
    return true;
  }

  try {
    const mxRecords = await withTimeout(dnsResolver.resolveMx(domain), timeoutMs);
    if (mxRecords.length > 0) {
      if (isNullMx(mxRecords)) return false;
      return true;
    }
    // No MX records returned: fall back to A/AAAA per RFC 5321.
    return await hasAddressRecord(domain, dnsResolver, timeoutMs);
  } catch (error) {
    const code = getDnsErrorCode(error);
    if (code === "ENOTFOUND") {
      return false;
    }
    if (code === "ENODATA") {
      return await hasAddressRecord(domain, dnsResolver, timeoutMs);
    }
    // Timeout, SERVFAIL, EAI_AGAIN, etc. -> fail open.
    return true;
  }
}

type QuickEmailVerifyResponse = {
  result?: unknown;
  success?: unknown;
};

export async function verifyMailboxWithApi(
  email: string,
  options: {
    apiKey?: string | undefined;
    fetchFn?: typeof fetch;
    timeoutMs?: number;
  } = {},
): Promise<boolean> {
  const apiKey = (
    options.apiKey !== undefined ? options.apiKey : process.env["EMAIL_VERIFY_API_KEY"]
  )?.trim();
  if (!apiKey) return true;

  const fetchImpl = options.fetchFn ?? fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_API_TIMEOUT_MS;
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const url = `${QUICK_EMAIL_VERIFY_ENDPOINT}?email=${encodeURIComponent(email)}&apikey=${encodeURIComponent(apiKey)}`;
    const response = await fetchImpl(url, {
      method: "GET",
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return true;

    const data = (await response.json()) as QuickEmailVerifyResponse;
    // If the API itself reports a failure (e.g. daily quota exhausted), fail open.
    if (data.success === false) return true;
    if (typeof data.result === "string" && data.result.toLowerCase() === "invalid") {
      return false;
    }
    return true;
  } catch {
    // Network failure, invalid JSON, or abort timeout -> fail open.
    return true;
  } finally {
    clearTimeout(timerId);
  }
}

export async function verifyEmailAddress(
  email: string,
  options: VerifyEmailOptions = {},
): Promise<EmailVerificationResult> {
  const domain = extractDomain(email);
  if (!domain) return { deliverable: false, reason: "dns" };

  if (isDisposableDomain(domain)) {
    return { deliverable: false, reason: "disposable" };
  }

  const domainAcceptsMail = await verifyDomainCanReceiveMail(
    domain,
    options.dns,
    options.dnsTimeoutMs ?? DEFAULT_DNS_TIMEOUT_MS,
  );
  if (!domainAcceptsMail) {
    return { deliverable: false, reason: "dns" };
  }

  const mailboxOptions: {
    apiKey?: string | undefined;
    fetchFn?: typeof fetch;
    timeoutMs?: number;
  } = {
    apiKey: options.apiKey,
    timeoutMs: options.apiTimeoutMs ?? DEFAULT_API_TIMEOUT_MS,
  };
  if (options.fetchFn) mailboxOptions.fetchFn = options.fetchFn;

  const mailboxDeliverable = await verifyMailboxWithApi(email, mailboxOptions);
  if (!mailboxDeliverable) {
    return { deliverable: false, reason: "undeliverable" };
  }

  return { deliverable: true };
}
