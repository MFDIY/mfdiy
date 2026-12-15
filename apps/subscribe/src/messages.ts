/** The confirmation email: one link, and what happens if it's ignored. */
export function confirmationEmail(link: string): { html: string; subject: string; text: string } {
  const safeLink = escapeHtml(link);

  return {
    html: `<p>Confirm your email to hear when the MFDIY beta opens:</p>
<p><a href="${safeLink}">Confirm my email</a></p>
<p>If you didn’t ask for this, ignore this email and you won’t hear from MFDIY again.</p>
<p>MFDIY · <a href="https://mfdiy.app">mfdiy.app</a></p>`,
    subject: 'Confirm your email for the MFDIY beta',
    text: `Confirm your email to hear when the MFDIY beta opens:

${link}

If you didn’t ask for this, ignore this email and you won’t hear from MFDIY again.

MFDIY · https://mfdiy.app`
  };
}

type Page = { body: string; title: string };

/** The page a confirmation link opens: a button, so a mail scanner that follows links confirms nothing. */
export function confirmPage(fields: { email: string; expires: string; signature: string }): Page {
  const hidden = Object.entries(fields)
    .map(([name, value]) => `<input name="${name}" type="hidden" value="${escapeHtml(value)}">`)
    .join('');

  return {
    body: `<p>Press Confirm to hear when the MFDIY beta opens.</p>
<form method="post">${hidden}<button type="submit">Confirm</button></form>`,
    title: 'Confirm your email'
  };
}

export function confirmedPage(siteUrl: string): Page {
  return {
    body: `<p>You’ll get an email when the MFDIY beta opens.</p>${backLink(siteUrl)}`,
    title: 'You’re on the list'
  };
}

export function expiredPage(siteUrl: string): Page {
  return {
    body: `<p>Sign up again on mfdiy.app, then use the link in the newest email.</p>${backLink(siteUrl)}`,
    title: 'This link has expired'
  };
}

export function failedPage(): Page {
  return { body: '<p>Try the link again in a moment.</p>', title: 'That didn’t work' };
}

/** A page in the brand's Panel white (design/brand.md), without scripts or anything fetched. */
export function renderPage({ body, title }: Page): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${title} · MFDIY</title>
<style>
body { background: #0b0b0a; color: #f2eee4; font: 16px/1.5 ui-monospace, Menlo, Consolas, monospace; margin: 0; padding: 48px 24px; }
main { margin: 0 auto; max-width: 480px; }
h1 { font-size: 24px; font-weight: 500; margin: 0 0 16px; }
p { color: #c9c4b8; }
a { color: #f2eee4; }
button { background: #f2eee4; border: 0; color: #0b0b0a; cursor: pointer; font: inherit; padding: 8px 20px; }
</style>
</head>
<body><main><h1>${title}</h1>${body}</main></body>
</html>`;
}

function backLink(siteUrl: string): string {
  return `<p><a href="${escapeHtml(siteUrl)}">Back to mfdiy.app</a></p>`;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
