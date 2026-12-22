// Renders the link-preview pictures: dist/og/<lang>.jpg (1200×630, content in the centre 630 px for square crops; og:image of
// the home, privacy and report pages, from scripts/og-image.html with the og.* strings of i18n/<lang>.json) and
// dist/apple-touch-icon.png (180×180, from dist/favicon.svg). The pictures are committed; run this after changing the
// template, the icon or the strings, then scripts/build_i18n.mjs, since the pages name each picture with a hash of its bytes.
// Playwright is not a dependency of fyl: point FYL_PLAYWRIGHT at an installed copy's package folder, e.g.
//   npx -y playwright@1.56.1 install chromium && FYL_PLAYWRIGHT="$(npm root -g)/playwright" node scripts/og_images.mjs
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildSync } from 'esbuild';

const root = fileURLToPath(new URL('..', import.meta.url));
const { chromium } = await import(process.env.FYL_PLAYWRIGHT ? pathToFileURL(process.env.FYL_PLAYWRIGHT + '/index.mjs').href : 'playwright')
  .catch(() => { console.error('Playwright not found: set FYL_PLAYWRIGHT to its package folder (see the top of this file).'); process.exit(1); });
const locales = JSON.parse(readFileSync(root + 'i18n/locales.json', 'utf8'));

// Greyscale smoothing: the coloured fringes of LCD text would stay in the picture when a chat scales it.
const browser = await chromium.launch({ args: ['--disable-lcd-text'] });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(pathToFileURL(root + 'scripts/og-image.html').href);
for (const { code } of locales) {
  const strings = JSON.parse(readFileSync(`${root}i18n/${code}.json`, 'utf8'));
  const problem = await page.evaluate(async strings => {
    const headline = document.getElementById('headline'), subline = document.getElementById('subline');
    headline.textContent = strings['og.headline'];
    // The two halves of the subline ("Expiring links," / "no account.") break after the comma only.
    subline.replaceChildren(...strings['og.subline'].split(/(?<=,) /).map(part => Object.assign(document.createElement('span'), { textContent: part })));
    await Promise.all(['700 96px Archivo', '400 48px Archivo'].map(font => document.fonts.load(font)));
    // A longer headline gets a smaller size until it fits the height of its box; a longer subline until it fits the
    // column. 45 px is the least that is still 12 px when a chat shows the picture 320 px wide.
    const fits = el => el.scrollWidth <= el.clientWidth && el.offsetHeight <= el.parentElement.clientHeight;
    const shrink = (el, largest, least, step) => {
      for (let size = largest; size >= least; size -= step) {
        el.style.fontSize = size + 'px';
        if (fits(el)) return true;
      }
      return false;
    };
    if (!shrink(headline, 96, 64, 2)) return 'og.headline';
    return shrink(subline, 48, 45, 1) ? '' : 'og.subline';
  }, strings);
  if (problem) { console.error(`${problem} of i18n/${code}.json is too long for the picture.`); process.exit(1); }
  // JPEG: chat apps know it best, and it stays far below the 300 KB some of them allow.
  await page.screenshot({ path: `${root}dist/og/${code}.jpg`, type: 'jpeg', quality: 92 });
  console.log(`Rendered dist/og/${code}.jpg`);
}
// The pictures of file links: one per extension the Worker knows (TYPES in src/shared.ts), one
// for every other file and one with a lock. PNG: few flat colours, so smaller and sharper than JPEG.
const shared = buildSync({ entryPoints: [root + 'src/shared.ts'], bundle: true, format: 'esm', write: false, external: ['cloudflare:*'] }).outputFiles[0].text;
const { TYPES } = await import('data:text/javascript;base64,' + Buffer.from(shared).toString('base64'));
await page.goto(pathToFileURL(root + 'scripts/og-file.html').href);
rmSync(root + 'dist/og/file', { recursive: true, force: true });
mkdirSync(root + 'dist/og/file');
for (const name of [...TYPES.keys(), 'file', 'locked']) {
  await page.evaluate(async name => {
    const label = ['file', 'locked'].includes(name) ? '' : name.toUpperCase(), box = document.getElementById('ext'), text = box.firstElementChild;
    text.textContent = label;
    document.getElementById('lines').toggleAttribute('hidden', name !== 'file');
    document.getElementById('lock').toggleAttribute('hidden', name !== 'locked');
    await document.fonts.load('700 120px Archivo');
    for (let size = 120; size >= 40; size -= 2) { box.style.fontSize = size + 'px'; if (text.offsetWidth <= 208) break; }
  }, name);
  await page.screenshot({ path: `${root}dist/og/file/${name}.png` });
}
console.log(`Rendered ${TYPES.size + 2} pictures in dist/og/file/`);
const icon = await browser.newPage({ viewport: { width: 180, height: 180 } });
// Inline, so the page needs no file access; full-bleed without the favicon's corners, since the platforms round the
// icon themselves. The mark stands at 160 px, five pixels to one unit of the favicon, so its edges stay sharp.
const favicon = readFileSync(root + 'dist/favicon.svg', 'utf8'), ground = favicon.match(/<rect width="32" height="32"(?: rx="\d+")? fill="(#[0-9A-Fa-f]{6})"\/>/);
if (!ground) { console.error('dist/favicon.svg has no 32×32 ground to take the touch icon from.'); process.exit(1); }
await icon.setContent(`<style>html,body{margin:0;background:${ground[1]}}svg{position:absolute;left:10px;top:10px}</style>${favicon.replace(ground[0], '').replace('<svg ', '<svg width="160" height="160" ')}`);
await icon.screenshot({ path: `${root}dist/apple-touch-icon.png` });
console.log('Rendered dist/apple-touch-icon.png');
await browser.close();
