# Guest List on Cloudflare Workers

The app lives in `public/index.html`. The Worker in `src/index.js` serves it and
stores your lists in Workers KV, behind one password, so every device you sign in on sees the same data.

## Deploy (about 5 minutes)

You need Node.js 18+ and a free Cloudflare account.

```sh
npm install
npx wrangler login
npx wrangler kv namespace create GUESTLIST
```

Copy the `id` that last command prints into `wrangler.jsonc` (replace `PASTE_YOUR_KV_NAMESPACE_ID_HERE`).

```sh
npx wrangler secret put APP_PASSWORD     # type the password you'll use to sign in
npx wrangler deploy
```

Wrangler prints your URL (like `https://guest-list.<you>.workers.dev`). Open it, enter the password, done.
To use your own domain, add it under the Worker's **Settings → Domains & Routes** in the Cloudflare dashboard.

## Run locally

Create a file named `.dev.vars` containing `APP_PASSWORD=whatever`, then `npm run dev`.

## Notes

- To move your data from the Claude version: there, go to People → Import → **Copy full backup**.
  Then on your Worker site, go to People → Import, paste it into the box, and tap Import.
- One daily backup is kept in KV for 30 days (keys starting with `backup:`).
- On Android, open the site in Chrome → ⋮ → **Add to Home screen** to get an app icon.
- To update the app, replace `public/index.html` and run `npx wrangler deploy` again.
