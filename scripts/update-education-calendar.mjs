#!/usr/bin/env node
/**
 * Fetches construction-trade education opportunities from public source calendars
 * and regenerates src/data/educationGenerated.json for the ACAC education page.
 *
 * Sources:
 * - Texas DWC / TDI public outreach calendar (OSHA construction, CPR, etc.)
 * - TACCA continuing education upcoming events
 *
 * Usage:
 *   npm run update:education
 *   npm run update:education -- --soft   # never fail the process (used by prebuild)
 *
 * On fetch/parse failure or timeout, previous events for that source are kept.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const outPath = join(root, "src/data/educationGenerated.json");
const manualPath = join(root, "src/data/educationManual.json");

const SOFT =
  process.argv.includes("--soft") ||
  process.env.EDUCATION_UPDATE_SOFT === "1" ||
  process.env.RENDER === "true";

const FETCH_TIMEOUT_MS = Number(process.env.EDUCATION_FETCH_TIMEOUT_MS) || 12_000;

const UA =
  "Mozilla/5.0 (compatible; ACAC-EducationCalendar/1.0; +https://austin-county-association-of-contractors.onrender.com/)";

const MONTHS = {
  january: 1,
  february: 2,
  march: 3,
  april: 4,
  may: 5,
  june: 6,
  july: 7,
  august: 8,
  september: 9,
  october: 10,
  november: 11,
  december: 12,
};

const TACCA_CITIES = [
  "College Station",
  "Corpus Christi",
  "Fort Worth",
  "Midland/Odessa",
  "Midland / Odessa",
  "San Antonio",
  "Wichita Falls",
  "Abilene",
  "Amarillo",
  "Austin",
  "Beaumont",
  "Bryan",
  "Dallas",
  "El Paso",
  "Grapevine",
  "Houston",
  "Hutto",
  "Laredo",
  "Lubbock",
  "McAllen",
  "Midland",
  "Odessa",
  "Tyler",
  "Waco",
];

function decodeEntities(text) {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&rsquo;/gi, "'")
    .replace(/&lsquo;/gi, "'")
    .replace(/&rdquo;/gi, '"')
    .replace(/&ldquo;/gi, '"')
    .replace(/&ndash;/gi, "–")
    .replace(/&mdash;/gi, "—")
    .replace(/&raquo;/gi, "»")
    .replace(/&#\d+;/g, (m) => {
      const n = Number(m.slice(2, -1));
      return Number.isFinite(n) ? String.fromCharCode(n) : m;
    })
    .replace(/\s+/g, " ")
    .trim();
}

function stripTags(html) {
  return decodeEntities(html.replace(/<[^>]+>/g, " "));
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

function toIso(year, month, day) {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

function parseMonthDayYear(raw) {
  const m = raw.match(
    /(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),\s*(\d{4})/i,
  );
  if (!m) return null;
  return toIso(Number(m[3]), MONTHS[m[1].toLowerCase()], Number(m[2]));
}

function parseSlashDate(raw) {
  const m = raw.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (!m) return null;
  return toIso(Number(m[3]), Number(m[1]), Number(m[2]));
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}

async function fetchText(url) {
  const res = await fetch(url, {
    headers: { "User-Agent": UA, Accept: "text/html,application/xhtml+xml" },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Fetch failed ${res.status} for ${url}`);
  return res.text();
}

function isConstructionRelevant(title) {
  const t = title.toLowerCase();
  if (/general industry/.test(t) && !/construction/.test(t)) return false;
  if (/designated doctor|public hearing|agency closed|stakeholder|health care/.test(t)) {
    return false;
  }
  return (
    /osha.*construction|construction.*osha|osha\s*10|osha\s*30/.test(t) ||
    /cpr|first aid|aed/.test(t) ||
    /construction/.test(t)
  );
}

function tradeFocusFor(title) {
  const t = title.toLowerCase();
  if (/osha\s*30/.test(t)) return "Jobsite safety — supervisors & leads";
  if (/osha\s*10|osha.*construction/.test(t)) return "Jobsite safety — all trades";
  if (/cpr|first aid|aed/.test(t)) return "Jobsite safety — first aid";
  return "Construction trades";
}

function costFor(title) {
  if (/osha\s*30/.test(title.toLowerCase())) return "$30 (typical DWC fee; confirm on registration)";
  if (/osha\s*10/.test(title.toLowerCase())) {
    return "Free / low-cost (registration required; confirm on listing)";
  }
  return "See registration";
}

function resolveUrl(href, base) {
  try {
    return new URL(href, base).href;
  } catch {
    return href;
  }
}

function isOnlineTitle(title) {
  return /zoom|online|virtual|webinar/i.test(title);
}

function fetchDwcEvents(html, pageUrl) {
  const events = [];
  const liRe =
    /<li>\s*<a href="([^"]+)"[^>]*title="([^"]+)"[^>]*>[\s\S]*?<\/a>([\s\S]*?)<\/li>/gi;
  let match;
  while ((match = liRe.exec(html))) {
    const href = match[1];
    const title = decodeEntities(match[2]).replace(/\s+/g, " ").trim();
    const rest = match[3];
    if (!isConstructionRelevant(title)) continue;

    const online = isOnlineTitle(title);
    const locationMatch = rest.match(/-\s*([A-Za-z .'-]+)\s*<br/i);
    const location = online
      ? "Online (Texas)"
      : locationMatch
        ? `${locationMatch[1].trim()}, TX`
        : "Texas (see listing)";

    const dates = [...rest.matchAll(/<strong>([^<]+)<\/strong>/gi)]
      .map((m) => parseMonthDayYear(m[1]))
      .filter(Boolean);

    if (!dates.length) continue;
    const startDate = dates[0];
    const endDate = dates[1] && dates[1] !== dates[0] ? dates[1] : undefined;
    const url = resolveUrl(href, pageUrl);
    const id = `dwc-${slugify(title)}-${slugify(location)}-${startDate}`;

    events.push({
      id,
      title,
      organizer: "Texas Division of Workers’ Compensation (TDI/DWC)",
      tradeFocus: tradeFocusFor(title),
      startDate,
      ...(endDate ? { endDate } : {}),
      location,
      format: online ? "Online" : "In person",
      cost: costFor(title),
      summary: `${title} offered through Texas DWC’s public safety training calendar. Confirm seats, language, and fees on the official listing before registering.`,
      url,
      source: "tdi-dwc",
    });
  }
  return events;
}

function locationFromTaccaTitle(title) {
  if (/online/i.test(title)) return "Online (Texas)";
  for (const city of TACCA_CITIES) {
    const pattern = city.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\\ /g, "\\s+").replace(/\//g, "\\s*/\\s*");
    if (new RegExp(`\\b${pattern}\\b`, "i").test(title)) {
      const label = city.replace(/\s*\/\s*/, "/");
      return `${label}, TX`;
    }
  }
  return "Texas";
}

