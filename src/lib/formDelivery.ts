import { company } from "../data/content";

export type FormResult = { ok: true } | { ok: false; message: string };

const MIN_FILL_MS = 2500;

export function formFail(message: string): FormResult {
  return { ok: false, message };
}

function pageUrl(): string {
  return typeof window === "undefined" ? "https://txropersconstruction.com" : window.location.href;
}

function accepted(data: { success?: boolean | string; ok?: boolean } | null): boolean {
  if (!data) return false;
  return data.success === true || data.success === "true" || data.ok === true;
}

async function postJson(url: string, fields: Record<string, string>): Promise<boolean> {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(fields),
  });
  const data = (await response.json().catch(() => null)) as
    | { success?: boolean | string; ok?: boolean; message?: string }
    | null;
  return response.ok && accepted(data);
}

/** Deliver a form. formsubmit.co is the original host and currently does not resolve. */
export async function deliverForm(
  fields: Record<string, string>,
  failMessage: string,
): Promise<FormResult> {
  const custom = (import.meta.env.VITE_QUOTE_ENDPOINT as string | undefined)?.trim();
  const honey = fields._honey ?? "";
  const payload = {
    ...fields,
    _honey: honey,
    _gotcha: honey,
    _template: "table",
    _captcha: "false",
    _url: pageUrl(),
  };

  const endpoints = custom
    ? [custom]
    : [
        `https://flowform.to/${company.email}`,
        `https://gforms.org/ajax/${company.email}`,
      ];

  for (const endpoint of endpoints) {
    try {
      if (await postJson(endpoint, payload)) return { ok: true };
    } catch {
      // Try the next delivery host.
    }
  }

  return formFail(failMessage);
}

export function spamGuard(honey: string, startedAt: number, failMessage: string): FormResult | null {
  if (honey.trim()) return formFail(failMessage);
  if (Date.now() - startedAt < MIN_FILL_MS) {
    return formFail(`Please wait a moment and try again, or call ${company.phone}.`);
  }
  return null;
}
