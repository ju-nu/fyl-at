# fyl.at design direction

fyl.at is a tool for getting a file to someone. It has one main action: upload a file and get a link. The options are in plain language, and the terminal is a real second way in. The page is built to be used, not to advertise.

fyl.at is a YUTT project and wears the YUTT corporate identity (Brand Guide 1.3.2). The product keeps its own name, mark and tagline in the header; YUTT signs as the sender in a band of its own that closes every page.

The product's main idea is that **the link exists before the file**. The interface shows this with one object and one line:

- **The button becomes the link.** Pressing *Upload and get link* turns the button into the link object in place, and *Copy link* is right where you pressed.
- **The lifetime line.** The same 4 px line runs through every screen:
  - while uploading, it fills with the progress;
  - when the file is ready, it is full;
  - after that it shows the time left, on the receipt, in recent uploads and on the recipient's page;
  - when a link closes, it is an empty outline, and words or a tag say why.

  Words above the line always say which of these it shows: "38 %", "2 days 23 h left" or "Expired".

The brand's idea is the same one, "Verbindung" (connection): **one line connects two sides.** A 2 px hairline leaves the headline, meets the one Dunkles Blaugrün field of the page and goes on inside it as the one bar in Leuchtendes Grüngelb, the Balken. When a link has closed, the same scene shows the Balken cut.

There is one sequence of motion that was designed as a whole: the button becomes the link, the line fills, then shows the time left. Everything else that moves is feedback.

End-to-end encryption (docs/E2EE.md) is on for everyone: its option shows while the Worker's `/config.js` sets `e2ee: true` (`E2EE_ENABLED`, kept only as an emergency switch; encrypted transfers stay downloadable and resumable when it is off). The upload page encrypts in the browser (`api.js` with the core in `dist/e2ee/` and the part worker `e2ee/worker.js`), and the download page decrypts (`download.js`, the same worker, and the download service worker `/_dl/sw.js`). The encrypted states below use the same colours and components as everything else, with no "Preview" wording.

## What the brand guide sets

These rules of the guide bind every page. A change that breaks one needs a decision by the brand's owner, not a stylesheet edit. Names are the guide's own: Dunkles Blaugrün is the deep teal green, Leuchtendes Grüngelb the acid yellow, Gebrochenes Weiß the off-white, Grünschwarz the greenish black, Nachtblaugrün the ground in dark, and the Balken is the brand's bar.

