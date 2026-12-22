/**
 * The link-preview picture of a file type, /og/file/<extension>.png: the blank scene of scripts/og-file.html with the
 * extension set on its sheet. Chat apps take no SVG and a Worker has no text renderer, so scripts/og_images.mjs draws the
 * scene and the letters once, in every size, into dist/og/type.bin, and this puts them together into an indexed PNG.
 *
 * type.bin is zlib data: a uint32 (little-endian) with the header's length, the header as JSON (Kit), then one byte per
 * pixel, a palette index: the scene, and after it every glyph of every size, row by row.
 */
interface Kit {
  width: number; height: number;
  /** RGB triples in hex. Indices 0 to `ramp` - 1 run from the sheet's white to the ink, so of two the higher is darker. */
  palette: string; ramp: number;
  /** Where the extension stands: its centre, the baseline's offset is part of each glyph's cell. */
  x: number; y: number; fit: number;
  /** Largest first. A cell is `height` high and has `pad` pixels of room on both sides of the glyph's advance. */
  sizes: { height: number; pad: number; glyphs: Record<string, { width: number; advance: number; at: number }> }[];
}
const pipe = async (bytes: Uint8Array<ArrayBuffer>, stream: CompressionStream | DecompressionStream) =>
  new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

let kit: Promise<{ head: Kit; pixels: Uint8Array }> | undefined;
async function load(file: () => Promise<Response>) {
  const response = await file();
  if (!response.ok) throw new Error('dist/og/type.bin is missing');
  const data = await pipe(new Uint8Array(await response.arrayBuffer()), new DecompressionStream('deflate'));
  const length = new DataView(data.buffer).getUint32(0, true);
  return { head: JSON.parse(new TextDecoder().decode(data.subarray(4, 4 + length))) as Kit, pixels: data.subarray(4 + length) };
}

const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let bit = 0; bit < 8; bit++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
function chunk(type: string, data: Uint8Array) {
  const out = new Uint8Array(data.length + 12), view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  for (let index = 0; index < 4; index++) out[4 + index] = type.charCodeAt(index);
  out.set(data, 8);
  let crc = 0xffffffff;
  for (let index = 4; index < data.length + 8; index++) crc = CRC[(crc ^ out[index]) & 255] ^ (crc >>> 8);
  view.setUint32(data.length + 8, ~crc >>> 0);
  return out;
}

/** The PNG for an extension of 1 to 10 letters a-z and digits. `file` fetches type.bin, once per isolate. */
export async function typePicture(extension: string, file: () => Promise<Response>): Promise<Uint8Array<ArrayBuffer>> {
  kit ??= load(file);
  const { head, pixels } = await kit.catch(error => { kit = undefined; throw error; });
  const { width, height } = head, letters = [...extension.toUpperCase()];
  const long = (size: Kit['sizes'][number]) => letters.reduce((sum, letter) => sum + size.glyphs[letter].advance, 0);
  const size = head.sizes.find(candidate => long(candidate) <= head.fit) || head.sizes[head.sizes.length - 1];
  // PNG rows: a filter byte (0, none), then the pixels.
  const rows = new Uint8Array((width + 1) * height);
  for (let y = 0; y < height; y++) rows.set(pixels.subarray(y * width, (y + 1) * width), y * (width + 1) + 1);
  let pen = head.x - long(size) / 2;
  const top = Math.round(head.y - size.height / 2);
  for (const letter of letters) {
    const glyph = size.glyphs[letter], left = Math.round(pen) - size.pad;
    for (let y = 0; y < size.height; y++) for (let x = 0; x < glyph.width; x++) {
      const ink = pixels[glyph.at + y * glyph.width + x], spot = (top + y) * (width + 1) + 1 + left + x;
      if (ink > rows[spot]) rows[spot] = ink;
    }
    pen += glyph.advance;
  }
  const header = new Uint8Array(13), view = new DataView(header.buffer);
  view.setUint32(0, width); view.setUint32(4, height); header.set([8, 3, 0, 0, 0], 8);
  const parts = [Uint8Array.of(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a), chunk('IHDR', header),
    chunk('PLTE', Uint8Array.from(head.palette.match(/../g) || [], pair => parseInt(pair, 16))),
    chunk('IDAT', await pipe(rows, new CompressionStream('deflate'))), chunk('IEND', new Uint8Array())];
  const png = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) { png.set(part, at); at += part.length; }
  return png;
}
