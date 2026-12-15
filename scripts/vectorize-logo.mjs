// Rebuilds the logo as crisp SVG artwork from the low-resolution source image.
// Requires ImageMagick (`magick`) and potrace (`brew install imagemagick potrace`).
// Source:  Images/logo.PNG (409x241 screenshot of the logo)
// Output:  src/assets/img/logo.svg, logo-white.svg, logo-mark.png and the favicon set.
// The source is upscaled 8x, thresholded to a clean one-color shape and traced, so the
// result stays sharp at any size and is a few KB instead of a 130 KB raster.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const src = join(root, 'Images/logo.PNG');
const out = join(root, 'src/assets/img');
const tmp = mkdtempSync(join(tmpdir(), 'willow-logo-'));
const BLUE = '#2A3D94';
const run = (cmd, args) => execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'inherit'] });

// 1. Upscale, soften and threshold into a black-on-white bitmap, trimmed to the artwork.
const pbm = join(tmp, 'logo.pbm');
run('magick', [src, '-background', 'white', '-alpha', 'remove', '-alpha', 'off', '-filter', 'Lanczos', '-resize', '800%', '-colorspace', 'Gray',
  '-blur', '0x4', '-threshold', '66%', '-trim', '+repage', '-bordercolor', 'white', '-border', '20', pbm]);

// 2. Trace to vector paths.
const raw = join(tmp, 'raw.svg');
run('potrace', ['-s', '-t', '12', '-a', '1.1', '-O', '0.4', '-u', '10', '--flat', '-o', raw, pbm]);
const svg = readFileSync(raw, 'utf8');
const [, w, h] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
const group = svg.match(/<g [^>]*>[\s\S]*?<\/g>/)[0].replace(/\s+/g, ' ');
const build = fill => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.round(w)} ${Math.round(h)}" role="img" aria-label="Willow Grove SDA Church">${group.replace('fill="#000000"', `fill="${fill}"`)}</svg>`;
writeFileSync(join(out, 'logo.svg'), build(BLUE));
writeFileSync(join(out, 'logo-white.svg'), build('#fff'));

// 3. Raster mark (WG monogram) for favicons: render large, crop the monogram, downsample.
const big = join(tmp, 'big.png');
writeFileSync(join(tmp, 'blue.svg'), build(BLUE));
run('magick', ['-background', 'none', '-density', '96', join(tmp, 'blue.svg'), '-resize', '2400x', big]);
const mark = join(tmp, 'mark.png');
const bigW = 2400, bigH = Math.round(bigW * h / w);
// The monogram sits top-center: roughly x 40-69% and y 0-54% of the artwork.
run('magick', [big, '-crop', `${Math.round(bigW * .29)}x${Math.round(bigH * .54)}+${Math.round(bigW * .40)}+0`, '+repage', '-trim', '+repage', mark]);
run('magick', [mark, '-filter', 'Lanczos', '-resize', 'x512', '-strip', join(out, 'logo-mark.png')]);
for (const size of [32, 48, 180]) {
  const inner = Math.round(size * .86);
  run('magick', [mark, '-filter', 'Lanczos', '-resize', `${inner}x${inner}`, '-background', 'white', '-gravity', 'center', '-extent', `${size}x${size}`, '-alpha', 'remove', '-strip', join(out, `favicon-${size}.png`)]);
}
console.log(`logo.svg ${(build(BLUE).length / 1024).toFixed(1)} KB, aspect ${(w / h).toFixed(3)} (${Math.round(w)}x${Math.round(h)})`);
