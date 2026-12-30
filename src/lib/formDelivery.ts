import { company } from "../data/content";

export type FormResult = { ok: true } | { ok: false; message: string };

const MIN_FILL_MS = 2500;

export function formFail(message: string): FormResult {
  return { ok: false, message };
}

export function formEndpoint(): string {
  return (
    (import.meta.env.VITE_QUOTE_ENDPOINT as string | undefined)?.trim() ||
    `https://formsubmit.co/ajax/${company.email}`
  );
}

export function spamGuard(honey: string, startedAt: number, failMessage: string): FormResult | null {
  if (honey.trim()) return formFail(failMessage);
  if (Date.now() - startedAt < MIN_FILL_MS) {
    return formFail(`Please wait a moment and try again, or call ${company.phone}.`);
  }
  return null;
}

/** POST to the same FormSubmit inbox used by the quote form. Success only after the provider accepts it. */
export async function deliverForm(
  fields: Record<string, string>,
  failMessage: string,
): Promise<FormResult> {
  try {
    const response = await fetch(formEndpoint(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        ...fields,
        _template: "table",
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

    if (!accepted) return formFail(failMessage);
    return { ok: true };
  } catch {
    return formFail(failMessage);
  }
}
