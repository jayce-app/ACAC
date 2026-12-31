#!/usr/bin/env node
/**
 * After vite build, copy dist/index.html into dist/<route>/index.html for every
 * client route in src/App.tsx, plus dist/404.html as a static-host fallback.
 *
 * Render's static service can serve those files for direct loads such as
 * /education without a dashboard rewrite rule.
 */

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const appPath = join(root, "src/App.tsx");
const distDir = join(root, "dist");
const indexPath = join(distDir, "index.html");

function readOpeningTag(source, start) {
  let i = start;
  let quote = null;
  let brace = 0;
  while (i < source.length) {
    const ch = source[i];
    if (quote) {
      if (ch === quote && source[i - 1] !== "\\") quote = null;
    } else if (ch === '"' || ch === "'" || ch === "`") {
      quote = ch;
    } else if (ch === "{") {
      brace += 1;
    } else if (ch === "}") {
      brace = Math.max(0, brace - 1);
    } else if (ch === ">" && brace === 0) {
      return { tag: source.slice(start, i + 1), end: i + 1 };
    }
    i += 1;
  }
  throw new Error("Unclosed <Route> tag in src/App.tsx");
}

function attrPath(tag) {
  const match = tag.match(/\bpath\s*=\s*(?:\{\s*)?["']([^"']+)["']/);
  return match ? match[1] : null;
}

function joinRoute(parent, path) {
  if (!path || path === "*") return null;
  if (path.startsWith("/")) return path.replace(/\/+$/, "") || "/";
  const base = parent === "/" ? "" : parent;
  return `${base}/${path}`.replace(/\/+$/, "") || "/";
}

function extractClientRoutes(source) {
  const routes = new Set();
  const stack = ["/"];
  const token = /<\/Route\s*>|<Route\b/g;
  let match;
  while ((match = token.exec(source))) {
    if (match[0].startsWith("</")) {
      if (stack.length > 1) stack.pop();
      continue;
    }
    const { tag, end } = readOpeningTag(source, match.index);
    token.lastIndex = end;
    const rawPath = attrPath(tag);
    const selfClosing = /\/>$/.test(tag.trim());
    const parent = stack[stack.length - 1] ?? "/";
    const full = rawPath ? joinRoute(parent, rawPath) : parent;
    if (full && full !== "/") routes.add(full);
    if (!selfClosing) stack.push(full ?? parent);
  }
  return [...routes].sort();
}

function writeRouteCopy(route) {
  const target = join(distDir, route.replace(/^\//, ""), "index.html");
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(indexPath, target);
  return target;
}

const html = readFileSync(indexPath, "utf8");
if (html.includes('src="./') || html.includes('href="./') || html.includes("/ACAC/assets/")) {
  throw new Error(
    "Built index.html does not use absolute /assets/ paths. Set Vite base to '/' so nested route copies can load JS and CSS.",
  );
}
if (!html.includes("/assets/")) {
  throw new Error("Built index.html is missing /assets/ references.");
}

const routes = extractClientRoutes(readFileSync(appPath, "utf8"));
if (routes.length === 0) {
  throw new Error("No client routes found in src/App.tsx");
}

for (const route of routes) {
  writeRouteCopy(route);
}

copyFileSync(indexPath, join(distDir, "404.html"));

console.log(
  `SPA fallbacks written for ${routes.length} routes: ${routes.join(", ")} plus /404.html`,
);
