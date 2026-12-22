// Renders the link-preview pictures: dist/og/<lang>.jpg (1200×630, content in the centre 630 px for square crops; og:image of
// the home, privacy and report pages, from scripts/og-image.html with the og.* strings of i18n/<lang>.json) and
// dist/apple-touch-icon.png (180×180, from dist/favicon.svg). The pictures are committed; run this after changing the
// template, the icon or the strings, then scripts/build_i18n.mjs, since the pages name each picture with a hash of its bytes.
// Playwright is not a dependency of fyl: point FYL_PLAYWRIGHT at an installed copy's package folder, e.g.
//   npx -y playwright@1.56.1 install chromium && FYL_PLAYWRIGHT="$(npm root -g)/playwright" node scripts/og_images.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { deflateSync } from 'node:zlib';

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
// The pictures of file links, from scripts/og-file.html: one for a file without an extension, one with a lock, and for all
// others the blank scene and the letters as pixels, dist/og/type.bin, from which src/picture.ts builds the PNG of any
// extension (its format is described there).
await page.goto(pathToFileURL(root + 'scripts/og-file.html').href);
for (const name of ['file', 'locked']) {
  await page.evaluate(name => { for (const [id, of] of [['lines', 'file'], ['lock', 'locked']]) document.getElementById(id).toggleAttribute('hidden', name !== of); }, name);
  await page.screenshot({ path: `${root}dist/og/${name}.png` });
}
await page.evaluate(() => { for (const id of ['lines', 'lock']) document.getElementById(id).toggleAttribute('hidden', true); });
const scene = (await page.screenshot()).toString('base64');
const { head, pixels } = await page.evaluate(async scene => {
  const RAMP = 32, PAPER = [255, 255, 255], INK = [18, 26, 23], palette = Array.from({ length: RAMP }, (_, step) => PAPER.map((from, part) => Math.round(from + (INK[part] - from) * step / (RAMP - 1))));
  const known = new Map(palette.map((colour, index) => [colour.join(), index]));
  const image = new Image(); image.src = 'data:image/png;base64,' + scene; await image.decode();
  const canvas = new OffscreenCanvas(image.width, image.height), context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0);
  const colours = context.getImageData(0, 0, image.width, image.height).data, pixels = [];
  for (let at = 0; at < colours.length; at += 4) {
    const colour = [colours[at], colours[at + 1], colours[at + 2]], key = colour.join();
    // Edge pixels a hair apart share a palette entry: a PNG palette holds 256.
    if (!known.has(key)) {
      const near = palette.findIndex(other => other.every((part, index) => Math.abs(part - colour[index]) <= 3));
      known.set(key, near < 0 ? palette.push(colour) - 1 : near);
    }
    pixels.push(known.get(key));
  }
  if (palette.length > 256) throw new Error('The scene has more than 256 colours.');
  await document.fonts.load('700 120px Archivo');
  const sizes = [120, 108, 96, 86, 76, 68, 60, 52, 46, 40, 34, 28, 24].map(size => {
    const pad = 3, height = Math.ceil(size * .75) + 4, glyphs = {}, pen = new OffscreenCanvas(size * 2, height).getContext('2d', { willReadFrequently: true });
    pen.font = `700 ${size}px Archivo`; pen.fontKerning = 'none';
    // The cap height, centred in the cell: letters and figures are all this high.
    const caps = pen.measureText('H').actualBoundingBoxAscent, baseline = Math.round((height + caps) / 2);
    for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789') {
      const advance = pen.measureText(letter).width, width = Math.ceil(advance) + 2 * pad;
      pen.clearRect(0, 0, size * 2, height); pen.fillText(letter, pad, baseline);
      const alpha = pen.getImageData(0, 0, width, height).data;
      glyphs[letter] = { width, advance: Math.round((advance - size * .03) * 100) / 100, at: pixels.length };
      for (let at = 3; at < alpha.length; at += 4) pixels.push(Math.round(alpha[at] / 255 * (RAMP - 1)));
    }
    return { height, pad, glyphs };
  });
  const box = document.getElementById('ext').getBoundingClientRect();
  const head = { width: image.width, height: image.height, palette: palette.flat().map(part => part.toString(16).padStart(2, '0')).join(''), ramp: RAMP, x: box.x + box.width / 2, y: box.y + box.height / 2, fit: 208, sizes };
  let text = ''; for (let at = 0; at < pixels.length; at += 8192) text += String.fromCharCode(...pixels.slice(at, at + 8192));
  return { head, pixels: btoa(text) };
}, scene);
const json = Buffer.from(JSON.stringify(head)), length = Buffer.alloc(4); length.writeUInt32LE(json.length);
writeFileSync(root + 'dist/og/type.bin', deflateSync(Buffer.concat([length, json, Buffer.from(pixels, 'base64')]), { level: 9 }));
console.log('Rendered dist/og/file.png, dist/og/locked.png and dist/og/type.bin');
const icon = await browser.newPage({ viewport: { width: 180, height: 180 } });
// Inline, so the page needs no file access; full-bleed without the favicon's corners, since the platforms round the
// icon themselves. The mark stands at 160 px, five pixels to one unit of the favicon, so its edges stay sharp.
const favicon = readFileSync(root + 'dist/favicon.svg', 'utf8'), ground = favicon.match(/<rect width="32" height="32"(?: rx="\d+")? fill="(#[0-9A-Fa-f]{6})"\/>/);
if (!ground) { console.error('dist/favicon.svg has no 32×32 ground to take the touch icon from.'); process.exit(1); }
await icon.setContent(`<style>html,body{margin:0;background:${ground[1]}}svg{position:absolute;left:10px;top:10px}</style>${favicon.replace(ground[0], '').replace('<svg ', '<svg width="160" height="160" ')}`);
await icon.screenshot({ path: `${root}dist/apple-touch-icon.png` });
console.log('Rendered dist/apple-touch-icon.png');
await browser.close();
