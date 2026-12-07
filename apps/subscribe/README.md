# @mfdiy/subscribe

The beta signup behind the landing page's "Email me when the beta opens" (decision 0029): a
Cloudflare Worker at `subscribe.mfdiy.app`.

1. `POST /subscribe` (from the landing page): checks the address and the Turnstile token, then
   emails a link signed with `SIGNING_SECRET`. Nothing is stored.
2. `GET /confirm` (the link): a page with a Confirm button, so mail scanners that follow links
   confirm nothing.
3. `POST /confirm` (the button): adds the address to a Resend segment, for a Broadcast when the beta
   opens. Resend adds the unsubscribe link to Broadcasts.

## Set up once

**Resend**

1. Add the sending domain `updates.mfdiy.app` (Domains → Add domain) and let it set the DNS records
   in Cloudflare. A subdomain keeps the beta's mail apart from anything else sent from
   `mfdiy.app`. If you choose another address, change `FROM` in `wrangler.jsonc`.
2. Create a segment for the beta (Contacts → Segments) and put its id in `RESEND_SEGMENT_ID` in
   `wrangler.jsonc`.
3. Create an API key with full access (contacts need it).

**Cloudflare**

1. Turnstile → Add widget: hostnames `mfdiy.app` and `localhost`, mode Managed. Keep the site key
   and the secret key.
2. From the repository, sign in and set the secrets (each command asks for the value):

   ```sh
   npx wrangler@4 login
   cd apps/subscribe
   npx wrangler@4 secret put RESEND_API_KEY
   npx wrangler@4 secret put TURNSTILE_SECRET
   npx wrangler@4 secret put SIGNING_SECRET   # any long random string, e.g. from `openssl rand -base64 32`
   ```

3. Deploy: `npm run deploy -w @mfdiy/subscribe`. It creates `subscribe.mfdiy.app` and its DNS
   record, since the domain is on the same account.

**GitHub** (Settings → Secrets and variables → Actions → Variables), then run the Pages workflow:

- `SUBSCRIBE_URL`: `https://subscribe.mfdiy.app`
- `TURNSTILE_SITE_KEY`: the widget's site key (it's public)

Until both are set, the landing page shows Watch on GitHub instead of the form.

## Run it locally

Copy `.dev.vars.example` to `.dev.vars` (it uses Cloudflare's testing secret, which passes every
token) and run `npm run dev -w @mfdiy/subscribe`. Then start the landing page against it with
Cloudflare's testing site key:

```sh
VITE_SUBSCRIBE_URL=http://localhost:8787 VITE_TURNSTILE_SITE_KEY=1x00000000000000000000AA npm run dev -w @mfdiy/site
```

Sending email needs a real `RESEND_API_KEY`; without one, the form says it didn't work.

`SIGNING_SECRET` can be changed at any time; links already sent stop working.
