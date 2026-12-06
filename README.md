<h1 align="center">Guest <em>List</em></h1>

<p align="center">
  <b>Invite your people, one message at a time, and always know who's coming.</b><br>
  More personal and less noise than a group chat.<br>
  Great for game nights, birthdays and everything in between.
</p>

<p align="center">
  <img src="docs/hero.png" alt="Guest List on a phone: an invite with Going, Maybe and Can't sections, the People list with three people selected, and dark mode" width="100%">
</p>

---

## See it in action

<p align="center">
  <img src="docs/demo.gif" alt="Sending invites one by one, marking a guest as Going, adding a plus-one, and sharing the headcount image" width="320">
</p>

Pick who's invited, send everyone the same message through **Text, Instagram or Snapchat**, tap **Going / Maybe / Can't** as replies come in, add plus-ones, then share a headcount image with the group chat.

## Features

- **Your people, organized.** Save phone numbers, Instagram and Snapchat handles. Tag people into groups (college, roommates, soccer…) with search-as-you-type tags, then filter or bulk-select by group.
- **One message, sent individually.** Write it once with variables like `{name}`, `{when}`, `{where}` and `{host}`, preview it live, then step through everyone with **Send invites**. Texts open pre-filled. Instagram and Snapchat copy the message and open the chat.
- **RSVP tracking at a glance.** Guests are split into Going, Maybe, Can't, Waiting and Not sent, with a running headcount that includes you.
- **Send updates.** Time moved? New place? Running late? Message everyone who's Going, Maybe or Waiting in one pass, starting from saved update messages, without touching anyone's RSVP.
- **Plus-ones.** Attach them to the person bringing them. They follow that person's RSVP and count toward the total.
- **Headcount image.** One tap makes a clean, shareable summary of who's coming, ready for the group chat.
- **Templates.** Save a recurring invite with its guest list and start the next one in seconds.
- **Past events and attendance history.** End an event, check off who actually showed up, and see "came to 4 of 5" on everyone.
- **Make it yours.** Set your name, your default invite message, your own update messages, and light or dark mode from the menu.
- **Installs like an app.** Its own icon, full screen, and it still opens offline. Tap to select, press and hold to edit or delete.

## Screenshots

| Write a message| Send invites one by one | Quickly send updates |
|:---:|:---:|:---:|
| <img src="docs/edit.png" width="240" alt="Edit invite with message variables and a live preview"> | <img src="docs/send.png" width="240" alt="Send invites, one person at a time"> | <img src="docs/update.png" width="240" alt="Send an update to Going and Maybe guests"> |

| Pick guests by group | Groups as tags | Shareable headcount |
|:---:|:---:|:---:|
| <img src="docs/picker.png" width="240" alt="Add guests filtered to a group"> | <img src="docs/person-tags.png" width="240" alt="Editing a person's groups with search-as-you-type tags"> | <img src="docs/headcount.png" width="260" alt="Headcount image with counts and names by RSVP"> |

| Menu | Your messages |
|:---:|:---:|
| <img src="docs/menu.png" width="240" alt="Menu with your name, appearance and data options"> | <img src="docs/messages.png" width="240" alt="Editing the default invite message and update messages"> |

<sub>Screenshots use made-up sample data.</sub>

## Host your own

You need a free Cloudflare account and a fork of this repo.

1. **Deploy:** in the Cloudflare dashboard, go to **Workers & Pages → Create → Import a repository** and pick your fork. Keep the defaults and deploy. The storage it needs is created automatically.
2. **Set a password:** open the Worker → **Settings → Variables and Secrets → Add**. Choose type **Secret**, name it `APP_PASSWORD`, and enter the password you'll sign in with.
3. **Turn on Cloudflare Access (required):** open the Worker → **Access → Enable Access**. Choose **All traffic** and allow only your own email.

Open your Worker's URL, sign in through Access, then enter your app password. That's it. Every push to `main` redeploys automatically.

> [!IMPORTANT]
> **Don't skip Access.** Without it, anyone who finds your URL can load the app and try passwords. Access puts a Cloudflare sign-in in front of the whole site, so only you can reach it, and it's free for personal use.

## Install on your phone

Open your Worker's URL on your phone, sign in, then open the menu (☰) → **Install app on this device**.

- **Android (Chrome):** you'll get an install prompt. If not, use Chrome's **⋮** menu → **Install app**.
- **iPhone (Safari):** tap **Share** → **Add to Home Screen**.

The installed app opens full screen and keeps working offline with the copy saved on your phone. Changes sync the next time you're online.

## Your data

- Everything (people, invites, templates, history) is stored in a **Cloudflare D1 database in your own account**, plus a local copy in your browser so it loads fast. It's created automatically on the first deploy.
- A daily backup is kept for 30 days (the `backups` table). You can browse both tables in the dashboard under **Storage & databases → D1**.
- Changes save a few seconds after you stop editing, and right away when you leave the app, so the free plan's limits are never close.
- Messages are sent from **your** Messages, Instagram or Snapchat apps. Nothing is sent through a server.
- To move your data between copies, open the menu (☰) and use **Copy full backup**, then paste it into **Import** on the other copy.

## Develop locally

```sh
npm install
echo "APP_PASSWORD=dev" > .dev.vars
npm run dev
```

The whole app is one file, `public/index.html`. The Worker that stores your data is `src/index.js`.

Changing a text field? Read [CONTRIBUTING.md](CONTRIBUTING.md) first: every input has to pass the keyboard check in `tests/keyboard-check.mjs`.
