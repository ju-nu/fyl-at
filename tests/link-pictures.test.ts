import { SELF } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { TYPES, pictureOf } from '../src/shared';

// The ready-made pictures of file links (scripts/og_images.mjs): a new extension in TYPES needs its picture rendered.
describe('link pictures of file types', () => {
  it('has a PNG for every known extension, for any other file and for a locked link', async () => {
    for (const name of [...TYPES.keys(), 'file', 'locked']) {
      const response = await SELF.fetch(`https://fyl.at/og/file/${name}.png`), bytes = new Uint8Array(await response.arrayBuffer());
      expect([response.status, response.headers.get('Content-Type'), ...bytes.slice(1, 4)], name).toEqual([200, 'image/png', 0x50, 0x4e, 0x47]);
    }
  });

  it('takes the picture from the last extension only, and the plain sheet for one it does not know', () => {
    expect(['a.ZIP', 'report.pdf', 'archive.tar.gz', 'notes.xyz', 'README', 'evil.zip/../../x', 'a.locked', 'a.file'].map(pictureOf))
      .toEqual(['zip', 'pdf', 'gz', 'file', 'file', 'file', 'file', 'file']);
  });
});
