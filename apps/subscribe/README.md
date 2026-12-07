# @mfdiy/subscribe

The beta signup behind the landing page's "Email me when the beta opens" (decision 0029): a
Cloudflare Worker at `subscribe.mfdiy.app`.

1. `POST /subscribe` (from the landing page): checks the address and the Turnstile token, then
   emails a link signed with `SIGNING_SECRET`. Nothing is stored.
2. `GET /confirm` (the link): a page with a Confirm button, so mail scanners that follow links
   confirm nothing.
3. `POST /confirm` (the button): adds the address to a Resend segment, for a Broadcast when the beta
   opens. Resend adds the unsubscribe link to Broadcasts.

Deploy with `npm run deploy -w @mfdiy/subscribe`. Its secrets (`RESEND_API_KEY`, `TURNSTILE_SECRET`,
`SIGNING_SECRET`) are set in Cloudflare with `npx wrangler@4 secret put`; the landing page shows the
form when its build has the GitHub variables `SUBSCRIBE_URL` and `TURNSTILE_SITE_KEY` (on the
`github-pages` environment).

## Run it locally

Copy `.dev.vars.example` to `.dev.vars` (it uses Cloudflare's testing secret, which passes every
token) and run `npm run dev -w @mfdiy/subscribe`. Then start the landing page against it with
Cloudflare's testing site key:

```sh
VITE_SUBSCRIBE_URL=http://localhost:8787 VITE_TURNSTILE_SITE_KEY=1x00000000000000000000AA npm run dev -w @mfdiy/site
```

Sending email needs a real `RESEND_API_KEY`; without one, the form says it didn't work.

`SIGNING_SECRET` can be changed at any time; links already sent stop working.
