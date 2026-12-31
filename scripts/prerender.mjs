import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const dist = path.resolve("dist");
const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");
const { render } = await import(pathToFileURL(path.resolve("dist-ssr/entry-server.js")).href);

const siteUrl = "https://txropersconstruction.com";

const pages = [
  {
    path: "/",
    title: "TX Ropers Construction | Metal Buildings & Site Work in Bellville, TX",
    description:
      "Custom metal buildings, barndominiums, structural steel, dirt work, and turnkey construction across Southeast Texas. Based in Bellville — Turning Visions Into Reality.",
    index: true,
  },
  {
    path: "/services",
    title: "Services | Metal Buildings, Steel & Dirt Work | TX Ropers Construction",
    description:
      "General construction, metal buildings, barndominiums, structural steel, and dirt and site work for residential and commercial projects near Bellville, Texas.",
    index: true,
  },
  {
    path: "/projects",
    title: "Projects | TX Ropers Construction Job Gallery",
    description:
      "See metal buildings, covered arenas, shops, stalls, and site work from TX Ropers Construction across Southeast Texas.",
    index: true,
  },
  {
    path: "/testimonials",
    title: "Testimonials | TX Ropers Construction",
    description:
      "Customer testimonials for TX Ropers Construction in Bellville, Texas. Approved comments will be posted here.",
    index: true,
  },
  {
    path: "/about",
    title: "About | TX Ropers Construction — Bellville, Texas",
    description:
      "Meet owner Jayce Johnson and the TX Ropers Construction crew — custom, turnkey builds with certified welders serving Southeast Texas.",
    index: true,
  },
  {
    path: "/contact",
    title: "Contact & Quote Request | TX Ropers Construction",
    description:
      "Request a quote from TX Ropers Construction. Call 979-353-1292 or email sales@txropersconstruction.com — Bellville, Texas office.",
    index: true,
  },
  {
    path: "/copyright",
    title: "Copyright | TX Ropers Construction",
    description:
      "Copyright and ownership notice for TX Ropers Construction, LLC website content and media.",
    index: true,
  },
  {
    path: "/privacy",
    title: "Privacy | TX Ropers Construction",
    description:
      "How TX Ropers Construction handles quote requests and customer review forms submitted through this website.",
    index: true,
  },
  {
    path: "/review",
    title: "How did we do? | TX Ropers Construction",
    description: "Private customer review form for TX Ropers Construction.",
    index: false,
  },
  {
    path: "/southeast-texas-construction",
    title: "Southeast Texas Construction | Metal Buildings Near Bellville",
    description:
      "Metal building contractor, dirt work, structural steel, and turnkey construction serving Bellville, Brenham, Sealy, and Southeast Texas.",
    index: true,
  },
  {
    path: "/office/photos",
    title: "TX Ropers Construction",
    description: "Private page for TX Ropers Construction.",
    index: false,
  },
  {
    path: "/employee",
    title: "TX Ropers Construction",
    description: "Private page for TX Ropers Construction.",
    index: false,
  },
];

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function applyHead(html, page) {
  const canonical = `${siteUrl}${page.path === "/" ? "/" : page.path}`;
  const robots = page.index
    ? "index, follow, max-image-preview:large"
    : "noindex, nofollow";
  let next = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(page.title)}</title>`);
  next = next.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    `<meta name="description" content="${escapeHtml(page.description)}" />`,
  );
  next = next.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/>/,
    `<meta name="robots" content="${robots}" />`,
  );
  next = next.replace(
    /<link rel="canonical" href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${canonical}" />`,
  );
  next = next.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${escapeHtml(page.title)}" />`,
  );
  next = next.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${escapeHtml(page.description)}" />`,
  );
  next = next.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${canonical}" />`,
  );
  next = next.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:title" content="${escapeHtml(page.title)}" />`,
  );
  next = next.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:description" content="${escapeHtml(page.description)}" />`,
  );
  return next;
}

function writePage(routePath, html) {
  if (routePath === "/") {
    fs.writeFileSync(path.join(dist, "index.html"), html);
    return;
  }
  const clean = routePath.replace(/^\//, "");
  const dir = path.join(dist, clean);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), html);
  fs.writeFileSync(path.join(dist, `${clean}.html`), html);
}

for (const page of pages) {
  const appHtml = render(page.path);
  const html = applyHead(template, page).replace(
    '<div id="root"></div>',
    `<div id="root">${appHtml}</div>`,
  );
  writePage(page.path, html);
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .filter((page) => page.index)
  .map(
    (page) => `  <url>
    <loc>${siteUrl}${page.path === "/" ? "/" : page.path}</loc>
  </url>`,
  )
  .join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(dist, "sitemap.xml"), sitemap);
fs.writeFileSync(path.resolve("public/sitemap.xml"), sitemap);

console.log(`Prerendered ${pages.length} routes.`);
