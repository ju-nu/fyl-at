import { env } from 'cloudflare:workers';
import { describe, expect, it } from 'vitest';
import { call, useNetworkPrefix } from './helpers';

useNetworkPrefix('198.18.31.');

// The tagline is "Fyl for now." and the brand is Fyl; the domain fyl.at and the command fyl stay lowercase.
describe('brand copy', () => {
  it('says "Fyl for now." in the home title, preview title and headline and in every footer, and "Fyls" nowhere', async () => {
    const home = await (await call('/en/')).text();
    expect(home).toContain('<title>fyl.at — Share files up to 50 GB · Fyl for now.</title>');
    expect(home).toContain('<meta property="og:title" content="fyl.at — Share files up to 50 GB · Fyl for now.">');
    expect(home).toContain('<h1 id="page-heading">Fyl for <span class="now">now.</span></h1>');
    for (const path of ['/', '/report', '/privacy', '/download']) {
      const page = path === '/' ? home : await (await call(path)).text();
      expect(page, path).toContain('<span class="footer-brand"><b>fyl.at</b> · Fyl for now.</span>');
      expect(page, path).not.toMatch(/Fyls/);
    }
  });
});

// The palette of the YUTT brand guide 1.3.2 (DESIGN.md): the only colours the stylesheets may use, in upper case.
const PALETTE = ('013F32 121A17 FCFCFB E7FE25 001B14 262A28 434A47 5D6561 9DA5A1 D3D9D6 EDF0EE FFFFFF 002A21 0E4C3E 3A6B5D 7ED3B7 DCEDEC A9C9BE '
  + '286E22 E3F2DA 4CC985 985300 FCEBD0 F5A524 C42B1C FBE3DF FF6B5E').split(' ');

describe('brand colours', () => {
  const sheet = async (path: string) => (await (await env.ASSETS.fetch('https://fyl.at/' + path)).text()).replace(/\/\*[\s\S]*?\*\//g, '').replace(/url\("data:[^"]*"\)/g, '');

  it('stay within the palette, without gradients, shadows, blur or dashed lines', async () => {
    for (const path of ['styles.css', 'download.css', 'admin/admin.css']) {
      const css = await sheet(path);
      // A hash that starts a value: colours, not ids in selectors.
      const colours = [...css.matchAll(/[:,\s]#([0-9a-fA-F]{3,8})(?=[\s,;)}])/g)].map(match => match[1].length === 3 ? match[1].replace(/./g, '$&$&') : match[1]);
      expect([...new Set(colours.map(colour => colour.toUpperCase()))].filter(colour => !PALETTE.includes(colour)), path).toEqual([]);
      expect(css, path).not.toMatch(/gradient\(|(?:box|text)-shadow|drop-shadow|blur\(|\b(?:dashed|dotted)\b/);
    }
  });

  it('defines the dark theme twice with the same values, and every token in both themes', async () => {
    const css = await sheet('styles.css');
    const tokens = (block: RegExp) => Object.fromEntries([...(block.exec(css)?.[1] || '').matchAll(/(--[\w-]+):([^;}]+)/g)].map(match => [match[1], match[2].trim()]));
    const light = tokens(/:root\s*{\s*color-scheme:\s*light;([^}]*)}/), dark = tokens(/:root\[data-theme="?dark"?\]\s*{([^}]*)}/), system = tokens(/:root:not\(\[data-theme="?light"?\]\)\s*{([^}]*)}/);
    expect(Object.keys(light).length).toBeGreaterThan(30);
    expect(system).toEqual(dark);
    expect(Object.keys(dark)).toEqual(Object.keys(light));
  });
});
