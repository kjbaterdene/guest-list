// Keyboard check: every text field must stay visible when the on-screen keyboard opens.
//
// Run from the repo root (installs Playwright without changing package.json):
//   npm install --no-save playwright@1
//   npx playwright install chromium
//   node tests/keyboard-check.mjs
//
// It loads public/index.html with sample data, opens every panel that has a text field,
// focuses the field, shrinks the screen the way a phone keyboard does, and checks the field
// is fully visible: not under the keyboard, a panel's sticky buttons or header, or the
// selection bar. Add a case to CASES whenever you add or change a text input.

import { chromium } from "playwright";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const APP = pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../public/index.html")).href;
const FULL = 900, KB = 470; // screen height without / with the keyboard

const people = [
  ["j", "Jordan Lee", "555-201-3344", "jordanlee", "jlee22", ["college", "soccer"]],
  ["m", "Maya Ortiz", "", "maya.ortiz", "", ["college", "roommates"]],
  ["s", "Sam Patel", "555-418-9020", "", "sampatel", ["work"]],
  ["r", "Riley Chen", "555-730-1188", "rileyc", "", ["roommates"]],
  ["d", "Devon Brooks", "", "", "devonb", ["soccer"]],
  ["p", "Priya Shah", "555-662-0147", "priya.s", "", ["college"]],
  ["k", "Marcus Bell", "555-309-7781", "", "mbell", ["work", "soccer"]],
  ["e", "Elena Novak", "", "elenanovak", "", ["roommates"]],
  ["t", "Theo Grant", "555-884-2210", "theog", "theogrant", ["college"]],
  ["h", "Hana Kim", "555-127-5530", "hanakim", "", ["work"]],
].map(([id, name, phone, ig, snap, tags]) => ({ id, name, phone, ig, snap, tags }));
const guests = Object.fromEntries(people.map((p, i) => [p.id, { st: ["yes", "maybe", "no", "sent", "none"][i % 5] }]));
const DATA = {
  settings: { host: "Alex" },
  people,
  events: [
    { id: "e1", title: "Game night", date: "2026-12-19", time: "19:30", where: "Riley's place", me: "yes", msg: "Hey {name}!", guests },
    { id: "e2", title: "Watch party", date: "2027-01-10", time: "13:00", where: "The Corner Pub", msg: "Hi {name}", guests: { j: { st: "sent" } } },
  ],
  templates: [],
};

// [panel name, clicks to open it, fields to check]
const CASES = [
  ["New person", ["[data-act=tab][data-v=people]", "[data-act=newPerson]"], ["#fName", "#fNote", "#fPhone", "#fIg", "#fSnap", "#tagIn"]],
  ["Edit person", ["[data-act=tab][data-v=people]", "[data-act=editPerson]"], ["#fNote", "#fSnap", "#tagIn"]],
  ["New invite", ["[data-act=tab][data-v=events]", ".bar [data-act=newEvent]"], ["#eTitle", "#eWhere", "#eMsg"]],
  ["Edit invite", ["[data-act=tab][data-v=events]", ".ev[data-id=e1]", "[data-act=editEvent]"], ["#eTitle", "#eWhere", "#eMsg"]],
  ["Invite search", ["[data-act=tab][data-v=events]", ".ev[data-id=e1]"], ["#iSearch"]],
  ["Someone new", ["[data-act=tab][data-v=events]", ".ev[data-id=e1]", ".bar [data-act=addGuests]", "[data-act=extNew]"], ["#xName", "#xPhone", "#xIg", "#xSnap"]],
  ["Plus-one", ["[data-act=tab][data-v=events]", ".ev[data-id=e1]", ".guest [data-act=addPlus]"], ["#xName"]],
  ["Add guests", ["[data-act=tab][data-v=events]", ".ev[data-id=e1]", ".bar [data-act=addGuests]"], ["#gSearch"]],
  ["Send update", ["[data-act=tab][data-v=events]", ".ev[data-id=e1]", "[data-act=sendUpd]"], ["#uMsg"]],
  ["Save template", ["[data-act=tab][data-v=events]", ".ev[data-id=e1]", "[data-act=saveTpl]"], ["#tName"]],
  ["Menu", ["#menuB"], ["#hostIn"]],
  ["Messages", ["#menuB", "[data-act=msgSettings]"], ["#defMsgIn", ".pText >> nth=-1", ".pName >> nth=-1"]],
  ["Import", ["#menuB", "[data-act=import]"], ["#paste"]],
  ["Bulk groups", ["[data-act=tab][data-v=people]", ".person .info", "[data-act=bulkGroup]"], ["#bTag"]],
  ["People search", ["[data-act=tab][data-v=people]", ".person .info"], ["#pSearch"]],
];

