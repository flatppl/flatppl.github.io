import type { Page } from "./types.ts";

const ORIGIN = "https://flatppl.org";

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function fill(template: string, values: Record<string, string>): string {
  return Object.entries(values).reduce((text, [name, value]) => text.replaceAll(`{{${name}}}`, value), template);
}

export function renderShell(page: Page, header: string, footer: string, headMeta: string): string {
  const title = page.url === "/" ? "FlatPPL" : `${page.title} · FlatPPL`;
  const productHeader = header.replace('data-fp-nav="site"', 'data-fp-nav="site" aria-current="page"');
  // Headings come from our Markdown renderer, which escapes raw HTML.
  const entries = page.url === "/" ? [...page.html.matchAll(/<h([23]) id="([^"]+)">([\s\S]*?)<\/h\1>/g)] : [];
  const toc = entries.length ? `<nav id="site-sidebar" class="fp-contents" data-fp-sections aria-label="Contents">
<ul class="fp-contents-list">${entries.map(([, level, id, label]) =>
    `<li class="toc-level-${level}"><a class="fp-nav-item" href="#${id}">${label!.replace(/<[^>]*>/g, "")}</a></li>`).join("")}</ul>
</nav>` : "";
  return `<!doctype html>
<html lang="en" data-fp-active="site">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
${fill(headMeta, {
    title: escapeHtml(page.title),
    description: escapeHtml(page.description),
    url: escapeHtml(`${ORIGIN}${page.url}`),
    image: `${ORIGIN}/theme/assets/og-image.png`,
  }).trim()}
<link rel="icon shortcut" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon-16x16.png" type="image/png" sizes="16x16">
<link rel="icon" href="/favicon-32x32.png" type="image/png" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180">
<link rel="manifest" href="/site.webmanifest">
<link rel="stylesheet" href="/theme/tokens.css">
<link rel="stylesheet" href="/theme/components.css">
<link rel="stylesheet" href="/theme/shell.css">
<link rel="stylesheet" href="/syntax.css">
<link rel="stylesheet" href="/style.css">
<script src="/theme/shell.js"></script>
</head>
<body${toc ? ' class="fp-reading"' : ""}>
${productHeader}
${toc}
<main id="main-content" class="fp-prose" tabindex="-1">
<article>
<h1>${escapeHtml(page.title)}</h1>
${page.html}
</article>
</main>
${footer}
</body>
</html>
`;
}

/** The shared 404 page; GitHub Pages serves it at any depth, so its theme links are root-relative. */
export function renderNotFound(template: string, header: string, footer: string): string {
  return fill(template, { active: "site", theme: "/theme" })
    .replace("<!-- flatppl-theme:header -->", header.trim())
    .replace("<!-- flatppl-theme:footer -->", footer.trim());
}
