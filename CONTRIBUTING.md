# Contributing

## Keyboard rule (required)

Guest List is used mostly on phones. **Any time a text input, search bar or text area is added or changed, check that the on-screen keyboard can't hide it.**

1. Add the new field to `CASES` in `tests/keyboard-check.mjs` (panel name, the clicks that open it, and the field's selector).
2. Run the check:

   ```sh
   npm install --no-save playwright@1
   npx playwright install chromium
   node tests/keyboard-check.mjs
   ```

3. Every line must say `OK`. The last check also makes sure tapping Going / Maybe / Can't while searching an invite keeps the keyboard up: anything re-rendered while a search box has focus must go through `render()`, which redraws around the focused field instead of replacing it. A `BAD` line means the field ends up under the keyboard, a panel's sticky buttons or header, or the selection bar.

How the app keeps fields visible, so new ones work automatically:

- Panels (`#sheet`) sit above the keyboard and shrink to the visible area (`--kb` and `--vvh`, set from `visualViewport`, plus `interactive-widget=resizes-content` in the viewport tag).
- `keepVisible()` in `public/index.html` scrolls the focused field clear of the keyboard, `.sheethead`, `.foot` and `.bulk` when it gets focus and whenever the keyboard resizes the screen.
- Fixed bars (`.bulk`, `.toast`) use `bottom: var(--kb)` so they ride above the keyboard.
- `kbWatch()` deselects the focused field when the keyboard is dismissed without leaving it (Android's hide-keyboard arrow).

If you add a new kind of sticky header or footer, make `keepVisible()` aware of it.

## Other notes

- The whole app is `public/index.html`. The Worker (`src/index.js`) only serves files and stores data at `/api/state`, in a D1 database (binding `DB`). The `GUESTLIST` KV binding is only read once, to copy data saved before the move to D1.
- Keep `public/sw.js` away from `/api/`, so data always goes straight to the network.
- Screenshots in `docs/` use made-up sample data only.
