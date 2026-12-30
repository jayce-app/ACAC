import { company } from "../data/content";
import { deliverForm, spamGuard, type FormResult } from "./formDelivery";

export type QuotePayload = {
  name: string;
  town: string;
  phone: string;
  email: string;
  details: string;
  honey: string;
  startedAt: number;
};

export type QuoteResult = FormResult;

/** Deliver a quote request. Success is returned only after the provider accepts it. */
export async function sendQuoteRequest(payload: QuotePayload): Promise<QuoteResult> {
  const blocked = spamGuard(
    payload.honey,
    payload.startedAt,
    `The quote request could not be sent. Call ${company.phone}.`,
  );
  if (blocked) return blocked;

  return deliverForm(
    {
      name: payload.name,
      town: payload.town,
      phone: payload.phone,
      email: payload.email,
      details: payload.details,
      _subject: `Quote request from ${payload.name} (${payload.town})`,
      _honey: payload.honey,
    },
    `The quote request could not be sent. Call ${company.phone} or email ${company.email}.`,
  );
}
