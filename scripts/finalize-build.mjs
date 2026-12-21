import { readFile, writeFile } from "node:fs/promises";
const configured =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://lp-valorenz.vercel.app");
const url = new URL(configured);
if (url.protocol !== "https:" || url.username || url.password)
  throw new Error("SITE_URL deve ser uma URL HTTPS pública.");
const origin = url.origin;
for (const file of ["dist/index.html", "dist/privacidade.html"]) {
  const html = await readFile(file, "utf8");
  await writeFile(
    file,
    html.replaceAll("https://lp-valorenz.vercel.app", origin),
  );
}
await writeFile(
  "dist/robots.txt",
  `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`,
);
await writeFile(
  "dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${origin}/</loc></url><url><loc>${origin}/privacidade</loc></url></urlset>\n`,
);
console.log(`SEO: canonical e sitemap configurados para ${origin}`);
