import { describe, expect, it, vi } from "vitest";
import {
  isDisposableDomain,
  verifyDomainCanReceiveMail,
  verifyEmailAddress,
  verifyMailboxWithApi,
  type DnsResolver,
} from "@/lib/contact-verify.server";

function dnsError(code: string): Error & { code: string } {
  const err = new Error(code) as Error & { code: string };
  err.code = code;
  return err;
}

function makeDns(overrides: Partial<DnsResolver> = {}): DnsResolver {
  return {
    resolveMx: async () => [{ exchange: "mx.example.com", priority: 10 }],
    resolve4: async () => ["93.184.216.34"],
    resolve6: async () => [],
    ...overrides,
  };
}

describe("disposable domain filtering", () => {
  it("rejects common disposable domains and subdomains", () => {
    expect(isDisposableDomain("mailinator.com")).toBe(true);
    expect(isDisposableDomain("box.mailinator.com")).toBe(true);
    expect(isDisposableDomain("yopmail.com")).toBe(true);
    expect(isDisposableDomain("10minutemail.com")).toBe(true);
  });

  it("allows legitimate domains", () => {
    expect(isDisposableDomain("gmail.com")).toBe(false);
    expect(isDisposableDomain("auw.edu.bd")).toBe(false);
    expect(isDisposableDomain("company.org")).toBe(false);
  });
});

describe("DNS MX and A/AAAA fallback checks", () => {
  it("accepts domains with valid MX records", async () => {
    const result = await verifyDomainCanReceiveMail("example.com", makeDns());
    expect(result).toBe(true);
  });

  it("rejects domains with Null MX (RFC 7505)", async () => {
    const dns = makeDns({
      resolveMx: async () => [{ exchange: ".", priority: 0 }],
    });
    expect(await verifyDomainCanReceiveMail("nullmx.example", dns)).toBe(false);
  });

  it("rejects non-existent domains (ENOTFOUND)", async () => {
    const dns = makeDns({
      resolveMx: async () => {
        throw dnsError("ENOTFOUND");
      },
    });
    expect(await verifyDomainCanReceiveMail("does-not-exist.invalid", dns)).toBe(false);
  });

  it("falls back to A/AAAA records when no MX record exists (ENODATA)", async () => {
    const dnsWithA = makeDns({
      resolveMx: async () => {
        throw dnsError("ENODATA");
      },
      resolve4: async () => ["203.0.113.10"],
      resolve6: async () => [],
    });
    expect(await verifyDomainCanReceiveMail("a-only.example", dnsWithA)).toBe(true);

    const dnsWithAAAA = makeDns({
      resolveMx: async () => [],
      resolve4: async () => {
        throw dnsError("ENODATA");
      },
      resolve6: async () => ["2001:db8::1"],
    });
    expect(await verifyDomainCanReceiveMail("aaaa-only.example", dnsWithAAAA)).toBe(true);

    const dnsWithNeither = makeDns({
      resolveMx: async () => {
        throw dnsError("ENODATA");
      },
      resolve4: async () => {
        throw dnsError("ENODATA");
      },
      resolve6: async () => {
        throw dnsError("ENODATA");
      },
    });
    expect(await verifyDomainCanReceiveMail("no-mail.example", dnsWithNeither)).toBe(false);
  });

  it("fails open when DNS lookup fails transiently or times out", async () => {
    const dnsServfail = makeDns({
      resolveMx: async () => {
        throw dnsError("SERVFAIL");
      },
    });
    expect(await verifyDomainCanReceiveMail("flaky.example", dnsServfail)).toBe(true);

    const dnsTimeout = makeDns({
      resolveMx: () => new Promise(() => {}),
    });
    expect(await verifyDomainCanReceiveMail("slow.example", dnsTimeout, 25)).toBe(true);
  });
});

