import { company } from "../data/content";

export type QuotePayload = {
  name: string;
  town: string;
  phone: string;
  email: string;
  details: string;
  honey: string;
  startedAt: number;
};

export type QuoteResult = { ok: true } | { ok: false; message: string };

const MIN_FILL_MS = 2500;

function fail(message: string): QuoteResult {
  return { ok: false, message };
}

/** Deliver a quote request. Success is returned only after the provider accepts it. */
export async function sendQuoteRequest(payload: QuotePayload): Promise<QuoteResult> {
  if (payload.honey.trim()) {
    return fail(`The quote request could not be sent. Call ${company.phone}.`);
  }
  if (Date.now() - payload.startedAt < MIN_FILL_MS) {
    return fail(`Please wait a moment and try again, or call ${company.phone}.`);
  }

  const endpoint =
    (import.meta.env.VITE_QUOTE_ENDPOINT as string | undefined)?.trim() ||
    `https://formsubmit.co/ajax/${company.email}`;

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        name: payload.name,
        town: payload.town,
        phone: payload.phone,
        email: payload.email,
        details: payload.details,
        _subject: `Quote request from ${payload.name} (${payload.town})`,
        _template: "table",
        _honey: payload.honey,
        _captcha: "false",
      }),
    });

    const data = (await response.json().catch(() => null)) as
      | { success?: boolean | string; message?: string }
      | null;

    const accepted =
      response.ok &&
      data != null &&
      (data.success === true || data.success === "true");

    if (!accepted) {
      return fail(
        `The quote request could not be sent. Call ${company.phone} or email ${company.email}.`,
      );
    }

    return { ok: true };
  } catch {
    return fail(
      `The quote request could not be sent. Call ${company.phone} or email ${company.email}.`,
    );
  }
}