| Rule | Here |
| --- | --- |
| Colours only from the palette | Every hex value in the stylesheets is a palette colour (the QR code's tile is plain white). No gradient, shadow, glow or blur, no dashed or dotted line |
| At most one large field in Dunkles Blaugrün per surface, at least 30 % of it free | The companion's head on the home page, the card's head on the download page, half of the picture on a closed link. Report, privacy, the CLI dialog and the dashboard have none. On the home page the field takes 2.5 to 6.5 % of the first screen (1920 × 1080 to 1024 × 650) |
| Leuchtendes Grüngelb: one element per surface, at most 1 % of it, only on Dunkles Blaugrün or Blaugrün 600 | The Balken (and the focus ring inside the CLI dialog's window). Never text, a button or a status |
| The Balken is horizontal, has straight ends and connects two things; one per surface, 8 px, 4 px on phones | It starts where the headline's line meets the field. Functional bars (progress, lifetime, the mark under a chosen option or tab) are 4 px and don't count |
| Radius 0; layers are a change of surface plus a hairline | 1 px hairlines, 2 px borders on fields and secondary buttons. Round are only the radio button and the curves inside a few icons; the favicon's corners follow the guide's own favicon |
| Focus: 2 px, 2 px away | `:focus-visible` everywhere, the same ring around text fields |
| Archivo in at most three weights, left-aligned; JetBrains Mono in 12 and 14 px for overlines, links, commands, keys and measures | 400, 600 and 700. One exception to the mono sizes: fields for a password, a key or a link are 16 px where a finger may type (`any-pointer: coarse`), because iOS zooms into smaller ones. Nothing is centred except labels inside buttons and cells |
| Icons: 24 px grid, 2 px strokes, flat ends, mitred corners, one diagonal (about 55°) | The symbols in the templates; the cut corner of the file is the same diagonal |
| Meaning never by colour alone | Errors carry a square with a cross, warnings a triangle, "ready" a tick, a chosen cell a 4 px bar |
| The wordmark only as the original drawing, in one colour, at least 80 px wide, with clear space, one sender per surface, never locked up with another name | The band that closes every page: 80 px wide (the guide's smallest step) on the left margin, Grünschwarz on Kreide, in dark mode Gebrochenes Weiß on Dunkles Blaugrün, with "fyl.at, a YUTT project" at the other end of the band as text. Not in the link preview, whose sender is the product |
| Motion along the axes in steps of 8 px, one curve, 100, 200 or 300 ms, no bounce; only dialogs scale (.96 to 1) | See *Motion* |

The names and logos of fyl.at and YUTT are not covered by the repository's license ([THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md#names-and-logos)).

## Themes and colour

The site follows the visitor's system theme by default. One 44 px button in the header (in the footer on download pages) opens a menu with *System*, *Light* and *Dark*.

- `dist/theme.js` runs before first paint.
- It sets `data-theme` only when the visitor pins *Light* or *Dark*. *System* removes the attribute and the stored value, so only the CSS media query decides.
- The choice is stored in `localStorage` under `fyl-theme`.
- There is one `theme-color` meta per scheme: `#FCFCFB` and `#001B14`.

Light is the guide's mode "Hell", dark its mode "Dunkel", and the one field is its mode "Marke", which looks the same in both.

All colours are tokens at the top of `dist/styles.css`. They are defined three times: light on `:root`, dark on `:root[data-theme="dark"]`, and dark again under `@media (prefers-color-scheme: dark)` scoped to `:root:not([data-theme="light"])`. Components use tokens only; the field redefines the few it uses (see *Terminal*).

Contrast is calculated from the tokens and was checked on the rendered text of 23 states in both themes, on a desktop and a phone: the lowest text pair is 4.62 : 1 (an error message in light).

| Role | Token | Light | Dark | Measured contrast (light / dark) |
| --- | --- | --- | --- | --- |
| Ground | `--bg` | `#FCFCFB` Gebrochenes Weiß | `#001B14` Nachtblaugrün | |
| Surface (panel, inputs, the link field, dialogs) | `--surface` | `#FFFFFF` | `#001B14` | in dark a panel is its hairline |
| Cell (drop zone, chosen file, link object) | `--cell` / `--cell-line` | `#EDF0EE` / the same | none / `#3A6B5D` | a tone step in light; in dark a hairline (2.95 : 1) instead of a fill, so the one field in Dunkles Blaugrün stays the brand's |
| What can be chosen (expiry, options, the dashboard's range) | `--choice-line` on `--surface` | `#5D6561` on `#FFFFFF` | `#A9C9BE` on `#001B14` | line 6.00 : 1 / 10.10 : 1 |
| Well (hover, placeholders, bands) | `--well` / `--well-2` | `#EDF0EE` / `#D3D9D6` | `#013F32` / `#0E4C3E` | |
| Hairlines | `--line` / `--line-faint` | `#D3D9D6` / `#EDF0EE` | `#0E4C3E` | decorative: 1.43 and 1.15 : 1 / 1.82 : 1 |
| Borders of fields and secondary buttons, the drop zone's edge, an empty line, outlined tags | `--field-line` | `#121A17` | `#A9C9BE` | 17.71 : 1 / 10.10 : 1 |
| Text | `--ink` | `#121A17` Grünschwarz | `#FCFCFB` | on ground 17.25 : 1 / 17.53 : 1, on a cell 15.43 : 1 / 17.53 : 1 |
| Secondary text | `--ink-2` | `#434A47` | `#A9C9BE` | on surface 9.09 : 1 / 10.10 : 1, on a cell 7.92 : 1 / 10.10 : 1 |
| Meta text (hints, meta lines, footnotes, captions) | `--ink-3` | `#5D6561` | `#A9C9BE` | on ground 5.85 : 1 / 10.10 : 1, on surface 6.00 : 1 / 10.10 : 1, on a cell 5.23 : 1 / 10.10 : 1 |
| Action (buttons, links, checkboxes, a chosen cell's bar) | `--accent`, `--accent-ink` | `#013F32` Dunkles Blaugrün | `#7ED3B7` Blaugrün 300 | as text on ground 11.63 : 1 / 10.19 : 1; links in running text are underlined |
| Label on an action | `--on-accent`; hover ground `--accent-hover` | `#FFFFFF`; `#002A21` | `#121A17`; `#DCEDEC` | 11.94 : 1 / 10.03 : 1; hover 15.52 : 1 / 14.65 : 1 |
| Chosen cell, the key after `#` in a link, the drop zone under the pointer | `--accent-ink` on `--accent-wash` | `#013F32` on `#DCEDEC` | `#7ED3B7` on `#0E4C3E` | 9.88 : 1 / 5.60 : 1 |
| Upload progress and lifetime line | `--bar` on `--track` | `#013F32` on `#D3D9D6` | `#7ED3B7` on `#3A6B5D` | 8.34 : 1 / 3.45 : 1 |
| Paused line | `--stall` on `--track` | `#5D6561` | `#A9C9BE` | 4.19 : 1 / 3.42 : 1 |
| Ready | `--ok` on `--ok-wash` | `#286E22` on `#E3F2DA` | `#4CC985` on `#262A28` | 5.38 : 1 / 6.92 : 1 |
| Files that can run code, the dashboard's notices | `--warn` (icon) on `--warn-wash` | `#985300` on `#FCEBD0` | `#F5A524` on `#262A28` | 5.02 : 1 / 7.12 : 1; the words stay in ink, 15.12 : 1 / 14.16 : 1 |
| Errors and deletion | `--danger` on `--danger-wash` | `#C42B1C` on `#FBE3DF` | `#FF6B5E` on `#262A28` | 4.62 : 1 / 5.20 : 1; a button in `--danger` with its label 5.66 : 1 / 6.34 : 1 |
| Quiet red words (*Delete file*; *Cancel upload* on the tone of closed things) | `--danger` on `--danger-ground`; on `--closed` | `#C42B1C` on none; on `#EDF0EE` | `#FF6B5E` on `#262A28` | 5.66 : 1 / 5.20 : 1; 4.93 : 1 / 5.20 : 1. In dark small red text always stands on Graphit, as the guide asks |
| Out of use: a button that is off, a closed link's tile and picture | `--closed` / `--closed-2` | `#EDF0EE` / `#D3D9D6` | `#262A28` | a flat tone without a line, so it never looks like something to choose; the button's label (`--ink-3`) 5.23 : 1 / 8.16 : 1 |
| Menu | `--menu` / `--menu-line` / `--menu-hover` | `#FFFFFF` / `#121A17` / `#EDF0EE` | `#013F32` / `#A9C9BE` / `#0E4C3E` | edge 17.71 : 1 / 6.70 : 1, so a menu stands off without a shadow; meta text 6.00 : 1 / 6.70 : 1 |
| Dialog edge | `--modal-line` | `#FFFFFF` | `#3A6B5D` | |
| Toast | `--toast-bg` / `--toast-ink` / `--toast-action` | `#121A17` / `#FCFCFB` / `#7ED3B7` | the same, with an edge in `#434A47` | 17.25 : 1; action 10.03 : 1 |
| Drawings | `--art-edge` / `--art-sheet` / `--art-node` / `--art-glyph` | `#121A17` / `#FFFFFF` / `#013F32` / `#FFFFFF` | `#A9C9BE` / `#001B14` / `#7ED3B7` / `#121A17` | edge on a cell 15.43 : 1 / 10.10 : 1 |
| Selection, scrim | `--sel`, `--scrim` | `#DCEDEC`, `rgb(18 26 23 / .6)` | `#3A6B5D`, the same | text 14.65 : 1 / 5.94 : 1 |

The field has its own tokens, the same in both themes: `--field` `#013F32`, `--field-2` `#0E4C3E` (a step on it), `--field-rule` `#3A6B5D`, `--field-ink` `#FCFCFB` (11.63 : 1, 9.64 : 1 on a band), `--field-ink-2` `#A9C9BE` (6.70 : 1, 5.55 : 1), `--field-flag` `#7ED3B7` for the word *cli* in the companion's title (6.76 : 1), and `--signal` `#E7FE25`, the Balken and the focus ring there (10.58 : 1, 8.77 : 1).

A command line has its own tokens too, dark in both themes like a terminal: `--cmd` `#121A17` in light and, where Grünschwarz would sink into the ground, `#013F32` in dark; `--cmd-ink` `#FCFCFB` for the program (17.25 : 1 / 11.63 : 1), `--cmd-flag` `#7ED3B7` for its flags (10.03 / 6.76), `--cmd-str` `#D3D9D6` / `#DCEDEC` for a file or link (12.37 / 9.88), `--cmd-2` `#9DA5A1` / `#A9C9BE` for the prompt and the copy icon (7.02 / 6.70), `--cmd-rule` for the line before the copy button and `--cmd-hover` under it.

Each colour has one meaning, and it carries no other:

- **Dunkles Blaugrün** (Blaugrün 300 in dark) is for actions, the link, what is chosen, and the line that says how far or how long. As a field it is the brand.
- **Leuchtendes Grüngelb** is the connection, nothing else.
- **Green** means "ready", with a tick.
- **Amber** means only "this file can run code" (on the dashboard: "this needs a look").
- **Red** is for errors, a failed upload and deletion, and, on a quiet ground, for *Cancel upload*, a way out rather than a call to action.

**The mark.** A sheet whose top-right corner leaves as an arrow, drawn on a 32 px grid whose edges fall on whole pixels at 16 and 32 px. The header, the favicon (`dist/favicon.svg`), the touch icon and the link preview show the same drawing. The buttons *Send your own file* and *All CLI options ↗* carry it as an outline icon.

**The link preview** (`dist/og/<lang>.jpg`, `scripts/og-image.html`) shows many files becoming one link: a pile of sheets on the left, one line out of the front one that runs into the field and goes on there as the Balken, which ends, as the link does. The motif was chosen from ElevenLabs drafts and drawn again in the exact colours; the words are real type. The product name, headline and subline sit in the centre 630 px, because many apps show only a square from the middle; at 320 px width the text is still at least 12 px. `scripts/og_images.mjs` renders it and `dist/apple-touch-icon.png`; run `scripts/build_i18n.mjs` after it.

**A file link's preview** (`/og/file/<extension>.png`, `scripts/og-file.html`) is the same scene for one file: the sheet with its extension on the light half, its line, the product's name over the Balken on the field. The Worker draws it for any extension (`src/picture.ts`), from the blank scene and the letters that `scripts/og_images.mjs` stores as pixels in `dist/og/type.bin`; long extensions get smaller letters. A file without an extension shows a sheet with lines, a protected or encrypted link one with a lock, since its preview tells neither name nor type. The pictures hold no words, so they serve every language; an image that may be previewed shows itself instead. The stripe some apps draw beside a preview is Dunkles Blaugrün.

**The drawings.** The empty drop zone shows the product in three shapes: the file, one line, the link. Three states use the same hand, only where words alone leave a question: a link that closed (the Balken cut), a recipient waiting while the file is on its way, and an encrypted link whose last part, the key, is missing. They are inline SVG drawn for this site, with strokes that stay 2 px at every size, take the tokens' colours and move nothing. In forced colours they keep their outlines.

## Typography

Two families, both self-hosted as WOFF2 in `dist/fonts/` under the SIL Open Font License, so the CSP stays `'self'`:

- **Archivo** (one variable file, 400 to 800; 400, 600 and 700 are used) for everything.
- **JetBrains Mono** (400 to 500) for overlines, links, commands, passwords, keys and IDs.

Archivo is preloaded on every page. Its word space is narrow (.21 em), so every page adds 1 px: at 13 to 16 px, rounded to whole pixels, words ran together. For the same reason only headings (`h1`, `h2`) are kerned: in small text the font's pairs closed the gap in "Link oder" and pulled the full stop into "now."

| Token | Size / line height | Use |
| --- | --- | --- |
| `--t-over` | 12 / 16, mono, 500, uppercase, +8 % | overlines: what a terminal window is, the dashboard's group names |
| `--t-meta` | 13 / 20 | hints, option descriptions, meta lines, chips and tags, footnotes, captions, the footer |
| `--t-mono` | 14 / 20 | commands and their output, the link, keys, a password or case number to copy, inline code |
| `--t-small` | 15 / 20 to 24 | expiry and option labels, section titles in the options, inline messages, the toast, the companion's sentence, the steps of *How it works* |
| `--t-ui` | 16 / 24 | body, controls, labels, buttons, group headings, every input (16 px stops iOS zoom; mono ones are 14 px without a touch screen); privacy body text 16 / 28 |
| `--t-intro` | 18 / 28 | the promise line under "Fyl for now." on tall desktop windows and tablets (16 / 24 elsewhere), leads, the drop zone's title, the title of *How it works* |
| (24) | 24 / 32 | the companion's title, the file name on the download page on phones, the dashboard's panel titles |
| `--t-h` | 28 / 36 | state headings ("Your link works already", "Ready to share"), the file name on the download page, dialog titles, privacy section titles |
| `--t-page` | 40 / 48 | page titles on phones, "Report received", the dashboard's title; "Fyl for now." on phones is 40 / 44 |
| `--t-title` | 56 / 64, tracking −0.02em | the report and privacy pages' titles; "Fyl for now." from 561 px on |
| (80) | 80 / 80, tracking −0.025em | "Fyl for now." from 1200 × 820 px on |

Rules:

- Sentence case everywhere. Uppercase only in the mono overlines, which name what a box is and never stand in for a heading.
- Sizes, times, percentages and countdowns use `font-variant-numeric: tabular-nums`.
- The 12 px extension on the file belongs to the drawing. It is not running text.
- File names break after `_ - .` first, then anywhere (`<wbr>` plus `overflow-wrap: anywhere`), but never just before the extension; the download page title breaks the same way. They are isolated with `dir="auto"` and `unicode-bidi: plaintext`, and start at the left edge like their meta line, also when they are right-to-left.
- The link field shows the name in the path decoded (`Wiśniewska…`, not `Wi%C5%9B…`) inside a `<bdi dir="auto">`; the clipboard, the QR code and the commands keep the encoded link. The field never wraps: the id and the name are cut in the middle to what fits, the name keeping its extension (see *Link object*). Only after a failed copy does it show the whole link, breaking anywhere, to be selected by hand.
- Commands wrap after `/ _ - .` in their links, then anywhere; the link's last 8 characters stay together with the closing quote, so no line holds just one or two of them. Nothing hides behind a horizontal scrollbar.
- Link ids made in the browser are 64 hex characters (the server derives them from the upload's key and idempotency key); CLI ids are 43 base64url characters. Layouts are checked with the 64-character ones.
- Browser surfaces are themed too: `::selection`, the caret (`caret-color: --accent`), focus rings, underline offset (3 px), scrollbar colour, checkboxes and radio buttons.

## Layout

**Shell.** Content is `min(100% − 64px, 1152px)` wide on twelve columns with 24 px gutters: seven for the tool, five for what stands beside it. Up to 1000 px wide there is one column of at most 662 px, the tool's own width, so header, headline, panel, field and footer share their edges; below 561 px the side gutters are 16 px. The header is 72 px tall (64 px on phones) and holds the wordmark (44 px target) and, on the right, *CLI* plus the theme button. Download, report and privacy pages show *Send a file* instead of *CLI*. The footer reads "fyl.at · Fyl for now." on the left, *Report a file*, *Privacy*, *For AI agents* (the llms.txt, in a new tab on the upload and download pages), *Source* and the language menu on the right (on download pages the theme button too), ending on the margin line on every page. Under it the page closes with **the sender's band** (`.sender`, 72 px, edge to edge): the YUTT wordmark on the left margin, "fyl.at, a YUTT project ↗" on the right, one link to yutt.de. It is a tone step (`--well`): Kreide in light, so it is no second green field beside the file's, and Dunkles Blaugrün in dark mode, where that is the ordinary surface. On short pages both stay at the bottom of the screen (the shell is a column as tall as the screen without the band).

**Home.** The tool comes first.

- **Desktop:** a CSS grid, areas `"intro side" "tool side" "recent side"`, 662 and 466 px at full width.
  - The intro is the title "Fyl for now." on two lines, with one sentence beside "now." that ends on its baseline, so the sentence costs no third row and the tool stays high.
  - **The line.** A 2 px hairline runs between the two lines of the title to the field's edge, and the Balken goes on inside it, half the field wide. The field starts 82 px above the line, so the Balken always sits at the same height under the field's title, whatever the title's size.
  - Recent uploads sit directly under the tool.
  - The companion holds:
    - the terminal "Made for cli, too.": its head is the page's one field, 154 px tall (title, Balken, one sentence; 178 px where the sentence takes two lines); the install and upload commands with their real output stand under it on the page's own surface, parted by hairlines;
    - once a file is uploading and its link exists, "This file in a terminal": the recipient's `curl` command (with `--retry 120` until the upload is done; for an encrypted file `fyl download` with the link without its key, which asks for the key) and, on the receipt, the `fyl rm` command;
    - *All CLI options*, which opens the CLI dialog;
    - "How it works" as a short ordered list between hairlines, starting at y = 550 (574 with the taller field) on a 1440 × 900 screen.
  - The field is small and low on purpose: the drop zone, a 2 px frame around the drawing, is the strongest shape and comes first.
- **1200 × 820 px and larger:** the title is 80 px. The Upload button ends at y = 872 on a 1440 × 900 screen.
- **Windows lower than 880 px:** the drop zone's drawing stands beside its words (136 × 48 instead of 204 × 72), so the Upload button ends at y = 768 and stays on a 13-inch laptop's screen.
- **Windows of 760 px and lower** (a small laptop under its browser's bars): once a file is chosen, the Upload button docks to the bottom of the screen until the panel ends, as on phones, so the next step is always in sight; from 1001 px wide the gaps are tighter too (16 instead of 24 px), so at 720 px the whole form fits. Windows under 480 px, phones held sideways, scroll as before.
- **1000 px and narrower:** one column in the order intro, tool, recent uploads, terminal. The title takes one line, there is no connecting line, and the Balken (4 px) stands in the field between its overline and its title, as wide as the text column.
- **Phones (≤ 560 px):**
  - The whole idle tool fits the screen; *Choose a file or folder first* ends between y = 708 (English) and y = 822 (French, Dutch) at 390 × 844.
  - Once a file is chosen, the Upload button docks to the bottom of the screen inside the panel until the panel ends. It undocks while the on-screen keyboard is open, and `scroll-padding-bottom: 96px` keeps focused fields clear of it.
  - Once an upload starts, the intro steps aside, so the link sits directly under the header.

**Panel and nesting.**

- **Panel:** one surface with a 1 px line and padding 24 (16 on phones), line included.
- **Inside a panel there are no boxes in boxes.**
  - Rows are separated by 1 px rules.
  - Cells are a tone step in light and a hairline in dark: the chosen file and the link object. What can be chosen, the expiry control and the option toggles, stands on the surface behind a line of its own (`--choice-line`), and a button that is off is a flat tone without one, so the two can't be mistaken for each other. The drop zone has a 2 px border as well, because it is a control the size of a field.
  - The exceptions are two edges without a fill, the options block (only while an option is on, see *Options*) and the open key block (see *Encrypted receipt*), and the link field, a surface with an edge like a browser's address bar inside the link object (see *Link object*).
  - Once an upload starts, the file becomes a plain row.
  - The QR code sits on its own white tile, the 4-module quiet zone drawn inside the SVG so it scans in dark mode too, with no surface box around it.

**The lifetime line.**

- 4 px (`--line-w`) with straight ends, everywhere.
- Its track is always visible, so it reads as a meter, not as a border.
- A closed link or a failed upload shows an empty outline in `--field-line` instead.

**Spacing and targets.** Spacing follows the 8 px grid with 4 px steps inside components. Every control has a hit area of at least 44 px; buttons, fields, expiry cells and option toggles are 48 px tall, the main button 56 px.

**Alignment**: what is meant to align must actually align. Everything in a panel starts on its content edge, or on one deliberate inset, never a few pixels off.

- Text, fields, buttons, cells and rules start on the panel's content edge; a cell's own content starts on its padding.
- Icons that end a row sit on the right edge by their ink as well: the download page's *Download in a terminal* chevron (`margin-right: -5px`) ends where the Download button and the window end, the CLI dialog's X where the tabs and the window end, and the header's last icon on the margin line.
- Icons that start a line of text sit on the text column by their ink, not their box: a negative margin as wide as the glyph's own inset (−1 to −3 px), for the private link's key, the notes (`.note`), the unfinished-upload notice, the meta icons in recent uploads and the file row, the download page's *Download in a terminal* and *Report this file*.
- The file icon is the drop zone's sheet, 40 × 48 px, the same border and cut corner, with the extension on it; its left edge sits on the content edge.
- Under the download card, the trust line and *Report this file* start and end on the card's outer edge.
- Columns side by side share one gap: the report form's category list and the name / email pair both use 24 px, so their second columns line up.
- In every terminal, text has one column (`--tw-x`; see *Terminal*), and the rows' copy icons end on it.
- Edges sit on whole pixels: the drawings are built on a 6 px grid, so they stay sharp at 72, 48 and 36 px.

**Download page** (`i18n/templates/download.html`, built into `dist/<lang>/`, page styles in `download.css` on top of `styles.css`, behaviour in `download.js`):

- One centred card, 564 px wide (six columns; padding 32, 20 on phones). Its head is the page's one field, with the file's name and the Balken; the hairline comes in from the left margin, so the recipient's page picks up where the sender's ended. The Worker sets `<html data-state>` and the flags `data-once`, `data-risky` and `data-protected`; `download.js` adds `data-stalled` and `data-error` (`wrong`, `paused`, or `format` for a password the server would refuse).
- Card order:
  - file icon and name (or a lock tile with "Password required") and a meta line ("size · type"), in the field;
  - for protected links, the field directly under its instruction;
  - one expiry line with the lifetime line;
  - the warning for files that can run code;
  - Download ("Download · 1.2 MB"); for one-time links (the meta line already says "One download") a note under it: "If the download is interrupted, resume it within 15 minutes from the same network.";
  - "Download in a terminal" as a disclosure; opened, the command sits in a plain cell.
- Under the card, starting and ending on the card's outer edge:
  - *Report this file*, a link with a flag icon and a 44 px target; it opens the form in a new tab without an opener (as do the footer's *Report a file* on the upload and download pages), so the form's Turnstile script never runs in a tab that holds keys;
  - the line "Files on fyl.at are deleted when their link expires. They aren't scanned for viruses."
- There is no topline and no second expiry.

**Report** (`/report`) and **Privacy** (`/privacy`) are the quiet pages: no field, no Balken, no card. The title and what the page is about stand on the left in five columns; the form or the text on the right in seven, the text at most 68 characters wide. On the privacy page the title and the links to its sections stay beside the text while it is read, in windows of at least 780 px, where all of them fit. In one column they stand above it.

## Interaction

**Drop zone.**

- Empty, it shows the product in one drawing: the file, a line, the link (204 × 72, beside the words at 136 × 48 in low windows, 102 × 36 on phones), left-aligned over the words. It doesn't move, so reduced motion has nothing to remove.
- The whole zone is a native button: click, Enter or Space opens the picker.
- Hover takes the tint and edge of a chosen cell, only on `(hover: hover) and (pointer: fine)`.
- Touch screens read "Choose a file"; fine pointers read "Drop, paste or choose a file" (the paste hint is desktop only).
- Files can be dropped anywhere on the page. Dragging shows an opaque "Drop to upload" layer that fades in over 100 ms, with no ghost text and no scale.
- **Paste**: a file pasted anywhere on the page, but not into a field, a select or editable text, is chosen like a dropped one. Pasted images named only `image.png`, `blob` and the like get `pasted-image-YYYYMMDD-HHMMSS.<ext>` from their type and this device's clock. Several files get the same message as several dropped ones; pasted text does nothing; while an upload runs a pasted file is ignored, as a drop is.
- Choosing, dropping or pasting a file folds the zone into the file row with a 300 ms view transition. The options and *Upload and get link* take clicks from the first frame (see *Motion*).
- **Folders** (docs/FOLDER-ZIP.md): exactly one dropped folder is sent as one zip; several dropped items, folders among them, get the "one file at a time" message, as before. Where the browser can pick folders (not iOS or iPadOS), the zone says "Drop, paste or *choose a file or folder*" ("Choose a file or folder" on touch screens) over "Up to 50 GB. A folder is shared as one zip file.", and its picker opens a menu (*Choose a file*, *Choose a folder*) centred under the "choose" words, so there is one way to choose and no second picker in the zone; the zone keeps its hover look while the menu is open. Elsewhere it keeps "choose a file" over "One file, up to 50 GB. Zip folders first." and opens the file picker. `html.no-folders` (set by theme.js before the first paint, confirmed by app.js) picks the text, so the zone's height doesn't change.
  - The zone folds into the file row once the folder is listed (after at most 150 ms; a folder that takes longer shows "Reading the folder…" until then), so the row arrives with its final lines: **`<folder>.zip`**, the ZIP label, "5.2 MB · Folder · 4 files", and, when names were left out, one quiet line "Left out 1 item with an unsafe name." (`--ink-3`, `--t-meta`). If that line joins later, the panel eases to its new height (`resize()`).
  - While the files are read once for their checksums, the row already says what will be sent and the Upload button, disabled, counts: "Preparing the folder… 42 %" (its label is the reason, as always; one line at 360 px, so nothing moves while the figure grows); while a slow folder is still listed it reads "Reading the folder…", as the row does. When it is done the button crossfades to its action like after choosing a file. Removing the row or choosing anything else stops the reading.
  - For a folder the row's buttons are *Choose a different folder* (it opens the folder picker) and *Remove folder*, and removing it says "Folder removed." The left-out line is part of the pick button's description. Screen readers hear "Preparing the folder…" when the row appears and, when it is ready, "photos.zip selected. Folder · 4 files." with the left-out line.
  - A refusal (nothing to send, more than 100,000 files, two items whose names become equal, a zip over 50 GB, a file that changed while it was read) folds back to the zone with the reason under it, in `--danger` like every error under the zone. Several dropped files get "Choose one file at a time. For several, put them in a folder and drop the folder here." where folders can be sent (the archive wording elsewhere); a folder input that hands over plain files (a browser that ignores `webkitdirectory`) says "This browser can't choose folders. Zip the folder first, or drag it here."
  - The live command shows the folder (`fyl './photos'`); an unfinished folder upload's notice says "Choose the same folder to resume."
- An unfinished upload shows one row above the zone: "Unfinished upload of **name**. Choose the same file to resume." with *Discard* (the record doesn't know how far it got, so there is no percentage). While another tab runs it: "The upload of **name** continues in another tab.", without *Discard*, and the button reads "Continuing in another tab".
- When the same file is chosen, the button reads "Resume upload" and the notice row goes away, with the hint "Resuming keeps the password the upload started with."
- If pressing would discard the unfinished upload, the button reads "Upload and discard the unfinished one".

**Expiry.**

- Options: `1 hour · 1 day · 3 days · 7 days · Custom`. All five stay in one row down to 360 px, in equal cells unless a label needs more than its fifth; below that they form a 3 + 2 grid.
- The chosen cell is marked the way the guide marks an active item: tinted, its label in the action colour, a 4 px bar at its foot. The marker glides to the chosen cell. It is a window (`.seg-pill`) moved by `transform`, holding a copy of the row in the chosen colours that moves the opposite way (the copy carries the tint itself, so contrast checkers, which ignore `clip-path`, measure the label on the tint), so the copy's labels stay exactly over the row's and each label changes colour as far as the marker has come: the colour change can't run ahead of or behind it. Both use one CSS transition (`--d-slide`), so they start at once and a new choice mid-way retargets from where the marker is. It glides on a pointer press; with the arrow keys it jumps, like every keyboard change (see *What never moves*), and a resize or restored options place it without moving. It takes the chosen cell's size, so the 3 + 2 grid works the same. Nothing around it moves.
- *Custom* opens a row below with "Keep it for" over a number field and a unit select ("From 5 minutes to 7 days." under them), 16 px below the control. The fields look like every other field: 48 px, a 2 px `--field-line` border on `--surface` (red while invalid), the focus ring around it, 16 px text with tabular figures and no spinner; the select has the site's chevron instead of the system arrow. The expiry dialog uses the same row.
- The row opens by `grid-template-rows` 0fr → 1fr (`--d-reveal`), while its content fades in 40 ms behind and settles 8 px; it closes in 200 ms (`--d-close`), the content fading first. What follows slides down with it. Transitions, so a quick change of mind reverses smoothly.
- One summary line names the result: "Expires **3 days** after the upload." An invalid value names the problem ("2 minutes is too short. Choose at least 5 minutes."), and the disabled button says "Set an expiry from 5 min to 7 days".

**Options.** Under the group heading "Options", 24 px under the expiry summary (20 on phones), one row of toggles that share the panel's width: *One download*, *Password*, *Encryption*. Under them one quiet block holds a section for each toggle that is on, in the toggles' order; with none on, one line takes its place: "Anyone with the link can download it until it expires."

- **Toggles** (`.opt-toggle`): the same 48 px cell as an expiry, apart instead of joined (8 px, 6 on phones), since several can be on. Off, a line around the surface with the option's icon (`i-one`, `i-lock`, `i-shield`) and `--ink-2` text; hover (fine pointers) takes `--ink`. On, it is marked like the chosen expiry: the tint, the label in the action colour, the 4 px bar growing from the left (`--d-base`), and the icon becomes a check.
  - Each is a native checkbox (no `role="switch"`) that covers the whole cell, so touch screen readers find it too. The face follows the checkbox in the markup, so the on state is styled with `input:checked + .opt-face` and works without `:has()`. Tab reaches each toggle, Space toggles it, and the focus ring is drawn around the face. Each is described by its section's description (`aria-describedby`) and controls its section (`aria-controls`).
  - At 560 px and below the icons go and the text is 13 px, so the three stay on one line at 390 px in German, English and Spanish; where the words are longer they wrap, and each row still fills the width. One that is on carries its check in the corner, a filled square like a ticked checkbox: a form, not only a colour.
  - In forced colours the tint is dropped, so a toggle that is on keeps a 2 px `Highlight` border; its icons take the forced text colour (`CanvasText`), since Chromium doesn't force an SVG icon's own colour.
- **The block** has an edge (`--line`) only while something is on and no fill. Sections open and close like the custom expiry (`.reveal`), parted by a fainter rule (`--line-faint`). Each section has its icon (`--accent-ink`, its ink on the section's edge) and title (`--t-small`, 600), one description line, then its field or note, all on the title's text column (25 px in; no indent on phones).
- **No jump** (content must never jump first and then slide): the "nothing on" line and the block share one grid cell, so the cell is as tall as the taller of the two. When the first option turns on, the line fades out at once (100 ms) and the content below only moves down as the block opens; when the last one turns off, it only moves up as the block closes, and the line fades back in (100 ms, after 100 ms) once the block has nearly closed. Each section draws its rule at its own top inside its reveal, and the block's first rule sits 1 px up under the clipped edge, so no rule (and no margin) appears or goes in one frame.
- **One download:** title "One download", "The link closes after the first download."
- **Password:** title "Password", "Recipients need it to see the name or download."
  - When it is on, the passphrase shows in full (three common words and two digits, such as `pilot-tide-arch-64`), with a 48 px "Make a new password" icon button.
  - Hint: "Send it separately from the link. It controls access; it doesn't encrypt."
  - The live command adds `--password`.
- **Encryption** (on for everyone; `E2EE_ENABLED` only as an emergency switch; no "Preview" badge): the section's title is "End-to-end encryption (E2EE)", then "Encrypted in your browser. The key travels only in the link." The toggle and its section show while `/config.js` sets `e2ee: true` (see the top of this file); otherwise both are hidden and the section never opens.
  - Under the description, a note: "Recipients need a browser or the fyl CLI; curl only gets encrypted data.", and under it the claims of docs/E2EE.md §1 as a hint: "Anyone with the full link can open it, and a lost key can't be recovered. In the browser, this relies on the code fyl.at serves." followed by the link *Why?* to `/privacy#encrypted` (accent ink, underlined; its 44 px target drawn by `::after`, so the line keeps its height). It opens in a new tab (`target="_blank" rel="noopener"`), so the chosen file and the options stay.
  - The live command adds `--encrypt`.
  - A browser without WebCrypto X25519 turns the toggle back off: "This browser can't encrypt files. Update it, or use the fyl tool with --encrypt." A file too large once encrypted (the limit counts stored bytes, 16 bytes more per 64 KiB): "This file is too large to encrypt. Turn encryption off, or choose a file a little smaller than 50 GB."
  - **Resuming an encrypted upload** keeps its mode (the toggle comes back as it was, and its section opens). In a tab without the key (another tab, a closed browser, keys not remembered) a group of its own appears under the options, above the footnote, its label like a group heading: "Key of the unfinished upload" / "This tab doesn't have it. Paste the link or the key you got when the upload started." over a mono field (no name, no autofill). An empty or malformed entry: "Paste the link or the key you got when this upload started."; another upload's link: "This link is for another upload. Paste the link you got when this one started."
  - **Refusals** (the file changed, a key that doesn't open the upload, a resume that can't be checked) go back to the form with the reason and keep the unfinished upload for *Resume upload* or *Discard*: "The file changed since this upload started. Start a new upload.", "This key doesn't open this upload. Paste the link you got when it started.", "This upload can't be resumed safely. Start a new upload." A server answering with a foreign link stops before any link shows: "fyl.at answered with an unexpected link, so none was shown. Please try again later."

**Upload button.**

- When disabled, it is a flat tone without a line and stays readable (5.23 : 1 in light, 8.16 : 1 in dark), and its label is the reason: "Choose a file first", or the expiry message. That reason is also its accessible name.
- When it becomes enabled, the label crossfades.
- Above it: "You'll also get a private link to change or delete it."
- Pressing it runs the view transition that turns the button into the link object, and the panel eases to the link view's height meanwhile (`resize()` inside the morph; see *Motion*). Focus moves to *Copy link* when the transition ends and the link is there; until the link arrives it rests on the panel's heading.

**Link object.** A cell in the panel.

- **Contents:**
  - the heading "Download link" with a status chip ("Uploading" until there is a rate, then "Ready in 47 s", then "✓ Ready");
  - the link in a field, the way a browser shows an address: one line in a 48 px field (`--surface`, a `--line` edge), mono at `--t-mono`. The host without `https://` and the `/` before the name are in `--ink-3`, the id in `--accent-ink`, the name in `--ink`. `fitUrl()` cuts the id and the name in the middle to the characters that fit (the font is monospaced, so a width is a count of characters), the name keeping its end so the extension shows; with encryption the key after `#` is cut to 9 characters (`#abc…wxyz`) on an accent wash, because screens get shared. It is a real link to the download page in a new tab, underlined on hover (fine pointers) and selectable by dragging (`draggable="false"`). A 44 px icon copy button sits at the field's end: it copies the same link as *Copy link*, and its icon turns into a tick. When copying fails, the field shows the whole link, wrapping, to be selected by hand. The clipboard, the QR code and the link's target are always the whole link;
  - while the link is being created, the field has no address and no copy button: a quiet bar shows where the link will be (`--well-2`, 10 px tall, at most 340 px wide), pulsing like the placeholders under it, and "Creating your link…" stays in the field for screen readers (CSS only). After a failure the field has no address and is struck through;
  - the actions: a split *Copy link* button with a menu, plus labelled *Share* (only where `navigator.share` exists) and *QR code*. On phones *Copy link* takes the full width and *Share* and *QR code* share the next row (*QR code* alone takes it where there is no *Share*). While the link is being created they hold their place as quiet placeholders (`--well-2`, no label, `inert`), so the link arriving changes no height: the field and the actions fade up 8 px where they were (300 ms, the actions 40 ms later).
- **Uploading:**
  - The panel heading is "Your link works already".
  - Hint: "Recipients can open it now. Their download starts when the upload is done. Keep this tab open until then."
  - The meter: "38 %", "0.70 of 1.84 GB · 24.6 MB/s", and on the right "Then open for 3 days".
  - The expiry starts only when the upload completes (`src/transfer.ts`), so no countdown shows before then.
  - Under the link object: *Cancel upload*, a way out rather than a call to action: red words on the quiet tone of closed things (`--closed`), on the error tone on hover (fine pointers) or press.
- **Ready beat:** the line completes, the chip draws its tick and changes its label, and the heading crossfades to "Ready to share". Nothing moves: *Cancel upload* fades out in place (`--d-swap`) and keeps its space until the receipt replaces it, so the panel doesn't shrink here only to grow again a moment later.
- **Receipt** (700 ms later):
  - The meter shows "2 days 23 h left" and "Until Mon 2 Nov, 10:10", with *Change* on the right.
  - *Change* opens a menu: 1 hour, 1 day, 3 days or 7 days, counted from the upload, plus *Custom…*, which opens the expiry dialog.
  - The line shows the share of the lifetime left.
- **Connection lost:** "Upload paused", a grey line and the chip "Paused" while `api.js` retries a part (after 1 s, then 2 s).
  - Hint: "Your connection dropped. The upload continues by itself when it's back, and the link keeps working. Keep this tab open."
  - "Waiting for the network" on the right of the meter.
  - When the retries run out while the browser is offline, the upload is kept for a resume and the link object stays: *Retry now* appears, and the upload resumes by itself on the `online` event (same locks and record checks as *Resume upload*). *Cancel upload* discards it. If another tab took it over meanwhile, the form says "The unfinished upload changed in another tab. Choose the file again."
  - When they run out while online (the server keeps failing), the form comes back with "The upload was interrupted. Your progress is saved: press "Resume upload" to continue."
- **Error retrying can't fix:**
  - The heading is "Upload failed" and the chip "Failed" (red).
  - The link is struck through and the line is an empty outline.
  - The copy actions are removed.
  - Hint: "The upload can't continue, so this link won't open. Your file and options are kept." (the server's reason is about one part and isn't shown), with *Upload again*. *Cancel upload* becomes *Change options*, which goes back to the form.
  - "This file in a terminal" disappears with the link.
  - A refusal before the link exists (at init) goes back to the form with the reason.

**Copy.**

- The icon swaps from copy to check and the label from "Copy link" to "Copied", in one grid cell, so the width never changes. It reverts after 2 s.
- The split button (*Copy link* and its chevron) is one control with a hairline between the halves; the half under the pointer or pressed darkens (`--accent-hover`). Focus rings stay keyboard-only (`:focus-visible`).
- A live region announces each copy. There is no toast on top.
- The copy menu is a popover that opens downwards or upwards from the chevron's edge (see *Motion*), lined up with the split button's right edge (`data-align="end"`). Where that doesn't fit (phones), it spans the link object exactly (`data-frame=".lo"`). Opened from the keyboard, it appears instantly with the first item focused; arrow keys, Home, End and Escape work, and focus returns to the chevron.
- Readable values show a preview line: *Link*, *Download command* (`curl -fOJ [-u fyl] '…'`).
- With encryption, each item shows its consequence instead:
  - *Link with key*: "Anyone with it can open the file."
  - *Link without key*: "Send the key another way."
  - *Key only*: "The 43 characters after #. Recipients paste it into the key field."
  - *Terminal command*: "fyl download, with the key." (the link lands in shell history)
  - *Terminal command without key*: "fyl download asks for the key."
- Only what carries the key (the link, the key, the command with it, *Share*) counts as the key having left the tab for the warning before closing it.

**Encrypted receipt**.

- The link with the key stays the one to share (like MEGA's export link). Under the actions (and the QR code when it is open) a note: "The key is only in this tab and in the link. fyl.at can’t show it again." It stays outside the block below, so whoever never opens that block still learns that closing the tab loses the key.
- Under the note, at every width, one quiet line offers the parts: a shield icon (16 px, `--accent-ink`) and "Even safer: send the key separately" (`--t-small`, `--ink-2`), with a disclosure chevron at the line's end (`--ink-3`, pointing up when open). The whole line is one 44 px button with `aria-expanded` and `aria-controls`; hover (fine pointers) takes `--ink`. A new upload closes it again.
- It opens (`.reveal`, like the option sections) one quiet block like the options' block (a `--line` edge, no fill) with two rows parted by `--line-faint`: *Link without key* (shown without `https://`) and *Key*. Each row has its label (`--t-meta`, 600, `--ink-2`) over its value on one line (mono, `--t-mono`), cut in the middle to the characters that fit (`fitValue()`, refitted on resize), and a 44 px icon-only copy button ("Copy the link without the key", "Copy the key") whose icon turns into a tick for 2 s. The buttons copy the whole value. There is no `title`, so hovering never puts a whole key on the screen. The block's last row, under another `--line-faint` rule, is the checkbox "Remember keys on this device" ("Otherwise they’re forgotten when you close this tab."). It applies to every key (local storage while ticked, this tab's session storage otherwise), and *Forget this device* clears it with the keys.
- There is no terminal row: "This file in a terminal" shows the command without the key (see *Terminal*), and the command with the key stays in the copy menu.
- On phones the chevron of *Copy link* is hidden for an encrypted link: *Copy link* takes the full width, and this line stands in for the menu.
- Opened in a tab without the key (`#manage`, keys not remembered), the link object shows the link without the key and no key line; the copy menu offers *Link without key* ("Recipients also need the key.") and the keyless command, and the note reads "This tab doesn’t have the key, so this link alone can’t open the file. Send the link you copied when uploading; fyl.at can’t show the key again."
- Leaving the tab asks for confirmation until something with the key has been copied or shared.
- The password never rides in the link, the QR code or a copied command. The QR code encodes the link *Copy link* copies; *Share* passes only the link.
- The file row and recent uploads show the file's own size (not the stored one) and an *Encrypted* flag (shield icon) beside *Password* and *One download*. The name is known only to this browser, so a record without it reads "Encrypted file".

**Receipt sections.** Right after the ready beat they enter below the link object, which does not move (`@starting-style`, opacity plus 8 px, 300 ms, 40 ms stagger), while the panel eases once to its new height (`resize()`). From Upload to the receipt the panel changes height twice, both eased: to the link view, then as the receipt enters. For a raw file the link arriving and the ready beat move nothing; an encrypted link arriving adds the key note and the key line, eased the same way. Drawn again (a reload, the `#manage` route, a new expiry, a lifted pause) they just appear. In order:

1. The password: value and *Copy* joined (the value wraps rather than hiding its end, and one tap selects it; a 20-character passphrase stays on one line at 390 px), "Send it separately from the link, in another app.", and the checkbox "Remember the password on this device" ("Otherwise it's forgotten when you close this tab.").
2. The private link: "Only you have it. Use it later to change the expiry or delete the file." with *Copy private link* and *Delete file*. While wrong passwords pause the link: "Too many wrong passwords have paused this link." and *Lift pause*. Under review, only *Delete file* is offered.
3. *Send another file* as a full-width secondary button.

The private link is never shown in full on screen, including in the terminal companion, because screens get shared.

**Recent uploads** work like a departures board.

- Each row starts with the time left (15 px, 600, tabular) and the lifetime line, then the middle-truncated name, so the end with the version and extension always shows. The meta line of a live link carries icons for Password and One download, plus the size. Its separators sit in front of their items and are clipped at the start of a line, so no line starts or ends with a lone dot.
- Live links come first. Closed links stay, muted, with an outlined tag ("Used", "Expired", "Deleted", "Removed"), an empty line, the size and the reason ("Downloaded once · link closed", "Link closed Thu 29 Oct", "You deleted it", "Removed for breaking the rules"), without the Password and One download flags. A live link under review carries the tag "Under review" in its meta line; its time left keeps running.
- On phones the time leads the meta line, and the line runs under the row.
- Each row has *Manage* (a labelled button, a chevron on phones; the accessible name includes the file name) and *Forget* (×).
- Forget removes the row at once and offers *Undo* in the toast. There is no row animation. Focus moves to the next row's *Forget* (the picker once the list is empty); *Undo* puts it back on the restored row.
- *Forget this device* asks first.
- Status refreshes once the page is idle. An upload running in this tab keeps recent uploads opening in a new tab (existing rule).

**Dialogs.**

- Native `<dialog>`. Focus starts at the title (`tabindex="-1"`, no ring), so screen readers read it first and no button looks chosen when the dialog was opened with the pointer (Chrome rings a button focused by script). Tab then reaches the first control: the safe action in *Delete this file?* and *Forget this device?* (*Keep it*, *Keep them*), the number field in *Change the expiry*. Escape closes.
- On wide screens they are centred and scale from `.96`. Below 560 px they are bottom sheets: `translateY(100%)` to 0 over 300 ms, out in 200 ms.
- Exits use `transition-behavior: allow-discrete`.
- Titles name the action: "Delete this file?" (*Keep it* / *Delete file*), "Forget this device?" (*Keep them* / *Forget*), "Change the expiry" (*Cancel* / *Save expiry*), and the CLI guide "Use fyl in your terminal".

**Toast.**

- It is a `popover="manual"`, so it shows above dialogs. It enters from the bottom edge (200 ms) and leaves the same way (100 ms).
- It uses transitions, so rapid repeats retarget.
- Its timer pauses while the tab is hidden and while the pointer or focus is on it, then gives 2.5 s more.
- Its message is announced through the page's live region; the toast itself is not a live region.
- Browsers without the Popover API (Chrome before 114, Firefox before 125, Safari before 17) show it by a class, under an open dialog. The menus and their buttons are gone there, and the drop zone opens the file picker directly.
- It offers *Undo* where an action can be reversed.

**Download page states.**

- **Ready.**
  - Meta "size · type"; for one-time links "One download" joins it.
  - One expiry line: "23 h 57 min left" and, beside it in meta text, "Until Sat 31 Oct, 10:09".
  - Download, then "Download in a terminal" (`curl -fOJ '…'`, "Saves the file under its original name."; for a protected link `curl -fOJ -u fyl '…'` with curl's password prompt as output and "curl asks for the password, then saves the file. The user name “fyl” is ignored.").
- **Files that can run code:** an amber notice with the warning triangle above Download, "**This file can run code on your computer.** fyl.at doesn't scan files or know who sent it. Open it only if you trust the sender."
- **Protected.**
  - The page shows "Password required" with "size · Name hidden until unlocked".
  - The label "Enter the password the sender gave you." sits directly above the field, which has show/hide. Then the *Unlock* button and "After 5 wrong tries, this link pauses for 15 minutes."
  - The field is focused only with a fine pointer.
  - **Wrong password:** the form posts to the page, so the field comes back empty (the page never keeps a typed password). The field steps in once from the left (8 px, 200 ms, no bounce), takes the focus with a fine pointer, and "Wrong password. 4 tries left." appears and is announced once. A password the server would refuse (outside 6 to 200 characters, control characters) isn't sent: "Passwords have 6 to 200 characters. Check what you typed."
  - **Paused:** a quiet field with a lock reading "Paused" and "Too many wrong tries. This link is paused for 15 minutes."
    - The disabled button counts down: "Try again in 14:57", tabular, never announced each second.
    - The 5-tries note is hidden.
    - At zero the page announces "You can enter the password again."
- **Unlocked:**
  - The lock tile becomes the file icon and the title becomes the name, in a cross-document view transition (`@view-transition {navigation: auto}`; groups `dlicon` and `dltitle`).
  - "Unlocked. Your download is starting." The download starts by itself; the button stays as a fallback.
- **Uploading.** A small drawing says what is where: the link stands, the file is on its way, your side is still empty.
  - "Uploading · 1.14 of 1.84 GB" and "about 6 min left" over a real line (`transform: scaleX`, 300 ms per poll), with no dead button.
  - "Keep this page open. The download starts by itself when the file is ready."
  - The terminal command uses `--retry 120` ("Waits for the upload to finish, then saves the file.").
  - When it finishes, the line is full and Download takes the status row's place.
- **Waiting for the sender** (stalled):
  - "Waiting for the sender · 0.78 of 1.84 GB" and "Paused", over a grey line.
  - "The sender may have closed their tab. The upload continues if they resume it within 24 hours. Keep this page open."
- **Encrypted** (`html[data-e2ee]`; `download.js` adds the state `key` and `data-key-error`).
  - **Address.** The key is read from the fragment once; the address becomes `/d/ID#KEY` (a crafted name or query in the path goes). The title stays "Encrypted file · fyl.at", every element and announcement with the decrypted name or the key (the terminal command; on the upload page the link, both values of the key block and the terminal command) has `translate="no"`, and the skip link moves focus without touching the fragment. A key sent in the path after `%23` is used, the address loses it, and a plain note says: "This key was sent to fyl.at in the address. For sensitive files, upload again and share the new link."
  - **Key missing:** the protected-card pattern with a key tile and "Key required", a drawing of a link whose last part, after the `#`, is empty, meta "size · Encrypted" (the file's own size, computed from the stored one).
    - "This link is missing its key. Paste the key the sender gave you." over a mono field (outside any form, no name, no autofill or spell check), then *Open file*.
    - Under it: "The key is the part of the link after #, which browsers don’t send to fyl.at." (the docs/E2EE.md §1 claim; a key sent after `%23` did reach fyl.at, and the note above may say so.)
    - The field takes the key, the whole link or an `AGE-SECRET-KEY-1…` identity, and the key is checked against the file's head and meta in the browser before any download request. A key that verified is kept in this tab's session storage, so a reload keeps working; it never goes into the address.
  - **Wrong key** (red field, the message under it): "This key doesn’t open this file. Check that you copied the whole link." Malformed: "This key is incomplete or damaged." Another file's link: "This link is for another file." The lead becomes "Paste the key or the whole link the sender gave you."
  - **Code didn't load** (a network blip while the page fetched its decryption code; never shown as a damaged file or a wrong key): the field goes, the red message reads "Couldn’t load the decryption code. Check your connection, then try again.", the lead "The link has its key, but this page couldn’t load what it needs to open the file." (without a key in the link: "This page couldn’t load what it needs to open the file."), and *Try again* (also on the password card) reloads the page: browsers keep a failed module load for the page's life. The key in the link survives the reload; a typed key is pasted again.
  - **Ready:**
    - The name, "size · type" and the amber warning, computed in the browser (the risky list adds pages, shortcuts and scripts for encrypted files).
    - Download is a button ("Download · 68.4 KB"), never a link to `/d/`, and starts only on a click, also after an early upload finishes. Under it: "Decrypted in your browser. fyl.at only stores the encrypted file."
    - The line under the card reads "fyl.at can’t check encrypted files or who sent them. Only open files you expected."
    - The terminal disclosure shows `fyl download '…#KEY'` once the key verified and `fyl download '…/d/ID'` before that, with "Needs the fyl tool, which [asks for the password, ][asks for the key, ]decrypts and saves the file. curl would get only encrypted data."
  - **Downloading:** the button looks off ("Decrypting…"; `aria-disabled`, so keyboard focus stays on it) over the status row and progress line of the uploading state: "Decrypting · 0.70 of 1.84 GB" and the percentage, then the info note "Keep this page open until the download finishes." The page decrypts, so leaving it asks first. Where the button goes (saved one-time, saved from memory, too large), focus moves to what replaces it.
  - **Saved:** the green ok-line "Decrypted and verified, saved by your browser as NAME." only after the last chunk verified and the browser closed the stream; the button reads "Download again" (gone for one-time links, which the page closes at once). Decrypted in memory (no service worker, at most 256 MiB): "Decrypted and verified: NAME." with *Save again*.
  - **Failed** (red message, an alert announced once; the button reads "Try again"): "The download failed, so the saved file is incomplete." followed by the reason: "The file is damaged or was changed. It can’t be decrypted safely.", "The file is incomplete.", "Download interrupted. Try again.", "The download was cancelled.", "Couldn’t load the decryption code. Check your connection, then try again." One-time links add "You can try again from this network for 15 minutes."
  - **Too large for this browser** (no streaming download, over 256 MiB, decided before any request): browsers other than Chromium save from memory until the browser matrix is measured (docs/E2EE.md §9.4), so the button goes and the note reads "This browser can save encrypted files of up to 256 MB. Use Download in a terminal below, or another browser." (iPhone and iPad: "Encrypted files over 256 MB can’t be saved on iPhone or iPad yet. Open the link on a computer.") In Chromium, when its download worker didn't start the download, the button stays as *Try again* and the note reads "Your browser didn’t start the download. Try again, or use Download in a terminal below."
  - **Password and encryption:** the password card, with the key block above the password field while the key is missing ("This link is missing its key. Paste the key the sender gave you, then the password."; *Open file* and the key note hidden, *Unlock* sends both). Without a key: "Paste the key first. The password alone doesn’t open the file." The page never navigates: the password goes as Basic to the info route and stays in page memory for the download; wrong tries and the pause look as for raw links.
  - **Still uploading:** as for raw links, with "Keep this page open. You can download the file once the upload is done."; when it finishes, the card changes in place.
  - **Can't be opened** (the gone layout, no line): "This file can’t be opened" / "The file is damaged or was changed. It can’t be decrypted safely. Ask the sender to upload it again."; "This file needs a newer fyl" / "It was made by a newer version of fyl. Open the link again later, or use the newest fyl tool."; from the server's unknown-mode rule, "This file needs a newer fyl.at" / "fyl.at can’t open this kind of file yet. Try the link again later." A raw file opened with a key in its link: "This link doesn’t fit the file" / "This link has a key, but the file isn’t encrypted. Ask the sender for the right link."
  - **Browser can't decrypt** (no WebCrypto X25519; the gone layout, no line, `data-platform`): "This browser can’t decrypt files" / "Update it or open the link in another browser, or use the fyl tool below." No key field (no key could work); the terminal disclosure stays, with the key from the link.
  - **Without JavaScript:** "This file is encrypted. Decrypting it needs JavaScript, or the fyl tool: `fyl download` with the link."
- **Gone.** Two halves of the page: the card on the left, on the right the picture of the cut connection: the file on one side, the recipient's field on the other, and the one Balken between them ending in a straight 96 px gap on the edge between the two (64 px on phones). It is the home page's scene, interrupted, so the page explains itself before it is read. On phones the card comes first and the picture follows on the same screen. The card is plain: the tile with the reason's icon, a plain title and a meta line under it ("fyl.at link · closed" for a link closed for good, "fyl.at link · paused" under review, "fyl.at link" where it may still work), the status in bold with a short note over an empty line (where the time left was), the next step in the text, and *Send your own file* as the wide primary button with the wordmark's arrow:

  | Reason | Title | Status · note | Text |
  | --- | --- | --- | --- |
  | expired | This link has expired | Expired · No time left · the file is gone | "Files on fyl.at are deleted when their link expires. Ask the sender for a new link." (The Worker doesn't send the closing time; once it does, "It closed on Fri 30 Oct at 09:40." can lead.) |
  | consumed | This link was used | Link used · Its one download has started | "It allowed one download, and that download has started. Ask the sender for a new link if you need the file again." |
  | deleted | The sender deleted this file | Deleted · The file is gone | "The link no longer works. Ask the sender for a new one." |
  | removed | This file was removed | Removed · Taken down after a report | "It broke the rules of fyl.at and can't be downloaded." |
  | quarantined | This file is under review | Under review · Paused until a person has checked it | "Someone reported it. It can't be downloaded until a person has checked it." |
  | busy | Too many requests | Busy · Try again in a minute | "Your network opened a lot of links in a short time. Wait a minute, then try again." |
  | missing | This link doesn't work | Not found · No file at this link | "It may be incomplete, or the file is gone. Check the link, or ask the sender for a new one." |

  Encrypted links add *Damaged*, *Newer format*, *Wrong link* and *Not supported here* (a browser that can't decrypt, which keeps the terminal with the key).

  Under the card of a closed link: "Files on fyl.at are temporary. They're deleted when their link closes." The sender's own view of a closed link (home page, `#manage`) uses the same tags and lines with the owner's titles ("This file was deleted", "This private link doesn't work", "Can't reach fyl.at") and the same picture inside the panel. There the recipient's half is neutral and the companion's Balken steps back, so the page still has one field and one Balken.

**Report form.**

- The title "Report a file" and its lead stand beside the form, as the privacy page's do beside its text.
- Fields: the link (prefilled from *Report this file*), seven categories as a two-column radio list without boxes (one column on phones), details, name and email, and the good-faith checkbox.
- Details have one counter against the maximum, "12 / 4,000" (red past 4,000), on the hint's line, and the minimum on its own line under it: "At least 20 characters" with a ring, which becomes a green tick once there are 20 (one counter, never "/ 20" first and then "/ 4,000"). Characters are counted as the server counts them (code points, trimmed).
- Name and email are required. "(optional)" appears only when *Child sexual abuse* is chosen, following DSA Art. 16(2)(c) and `report.js`.
- Errors appear on submit, next to their fields, with one alert: "Check the 5 marked fields." The first invalid field gets focus, and fixing a field clears its own error at once; the count follows without announcing each key.
- Details error: "Write at least 20 characters. You have 12."
- Cloudflare Turnstile, only when the Worker's `/config.js` hands the page a site key: the widget sits above *Send report*, as wide as the form (`flexible`, 65 px), `compact` where the form is under 300 px wide (phones), in the page's theme. *Send report* stays usable; a refused check shows the server's "Please confirm you are human and send again." in the form's error line, and the widget starts a new check after every answer. If the widget can't load: "The check didn't load. Reload the page, or allow challenges.cloudflare.com." under it. Only `/report` allows `challenges.cloudflare.com` in its CSP.
- Success, on the form's own columns (the heading on the left, the rest on the right): "Report received", the case number in a field joined to a *Copy* button, "Your case number. Mention it if you write to us about this report.", and "A person will check the file. It may be paused while we look, and it's removed if it breaks the law. If you gave an email address, we may write to you about this case." For a file that closed already: "The file is no longer available for download, but your report is on record. …"

**Terminal.**

- Every terminal is one component, `.tw`: real commands with their real output, each with a `$`, its copy button and its output under it in mono, marked with `↳`. One text column per terminal (`--tw-x`, 24 px, 16 on phones): titles, leads, `# comments`, notes, prompts and arrows start on it, and the output text starts where the command text does (the column, one prompt character, the 10 px gap).
- **One look for every command**, on the home page, in the CLI dialog, on the download page and in the dashboard: a dark line as in a terminal, its parts told apart by colour and weight (`.cmd` the program in 500, `.flag`, `.str` a file or link, `.op` a pipe; `commandHTML()` in `app.js`), and the copy button as a cell of its own that closes the line. What the command prints stands under it on the page's surface.
- Only the companion's head (112 px) is the brand's field, so the page keeps one small green area. The field redefines the tokens it uses (`--ink`, `--ink-2`, `--ink-3`, `--accent-ink`, `--line`, `--well`, `--sel`), so buttons, flags, selection and focus read on it whatever the theme.
- **Companion**: the title "Made for cli, too.", the Balken where the headline's line comes in, "Install once. Send files straight from your terminal.", then the install and upload commands with their real output ("Installed fyl to /usr/local/bin"; the printed link, or with `--password` the prompt "Password (press Enter to generate one):" and "Password: …"). There is no `fyl rm` sample in it. "This file in a terminal" joins it under a rule once the link exists (the recipient's `curl`, or for an encrypted file `fyl download '…/d/ID'` without the key, which asks for it, under "For recipients who use the fyl tool, which decrypts, and to delete it later.", so the companion never shows the key; and, on the receipt, `fyl rm`), and *All CLI options ↗* closes it. In one column the head carries the overline "bash — fyl".
- The upload command follows the chosen options (`--expires 3d --once --password --encrypt`) token by token: a flag that appears is added, one that goes is removed, and a changed value (`--expires 3d` to `7d`) is rewritten in place. Nothing else is redrawn, so nothing blinks. A flag fades in only the first time it appears; when it comes back (passing through the default 1 day, which has no flag, or after a briefly invalid custom value) it is simply there again. When a flag makes the command wrap onto a second line (the first `--expires`) or the password lines join its output, the section eases to its new height (`resize()`) instead of pushing the page at once; a new file's command just changes, inside the file card's morph.
- **CLI dialog** ("All CLI options", *CLI* in the header): the heading, the one-line intro and the tabs (Install, Upload, Download, Delete; the 4 px bar under the active one) stay in theme colours. The window under them has the overline "bash — fyl", `# comments` in mono, the command lines with their output, and the tab's note at the bottom under a rule ("Deleted archive.zip." is the Delete tab's output). Every tab's panel sits in the same grid cell and the hidden ones keep their space (`visibility: hidden`), so the window is as tall as the tallest tab at every width and switching tabs never changes the dialog's height; shorter tabs keep their note at the bottom.
- **Download page**: "Download in a terminal" stays a disclosure in the card; opened, it shows a framed window with the overline "bash", the command row, curl's real output where there is one, and the hint under it (the card's head is this page's field). It eases open and shut like the upload page's reveals in every browser (download.js runs the height, since only Chromium can ease a `<details>` to its auto height in CSS): the cell fades and slides 8 px, a click on the way turns it around, and it stays open until the closing ease ends; reduced motion toggles at once.
- Commands that carry a link may break after `/ _ - .` in the link (flags stay whole), and the link's last 8 characters stay together with the closing quote.

### Motion

Motion follows the guide's axes: horizontal and vertical, in steps of 8 px, with a precise start and a calm stop. One curve, three durations.

| Token | Value | Use |
| --- | --- | --- |
| `--ease-out` | `cubic-bezier(.2, 0, 0, 1)` | everything |
| `linear` | | the progress fill |
| `--d-hover`, `--d-swap` | 100 ms | hover colour, label and icon swaps |
| `--d-fill` | 100 ms linear | the meter, per update |
| `--d-base` | 200 ms | an option's bar and the options block's edge, the toast, the drawing of the tick, menus and dialogs closing |
| `--d-close` | 200 ms | reveals and heights closing |
| `--d-slide` | 300 ms | the expiry marker gliding, menus opening, receipt sections (40 ms stagger) |
| `--d-reveal` | 300 ms | reveals opening: custom expiry, option sections, QR code, the key block; a block easing to a new height (`.sizing`, `resize()` in `app.js`): the panel from Upload to the link, back to the start and as the receipt enters, the terminal when its command wraps; the link field and its actions arriving (the actions 40 ms later) |
| `--d-morph` | 300 ms | view transitions: file chosen, Upload to link, back to start, unlock |
| `--d-sheet` | 300 ms in, 200 ms out | dialogs, on phones as a sheet |
| (pulse) | 1200 ms, alternating | the placeholders and the link field's bar while the link is being created (opacity 1 to .55) |

Every duration is written as `calc(Xms * var(--slow))`, so setting `--slow: 4` on `:root` slows everything down for review.

- **The Balken** grows once from the left when the page loads (300 ms after a 200 ms pause) and then stands still. On the download page of a file still uploading it is only a short stub; it grows to its length when the file is there.
- **Menus** are cut open from the edge at their trigger (`clip-path`, a hard edge instead of a crossfade); `theme.js` sets the side.
- **Dialogs** are the only thing that scales, .96 to 1.
- **Buttons** answer a press with colour, not with size.

The view transitions:

- They are used only for changes that happen once per task.
- **Only what morphs is captured.** The named groups are `linkobj` (`#create-button`, `#lo`), `filecard` (`#dropzone`, `#chosen-file`), and on the download page `dlicon` and `dltitle`. The page itself is not (`:root{view-transition-name:none}`), and the transition's layer lets clicks through (`::view-transition{pointer-events:none}`). Both rules are needed: while a transition runs, the browser sends every click on a captured part, and on what lies under the layer, to the document element, so an option clicked in the 300 ms after choosing a file was lost.
- *Upload and get link* belongs to `linkobj` only in the morph between it and the link object (`data-linking`, set by `morph()` in `app.js`), so it takes clicks as soon as a file is chosen. The chosen file's own row (choose another, remove) takes none until it has arrived.
- Because the page takes clicks from the first frame, a double click would undo itself: *Cancel upload* lies where *Upload and get link* was, and the other way round. For 600 ms after one took the other's place, neither takes a click (`unlessSwapped()` in `app.js`).
- The rest of the page switches at once and stays live, so the transitions inside it (the Upload label, a reveal, the panel's height) still play and nothing blinks. The link object's old picture fades out in 100 ms, the new one in over 200 ms after 60 ms.
- The download page opts in to cross-document transitions for the unlock reload only; a link to another page skips the transition (`pageswap`).

What never moves:

- data (countdowns, percentages);
- the page on load, apart from the Balken;
- rows in recent uploads;
- changes made from the keyboard (arrow keys, menus opened from the keyboard);
- the theme change (`html.theme-change` switches transitions off for two frames);
- hover (a colour changes; only the arrow after *All CLI options* steps 4 px to the right).

Hover styles exist only inside `(hover: hover) and (pointer: fine)`.

**Reduced motion** is written under `@media (prefers-reduced-motion: reduce)`.

- Kept: opacity and colour fades (≤ 150 ms), the progress fill, the red error border, the link field and actions arriving as a 150 ms fade, and view transitions as 150 ms crossfades of the named groups with no delay and no morph (the rest of the page switches at once, as always). Dialogs and the phone sheet fade.
- Removed: travel and scale, the growing Balken, the gliding marker, menus opening (they are simply there), the wrong password's step, the reveal settle, the tick drawing, new-flag fades, the placeholders' and the link bar's pulse, height easing (panel and terminal) and smooth scrolling (`html` scrolls smoothly only under `no-preference`).
- One script asks about reduced motion: `resize()` in `app.js` sets no eased height under it. Everything else is in the CSS.

### Language menu

- Every page's footer ends with a quiet button: a globe icon (16 px) and the current language's own name ("Deutsch"), `aria-label` "Language: Deutsch" in that language. On the download page it sits next to the theme button.
- It opens a popover exactly like the theme menu (same `.menu`, placement, opening from the trigger's edge, keyboard handling by `theme.js`). Each item is a link (`<a class="menu-item" role="menuitemradio">`) to the same page in that language, with the language code in mono capitals where the theme menu has its icon, the native name, and the check on the current one. No cookie remembers the choice; the address is the choice.
- Download links keep their address: their menu links to `?lang=<code>`, and `download.js` carries the fragment (an encrypted link's key) along.
- A translated privacy page has one note on the well colour under the lead that the English version is binding, with a link to it.

## Admin dashboard

The operator's dashboard on `admin.fyl.at` (`dist/admin/`) uses the site's stylesheet, tokens, header, footer and theme menu (light, dark, system). It is product UI in the guide's sense: ground, hairlines and one accent, no colour field and no Balken; figures lead by size and weight. `admin.css` adds only its layout (its class names must not collide with the site's: the funnel's are `funnel-steps` and `fstep`, because `styles.css` already numbers `.steps`). The page is 1152 px wide like the site, 1440 px from 1600 px on. Values from visitors (referrers, campaign tags) are inserted as text only.

**Panels and cells.** What belongs together is one panel whose cells share hairlines, under a mono overline that names the group (*Over time*, *Product mix* and so on), not a page of separate cards. Before the first answer every panel stands there with its labels and a dash, so nothing jumps when the numbers arrive.

**Order.** What needs acting on comes before traffic: the title row with the range, a **status strip**, the notice, the totals, the funnel, the charts, the product mix, the audience lists, the billing panel, readiness and open reports, Events. The range is drawn and marked like the expiry control.

**Status strip.** One line of small text under the title (it wraps on a phone), a 48 px link with an icon: readiness, uploads accepted or paused, E2EE, open reports with the most urgent priority, overdue cleanups, the last 24 hours' problem counters and the live version, joined by " · ". All well, it is quiet: the ready tint with a tick; once something needs a look it takes the notice's amber tint with the triangle, and the parts that need it are set in weight 600, so the state never depends on colour alone. While readiness has something to act on, the readiness and open-reports panels move up under the strip (moved in the DOM, so reading and tab order follow); otherwise they stay above Events.

**Totals.** Five in a row: four totals of the range and *Storage in use*, a figure of now (its note ends "· now", "· sample" on the local dashboard), whose 44 px info button opens a popover (the menus' surface, placed by `theme.js`) saying what it counts. The Page views total, chart and audience lists count browsers that named a language; the total's note names the automated views beside them ("+358 automated (other 168 · curl 147 · scripts 52 · bots 43)"), notes wrap rather than being cut, and the Uploads note gives the median and the web's and the CLI's share of the uploads with a recorded client ("median 1 MB · web 62 % · CLI 29 %"), not the average.

**Funnel.** *From visit to download* is five figures along one straight hairline with a square where each step starts, the same idea as the headline's line, each with the step's rate ("31 % of home page views"). Three to a row up to 1000 px, two on a phone.

**Charts.**

- Each is one series of square bars in `--bar` (11.94 : 1 / 10.19 : 1 on the panel) on whole pixels, with a hairline grid and an ink baseline. While one bar is read, the others step back to a solid quieter tone (`--mute`).
- The readout under it follows the pointer (also a tap, mapped through the SVG's scale; a tapped value stays until the next tap, since lifting a finger also fires `pointerleave`), and the same values stand in a table behind *Show as table*, so nothing depends on colour or hover alone.
- Charts show whole buckets in Vienna time (captions say so). The bucket still running is drawn hollow, so its form says it and not a shade, and it reads as "… so far".
- Buckets before their kind was counted (page views, uploads and downloads each have their own start) share one band labelled "not counted yet" (left out of the "most on" readout; the totals then say "since 31 Oct", the Page views total before its automated views, and the product-mix and downloads lists add it to their base line). An empty byte axis reads 0 to 1 KB, never "1 bytes".

**Ranked lists.**

- A row is the name, the count and its share over the functional 4 px bar, whose length is that share of the list's base (not of the largest entry, so a bar never reads fuller than its percentage and lists compare). Each list names its base under its title ("of 203 browser page views"). What a row says besides ("2 % of GB-days") stands on a line of its own under the count, so the name keeps its room; a name too long for one line ends in an ellipsis and its title has it whole.
- Where entries overlap (Upload options: an upload can have a password and one download), each share stands alone and the base says "options combine".
- Each shows at most 5 rows, the first ones then a muted "N more" row (no bar; muted rows of what a list leaves out count toward the 5), and a 44 px *Show all N* (*Show top 20* when the server cut more) at the foot that opens the whole list in the short list's place, scrolling within about the same height, with *Show less* staying at the foot.
- Shares use largest-remainder rounding, so they add up to 100, with "<1" and ">99" at the ends. Devices and Languages end with a muted "Unknown device" / "No language" row, Referrers with "fyl.at's own pages" (counted in the funnel instead), and Closed links by reason and Downloads per transfer with "Not recorded (older)" (written before the field existed; Downloads per transfer's base is every transfer closed in the range), so each adds up to its base.
- Lists side by side are as tall as the tallest, rows start at the top, and an empty one keeps the size with "Nothing in this range". Each section holds eight (the product mix and the audience lists, *Downloads by client* among the first), in four columns, two below 1100 px and one below 560 px, so rows are always full.
- A product-mix row (how transfers ended, downloads per transfer, lifetimes, upload sizes, uploads by client, upload options, CLI downloads) works the same; buckets that have an order (sizes, downloads per transfer) keep it instead of being ranked, and a row's bar always measures what its first share does.

**This billing cycle** is a full-width panel of its own, not a total, because it doesn't follow the range: the period and day, the estimate as one figure ("About **$5.00** so far (estimate)", with "on pace for …"), the meters grouped by product as the ranked lists draw them (name, used / included, the bar as the share of the allowance), dollars only where a meter went above its allowance (its amount then in weight 600; no colour of its own; a meter's row may show a third decimal, the line under the total is in cents like the total), the short amounts ("10M") hidden from screen readers, which hear them in full ("10,000,000 requests"), R2's daily storage peaks as small bars without an axis, *Open billing* as a secondary button that opens Cloudflare in a new tab, and two meta lines on what the estimate is and leaves out. Under the Workers meters, "fyl-at, last 24 hours" with its errors and outcomes ("0 errors in 4,321 requests (client went away 7)"; weight 600 once an error is counted; left out when the estimate has no such answer).

**Readiness and open reports** show what `npm run admin` prints: the overline "bash — fyl admin", the command on the same dark line as every other command, its output in mono behind the prompt (readiness with `Uploads: accepted | PAUSED`, `E2EE` and the report queue line). A line that needs a look stands in the error tone with the error's square in front. Each case offers its `npm run admin -- decide` command with a decision picker and Copy.

**Events** draws only groups with something to count, each health group with one meta sentence on what a non-zero value means, names the empty groups in one line below, and keeps every counter in a closed *All counters* table.

## Accessibility rules

- **Contrast.** Every text pair in the colour table is at least 4.5 : 1 in both themes. Field borders, the bar of what is chosen and every line that carries meaning (progress, lifetime, paused, closed) are at least 3 : 1. Words always name what a line shows.
- **Targets.** At least 44 px: the theme button, wordmark, the option toggles, *Why?* under encryption (its target drawn by `::after`), *Make a new password*, *Change*, *Manage*, *Forget*, every *Copy* (the icon copy buttons in the terminal, the link field and the key block too), the key line "Even safer: send the key separately", the CLI tabs, the footer links, *Report this file*, every icon button, toast actions.
- **Focus.** The ring is 2 px `--accent-ink`, 2 px away, also around text fields and outside the drop zone's own edge; the expiry control draws it around the whole control, a menu's items inside their edge.
- **Keyboard.**
  - Native buttons, radios and dialogs.
  - Arrow keys work in the expiry control and in menus; Escape and light dismiss come from the Popover API.
  - `aria-expanded` is set on menu triggers. Focus goes to the first item when a menu opens from the keyboard, and back to the trigger when it closes.
  - After the Upload morph, focus is on *Copy link* (on the panel's heading until the link arrives). After Cancel and *Change options*, on Upload. After *Send another file* and after removing the chosen file, on the picker. After *Forget this device*, on the picker. After a failure, on *Upload again*. After unlocking, the download starts by itself.
  - A skip link is on every page.
- **Screen readers.**
  - One polite live region announces (a second one inside the CLI dialog does while it is open, because the page behind a dialog is inert): file chosen, upload started or resumed, upload paused, upload complete, each copy, cancel, every toast message, the end of a password pause, and a closed link. A wrong password is said once, by the message the field is described by (itself a live region).
  - A swapped label (Copy / Copied, the headings, the chip) hides its other half with `visibility: hidden` once it has faded, so accessible names hold only the shown one. The drag layer's text and the sr-only "Upload a file" heading are hidden whenever they don't apply.
  - On phones the page heading stays for screen readers (visually hidden) once the upload starts.
  - While a management link loads, the panel reads "Loading your link…" and is `aria-busy`.
  - The report form's error count is an alert only when the form is sent; while fields are fixed it updates quietly.
  - Countdowns and the time left are never live.
  - Progress uses `role="progressbar"`. The meter is a `role="group"` named "Upload progress" or "Time left".
  - Option toggles are native checkboxes (no `role="switch"`), each described by its section's description and controlling that section.
  - A disabled button's accessible name is its reason.
  - Middle-truncated names (recent uploads) keep their full text in the DOM and in `title`. The link field and the key block cut their values in the DOM itself and have no `title`, so no whole key reaches the screen or a tooltip; their copy buttons and the copy menu copy the whole value.
- **Touch.**
  - "Choose a file" wording on touch screens.
  - Password and key fields are focused automatically only with a fine pointer, so the phone keyboard doesn't cover the card.
  - Inputs are 16 px, mono ones too.
  - The docked Upload undocks while the keyboard is open.
- **High contrast.** In forced colours the drawings keep their outlines, bars take `Highlight`, and what is chosen keeps a `Highlight` border.
- **Content security.** No external fonts, scripts, styles or images. There are no inline style attributes: dynamic values such as the lines' `--v`, the side a menu opens from (`--cut`) and the expiry marker's size and position are set through the CSSOM (`element.style.setProperty`). There are no inline handlers.
- **Content rules.** No customer sign-up, invented statistics or decorative dashboard widgets.