describe("QuickEmailVerification mailbox API check", () => {
  it("skips the API check when EMAIL_VERIFY_API_KEY is missing", async () => {
    const fetchSpy = vi.fn<typeof fetch>();
    const ok = await verifyMailboxWithApi("user@example.com", {
      apiKey: "",
      fetchFn: fetchSpy,
    });
    expect(ok).toBe(true);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("rejects only addresses reported as invalid", async () => {
    const makeFetch = (body: object): typeof fetch =>
      vi.fn(async () => new Response(JSON.stringify(body), { status: 200 }));

    expect(
      await verifyMailboxWithApi("bad@example.com", {
        apiKey: "test-key",
        fetchFn: makeFetch({ result: "invalid", reason: "rejected_email", success: true }),
      }),
    ).toBe(false);

    expect(
      await verifyMailboxWithApi("good@example.com", {
        apiKey: "test-key",
        fetchFn: makeFetch({ result: "valid", reason: "accepted_email", success: true }),
      }),
    ).toBe(true);

    expect(
      await verifyMailboxWithApi("greylisted@example.com", {
        apiKey: "test-key",
        fetchFn: makeFetch({ result: "unknown", reason: "timeout", success: true }),
      }),
    ).toBe(true);
  });

  it("fails open on API error, exhausted quota, or network failure", async () => {
    const quotaFetch: typeof fetch = vi.fn(
      async () => new Response(JSON.stringify({ success: false, result: "invalid" }), { status: 200 }),
    );
    expect(
      await verifyMailboxWithApi("user@example.com", {
        apiKey: "test-key",
        fetchFn: quotaFetch,
      }),
    ).toBe(true);

    const error500Fetch: typeof fetch = vi.fn(async () => new Response("err", { status: 500 }));
    expect(
      await verifyMailboxWithApi("user@example.com", {
        apiKey: "test-key",
        fetchFn: error500Fetch,
      }),
    ).toBe(true);

    const throwingFetch: typeof fetch = vi.fn(async () => {
      throw new Error("Network unreachable");
    });
    expect(
      await verifyMailboxWithApi("user@example.com", {
        apiKey: "test-key",
        fetchFn: throwingFetch,
      }),
    ).toBe(true);
  });
});

describe("verifyEmailAddress orchestration", () => {
  it("short-circuits disposable addresses before DNS or API calls", async () => {
    const resolveMx = vi.fn();
    const fetchSpy = vi.fn<typeof fetch>();
    const result = await verifyEmailAddress("throwaway@mailinator.com", {
      dns: makeDns({ resolveMx }),
      fetchFn: fetchSpy,
      apiKey: "test-key",
    });
    expect(result).toEqual({ deliverable: false, reason: "disposable" });
    expect(resolveMx).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("returns dns failure when domain cannot receive mail", async () => {
    const result = await verifyEmailAddress("nope@nullmx.example", {
      dns: makeDns({ resolveMx: async () => [{ exchange: ".", priority: 0 }] }),
      apiKey: "test-key",
    });
    expect(result).toEqual({ deliverable: false, reason: "dns" });
  });

  it("returns undeliverable when API explicitly flags mailbox invalid", async () => {
    const fetchSpy: typeof fetch = vi.fn(
      async () =>
        new Response(JSON.stringify({ result: "invalid", success: true }), { status: 200 }),
    );
    const result = await verifyEmailAddress("ghost@example.com", {
      dns: makeDns(),
      apiKey: "test-key",
      fetchFn: fetchSpy,
    });
    expect(result).toEqual({ deliverable: false, reason: "undeliverable" });
  });

  it("accepts deliverable addresses when DNS and API pass", async () => {
    const fetchSpy: typeof fetch = vi.fn(
      async () =>
        new Response(JSON.stringify({ result: "valid", success: true }), { status: 200 }),
    );
    const result = await verifyEmailAddress("real@example.com", {
      dns: makeDns(),
      apiKey: "test-key",
      fetchFn: fetchSpy,
    });
    expect(result).toEqual({ deliverable: true });
  });
});
