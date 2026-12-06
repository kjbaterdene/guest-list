# Guest List

Invite a group of people, send each one the same (or a custom) message by text,
Instagram or Snapchat, and track who's coming.

The app lives in `public/index.html`. The Worker in `src/index.js` serves it and
stores your lists in Workers KV behind one password, so every device you sign in on sees the same data.

## Deploy with Cloudflare's Git integration

1. In the Cloudflare dashboard, create a Worker from this repo (Workers & Pages → Create → Import a repository).
   The defaults work: deploy command `npx wrangler deploy`.
2. On the first deploy, Wrangler creates the KV namespace for the `GUESTLIST` binding automatically.
3. Set your password: open the Worker → **Settings → Variables and Secrets** → **Add** →
   type **Secret**, name `APP_PASSWORD`, value = the password you'll sign in with. Save.
4. Open the Worker's URL, enter the password, done.

To use your own domain, add it under the Worker's **Settings → Domains & Routes**.

## Deploy from your computer

You need Node.js 18+ and a Cloudflare account.

```sh
npm install
npx wrangler login
npx wrangler deploy
npx wrangler secret put APP_PASSWORD
```

## Run locally

Create a file named `.dev.vars` containing `APP_PASSWORD=whatever`, then `npm run dev`.
`.dev.vars` is git-ignored; never commit a real password.

## Notes

- To move your data from another copy of the app: there, go to People → Import → **Copy full backup**.
  Then here, go to People → Import, paste it into the box, and tap Import.
- One daily backup is kept in KV for 30 days (keys starting with `backup:`).
- On Android, open the site in Chrome → ⋮ → **Add to Home screen** to get an app icon.