function fetchTaccaEvents(html) {
  const events = [];
  const blockRe =
    /<div class='UpcomingEvents[^']*'>\s*<p id="([^"]+)">([\s\S]*?)<\/p>/gi;
  let match;
  while ((match = blockRe.exec(html))) {
    const blockId = match[1];
    const inner = match[2];
    const linkMatch = inner.match(/<a href='([^']+)'>([\s\S]*?)<\/a>/i);
    if (!linkMatch) continue;
    const href = linkMatch[1];
    const title = stripTags(linkMatch[2]);
    if (!title) continue;

    // Skip prep-book bundles that duplicate class-only listings when both exist —
    // keep CE and license prep that are useful to contractors.
    const isCe = /continuing education|tdlr/i.test(title);
    const isPrep = /license preparat|license prep|exam prep/i.test(title);
    if (!isCe && !isPrep) continue;
    if (/bundle/i.test(title) && /books/i.test(title)) continue;

    const dateChunk = stripTags(inner.split("<a")[0]);
    const slashDates = [...dateChunk.matchAll(/(\d{1,2}\/\d{1,2}\/\d{4})/g)]
      .map((m) => parseSlashDate(m[1]))
      .filter(Boolean);
    if (!slashDates.length) continue;

    const startDate = slashDates[0];
    const endDate =
      slashDates[1] && slashDates[1] !== slashDates[0] ? slashDates[1] : undefined;

    const location = locationFromTaccaTitle(title);
    const url = resolveUrl(href, "https://www.tacca.org/");
    const id = `tacca-${blockId.toLowerCase()}-${startDate}`;

    events.push({
      id,
      title,
      organizer: "Texas Air Conditioning Contractors Association",
      tradeFocus: isPrep ? "HVAC / ACR license prep" : "HVAC / ACR",
      startDate,
      ...(endDate ? { endDate } : {}),
      location,
      format: /online/i.test(title) ? "Online" : "In person",
      cost: "See TACCA registration",
      summary: isPrep
        ? "TACCA ACR license preparatory class. Confirm class-only vs bundle options and current fees on TACCA’s event page."
        : "TDLR-approved HVAC/ACR continuing education through TACCA. Confirm laws-and-rules credit and seating on the registration page.",
      url,
      source: "tacca",
    });
  }
  return events;
}

