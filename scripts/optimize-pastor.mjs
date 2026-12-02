import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
const root = resolve(import.meta.dirname, '..');
const output = resolve(root, 'src/assets/img');
await mkdir(output, { recursive: true });
// The uploaded screenshot contains a 240px circle centered at (183, 164).
// Inset the crop by one pixel to exclude the screenshot's pale outside edge.
const crop = { left: 64, top: 45, width: 238, height: 238 };
for (const size of [320, 640, 960]) {
  const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="white"/></svg>`);
  const portrait = await sharp(resolve(root, 'Images/pastor headshot.png'))
    .extract(crop).resize(size, size, { kernel: 'lanczos3' })
    .sharpen({ sigma: 0.65, m1: 0.5, m2: 1.5 })
    .composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  await sharp(portrait).webp({ quality: 90, alphaQuality: 100, effort: 5 }).toFile(resolve(output, `pastor-marleena-${size}.webp`));
}
console.log('Pastor portrait: cropped circle, transparent exterior, sharpened, and exported at 320/640/960px.');
