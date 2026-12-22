import { env, SELF } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { typePicture } from '../src/picture';
import { pictureOf } from '../src/shared';

// The pictures of file links: /og/file/<extension>.png, drawn by the Worker (src/picture.ts) from dist/og/type.bin.
const WIDTH = 1200, HEIGHT = 630;
/** Checks a PNG's signature, chunks and checksums, and gives its rows of palette indices and its palette. */
async function read(png: Uint8Array<ArrayBuffer>) {
  expect([...png.slice(0, 8)]).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const view = new DataView(png.buffer, png.byteOffset), chunks: Record<string, Uint8Array<ArrayBuffer>> = {};
  let at = 8;
  while (at < png.length) {
    const length = view.getUint32(at), type = String.fromCharCode(...png.slice(at + 4, at + 8));
    let crc = 0xffffffff;
    for (const byte of png.slice(at + 4, at + 8 + length)) { crc ^= byte; for (let bit = 0; bit < 8; bit++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1; }
    expect(view.getUint32(at + 8 + length), type).toBe(~crc >>> 0);
    chunks[type] = png.slice(at + 8, at + 8 + length); at += 12 + length;
  }
  expect(Object.keys(chunks)).toEqual(['IHDR', 'PLTE', 'IDAT', 'IEND']);
  const head = new DataView(chunks.IHDR.buffer);
  expect([head.getUint32(0), head.getUint32(4), ...chunks.IHDR.slice(8)]).toEqual([WIDTH, HEIGHT, 8, 3, 0, 0, 0]);
  const rows = new Uint8Array(await new Response(new Blob([chunks.IDAT]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
  expect(rows.length).toBe((WIDTH + 1) * HEIGHT);
  return { rows, palette: chunks.PLTE };
}
const picture = (extension: string) => typePicture(extension, () => env.ASSETS.fetch(new Request('https://fyl.at/og/type.bin')));
/** The columns that differ between two pictures, and how many pixels do. */
function changed(one: Uint8Array, other: Uint8Array) {
  let left = WIDTH, right = -1, top = HEIGHT, bottom = -1, count = 0;
  for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) if (one[y * (WIDTH + 1) + 1 + x] !== other[y * (WIDTH + 1) + 1 + x]) {
    left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y); count++;
  }
  return { left, right, top, bottom, count };
}

describe('link pictures of file types', () => {
  it('sets every extension on the sheet, inside its edges and centred, and nothing else', async () => {
    // "1" and "i" are the narrowest, ten W the widest text there can be.
    const { rows: blank } = await read(await picture(''));
    for (const extension of ['zip', 'pdf', 'docx', 'numbers', 'appimage', '7z', '1', 'i', 'wwwwwwwwww', 'm4m4m4m4m4']) {
      const { rows } = await read(await picture(extension)), at = changed(blank, rows);
      expect(at.count, extension).toBeGreaterThan(200);
      // The sheet's inner edges are x 304 and 560, its line for text y 312.
      expect(at.left, extension).toBeGreaterThan(308); expect(at.right, extension).toBeLessThan(556);
      expect(Math.abs((at.left + at.right) / 2 - 432), extension).toBeLessThanOrEqual(8);
      expect(Math.abs((at.top + at.bottom) / 2 - 312), extension).toBeLessThanOrEqual(4);
    }
  });

  it('serves them to GET and HEAD as PNG for a day, and nothing for another path', async () => {
    const get = await SELF.fetch('https://fyl.at/og/file/blend.png'), bytes = new Uint8Array(await get.arrayBuffer());
    expect([get.status, get.headers.get('Content-Type'), get.headers.get('Cache-Control'), get.headers.get('X-Content-Type-Options')]).toEqual([200, 'image/png', 'public, max-age=86400', 'nosniff']);
    await read(bytes);
    const head = await SELF.fetch('https://fyl.at/og/file/blend.png', { method: 'HEAD' });
    expect([head.status, head.headers.get('Content-Length'), (await head.arrayBuffer()).byteLength]).toEqual([200, String(bytes.length), 0]);
    expect((await SELF.fetch('https://fyl.at/og/file/blend.png', { method: 'POST' }).then(async response => { await response.text(); return response; })).status).toBe(405);
    for (const path of ['/og/file/.png', '/og/file/ZIP.png', '/og/file/elevenchars.png', '/og/file/a-b.png', '/og/file/%3Cb%3E.png', '/og/file/zip.svg', '/og/file/a/b.png']) {
      const response = await SELF.fetch('https://fyl.at' + path); await response.arrayBuffer();
      expect(response.status, path).toBe(404);
    }
    for (const path of ['/og/file.png', '/og/locked.png']) {
      const response = await SELF.fetch('https://fyl.at' + path); await response.arrayBuffer();
      expect([response.status, response.headers.get('Content-Type')], path).toEqual([200, 'image/png']);
    }
  });

  it('names the picture by the last extension only', () => {
    expect(['a.ZIP', 'archive.tar.gz', 'scene.blend', 'README', 'evil.zip/../../x', 'a.<b>', 'x.library-ms', 'a.elevenchars'].map(pictureOf))
      .toEqual(['/og/file/zip.png', '/og/file/gz.png', '/og/file/blend.png', '/og/file.png', '/og/file.png', '/og/file.png', '/og/file.png', '/og/file.png']);
  });
});