function dedupe(events) {
  const seen = new Set();
  const out = [];
  for (const event of events) {
    const key = `${event.title.toLowerCase()}|${event.startDate}|${event.location.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(event);
  }
  return out;
}

function loadJson(path, fallback) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return fallback;
  }
}

function loadManual() {
  const raw = loadJson(manualPath, []);
  return Array.isArray(raw) ? raw.map((event) => ({ ...event, source: "manual" })) : [];
}

function previousEventsFor(previous, sourceId) {
  const events = Array.isArray(previous?.events) ? previous.events : [];
  return events.filter((event) => event.source === sourceId);
}

async function loadSource(id, url, parse) {
  try {
    const html = await fetchText(url);
    const events = parse(html);
    if (!events.length) {
      throw new Error(`Parsed 0 events from ${url}`);
    }
    return { id, ok: true, events, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { id, ok: false, events: [], error: `${id}: ${message}` };
  }
}

async function main() {
  const previous = loadJson(outPath, { events: [], sources: [], lastUpdated: "" });
  const errors = [];

  const [dwcResult, taccaResult] = await Promise.all([
    loadSource("tdi-dwc", "https://www.tdi.texas.gov/wc/events/index.html", (html) =>
      fetchDwcEvents(html, "https://www.tdi.texas.gov/wc/events/index.html"),
    ),
    loadSource("tacca", "https://www.tacca.org/page/CE", fetchTaccaEvents),
  ]);

  const sources = [];
  const collected = [];

  for (const result of [dwcResult, taccaResult]) {
    if (result.ok) {
      collected.push(...result.events);
      sources.push({ id: result.id, ok: true, count: result.events.length });
    } else {
      const fallback = previousEventsFor(previous, result.id);
      collected.push(...fallback);
      sources.push({
        id: result.id,
        ok: false,
        count: fallback.length,
        fallback: true,
      });
      if (result.error) errors.push(result.error);
    }
  }

  const manual = loadManual();
  const generated = dedupe(collected).sort((a, b) => a.startDate.localeCompare(b.startDate));

  if (generated.length === 0 && Array.isArray(previous.events) && previous.events.length) {
    console.warn("Education calendar update produced no events; keeping committed JSON.");
    for (const e of errors) console.warn(` - ${e}`);
    if (!SOFT) process.exitCode = 1;
    return;
  }

  const anyFresh = dwcResult.ok || taccaResult.ok;
  const payload = {
    lastUpdated: anyFresh ? new Date().toISOString() : previous.lastUpdated || new Date().toISOString(),
    sources,
    events: generated,
    manualCount: manual.length,
  };

  writeFileSync(outPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  console.log(
    `Wrote ${generated.length} generated events (+ ${manual.length} manual) to ${outPath}`,
  );
  for (const s of sources) {
    const status = s.ok ? "ok" : s.fallback ? "FALLBACK" : "FAIL";
    console.log(`  ${s.id}: ${status} (${s.count})`);
  }
  if (errors.length) {
    for (const e of errors) console.warn(`  warn: ${e}`);
  }
}

try {
  await main();
} catch (err) {
  console.error("Education calendar update failed:", err instanceof Error ? err.message : err);
  if (!SOFT) process.exitCode = 1;
}
