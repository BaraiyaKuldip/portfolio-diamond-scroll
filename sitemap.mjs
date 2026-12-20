import { writeFileSync } from "node:fs";
if (!process.env.SITE_URL)
  throw new Error("Set SITE_URL to your public HTTPS origin.");
const site = new URL(process.env.SITE_URL).origin;
const paths = [
  "/",
  "/about",
  "/contact",
  "/playground",
  "/work",
  ...["aether", "orbit", "nexus", "forma"].map((slug) => `/work/${slug}`),
];
writeFileSync(
  "public/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `<url><loc>${site}${p}</loc></url>`).join("\n")}\n</urlset>`,
);
writeFileSync(
  "public/robots.txt",
  `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`,
);