// Set CHROME_PATH to use a browser you already have instead of Playwright's download.
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const page = await (await browser.newContext({ viewport: { width: 412, height: FULL }, hasTouch: true })).newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
await page.goto(APP);
await page.evaluate((d) => localStorage.setItem("guestlist", d), JSON.stringify(DATA));
await page.reload();
await page.waitForTimeout(300);

let bad = 0;
for (const [name, steps, fields] of CASES) {
  for (const f of fields) {
    await page.setViewportSize({ width: 412, height: FULL });
    await page.evaluate(() => { document.activeElement?.blur(); document.getElementById("ov").className = ""; scrollTo(0, 0); });
    for (const st of steps) { await page.click(st); await page.waitForTimeout(80); }
    const el = page.locator(f).first();
    await el.focus();
    if (f === "#tagIn") await page.keyboard.type("co");
    await page.setViewportSize({ width: 412, height: KB });
    await page.waitForTimeout(700);
    const r = await el.evaluate((el) => {
      const b = el.getBoundingClientRect();
      let top = 0, bottom = innerHeight;
      const sh = el.closest("#sheet");
      if (sh) {
        const s = sh.getBoundingClientRect(); top = Math.max(top, s.top); bottom = Math.min(bottom, s.bottom);
        const h = sh.querySelector(".sheethead"); if (h && !h.contains(el)) top = Math.max(top, h.getBoundingClientRect().bottom);
        const ft = sh.querySelector(".foot"); if (ft && !ft.contains(el)) bottom = Math.min(bottom, ft.getBoundingClientRect().top);
      } else { const bb = document.querySelector(".bulk"); if (bb) bottom = Math.min(bottom, bb.getBoundingClientRect().top); }
      let ok = b.top >= top - 1 && b.bottom <= bottom + 1;
      // A search box on the page must sit near the top, so its results show above the keyboard.
      if (!sh && el.type === "search") ok = ok && b.top <= top + (bottom - top) * 0.35;
      return { ok, field: [Math.round(b.top), Math.round(b.bottom)], area: [Math.round(top), Math.round(bottom)] };
    });
    if (!r.ok) bad++;
    console.log(`${r.ok ? "OK " : "BAD"} ${name.padEnd(14)} ${f.padEnd(20)} field ${r.field.join("-")} visible ${r.area.join("-")}`);
  }
}
// The keyboard must stay up while you search and update RSVPs (focus never leaves the search box).
{
  await page.setViewportSize({ width: 412, height: FULL });
  await page.evaluate(() => { document.activeElement?.blur(); document.getElementById("ov").className = ""; scrollTo(0, 0); });
  await page.click("[data-act=tab][data-v=events]"); await page.click(".ev[data-id=e1]");
  await page.focus("#iSearch"); await page.keyboard.type("a");
  await page.evaluate(() => { window.__blurs = 0; document.getElementById("iSearch").addEventListener("blur", () => window.__blurs++); });
  for (const s of ["yes", "maybe", "no"]) { await page.click(`.gsec .guest:not([hidden]) [data-act=rsvp][data-s=${s}]`); await page.waitForTimeout(100); }
  await page.click(".stat[data-v=all]"); await page.waitForTimeout(100);
  const r = await page.evaluate(() => ({ id: document.activeElement.id, blurs: window.__blurs, val: document.activeElement.value }));
  const ok = r.id === "iSearch" && r.blurs === 0 && r.val === "a";
  if (!ok) bad++;
  console.log(`${ok ? "OK " : "BAD"} RSVP taps keep the keyboard up (focus: ${r.id || "none"}, blurs: ${r.blurs})`);
}
// Dismissing the keyboard (Android's hide-keyboard arrow) must also deselect the field.
{
  const mctx = await browser.newContext({ viewport: { width: 412, height: FULL }, hasTouch: true, isMobile: true });
  const m = await mctx.newPage();
  await m.goto(APP);
  await m.evaluate((d) => localStorage.setItem("guestlist", d), JSON.stringify(DATA));
  await m.reload(); await m.waitForTimeout(300);
  await m.tap(".ev[data-id=e1]"); await m.tap("#iSearch");
  await m.setViewportSize({ width: 412, height: KB }); await m.waitForTimeout(400);
  await m.setViewportSize({ width: 412, height: FULL }); await m.waitForTimeout(400);
  const still = await m.evaluate(() => document.activeElement?.id || "");
  const ok = still !== "iSearch";
  if (!ok) bad++;
  console.log(`${ok ? "OK " : "BAD"} Closing the keyboard deselects the field (focus after: ${still || "none"})`);
  await mctx.close();
}
await browser.close();
if (errors.length) console.log("Page errors:", errors);
console.log(bad || errors.length ? `\n${bad} field(s) hidden by the keyboard` : "\nAll fields stay visible with the keyboard open.");
process.exit(bad || errors.length ? 1 : 0);
