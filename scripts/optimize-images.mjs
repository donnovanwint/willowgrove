import sharp from 'sharp';
import { readdir, mkdir, writeFile, readFile, mkdtemp, rm, stat } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { join, resolve, basename } from 'node:path';
import { tmpdir } from 'node:os';

const root = resolve(import.meta.dirname, '..');
const inputDir = join(root, 'Images');
const outputDir = join(root, 'src/assets/img');
const galleryDir = join(outputDir, 'young-adults');
await mkdir(galleryDir, { recursive: true });
const temp = await mkdtemp(join(tmpdir(), 'willow-images-'));
// Published WebP assets are retained after large originals are removed.
const manifestPath = join(galleryDir, 'manifest.json');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8').catch(() => '[]'));
let originalBytes = 0;
let optimizedBytes = 0;
try {
  const files = (await readdir(inputDir)).filter(f => /\.(jpe?g|heic)$/i.test(f)).sort();
  for (const file of files) {
    let input = join(inputDir, file);
    originalBytes += (await stat(input)).size;
    if (/\.heic$/i.test(file)) {
      // The prebuilt Sharp binary lacks an HEVC decoder. macOS decodes to a
      // temporary PNG; Sharp still performs orientation, resizing and encoding.
      const decoded = join(temp, basename(file) + '.png');
      try { await sharp(input).rotate().png().toFile(decoded); }
      catch {
        if (process.platform !== 'darwin') throw new Error(`Decode ${file} to PNG on macOS before optimizing.`);
        execFileSync('sips', ['-s', 'format', 'png', input, '--out', decoded], { stdio: 'ignore' });
      }
      input = decoded;
    }
    const id = basename(file).replace(/\.[^.]+$/, '').toLowerCase();
    const variants = [];
    for (const width of [480, 960, 1600]) {
      const filename = `${id}-${width}.webp`;
      const info = await sharp(input).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 80, effort: 5 }).toFile(join(galleryDir, filename));
      optimizedBytes += info.size;
      variants.push({ src: `/assets/img/young-adults/${filename}`, width: info.width, height: info.height });
    }
    const entry = { id, source: file, variants };
    const index = manifest.findIndex(photo => photo.id === id);
    if (index < 0) manifest.push(entry);
    else manifest[index] = entry;
  }
  await writeFile(join(galleryDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

  // Remove the white screenshot background without changing the blue artwork.
  const { data, info } = await sharp(join(inputDir, 'logo.PNG')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const coverage = Math.max(0, Math.min(1, (248 - Math.min(data[i], data[i + 1], data[i + 2])) / 210));
    data[i] = 42; data[i + 1] = 61; data[i + 2] = 148;
    data[i + 3] = Math.round(data[i + 3] * coverage);
  }
  const cleaned = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
  const logo = await sharp(cleaned).trim().resize({ width: 1600, kernel: 'lanczos3' }).png().toBuffer();
  await sharp(logo).resize({ width: 800 }).webp({ lossless: true }).toFile(join(outputDir, 'logo.webp'));
  const white = await sharp(logo).linear([0, 0, 0, 1], [255, 255, 255, 0]).webp({ lossless: true }).toBuffer();
  await writeFile(join(outputDir, 'logo-white.webp'), white);
  const mark = await sharp(cleaned).extract({ left: 174, top: 0, width: 95, height: 120 }).trim().resize({ height: 512 }).png().toBuffer();
  await writeFile(join(outputDir, 'logo-mark.png'), mark);
  for (const size of [32, 48, 180]) {
    await sharp(mark).resize({ width: Math.round(size * .72), height: Math.round(size * .8), fit: 'inside' }).extend({ top: Math.round(size * .1), bottom: Math.round(size * .1), left: Math.round(size * .1), right: Math.round(size * .1), background: '#fff' }).resize(size, size, { fit: 'contain', background: '#fff' }).flatten({ background: '#fff' }).png().toFile(join(outputDir, `favicon-${size}.png`));
  }
  console.log(`${files.length} photos: ${(originalBytes / 1e6).toFixed(1)} MB originals → ${(optimizedBytes / 1e6).toFixed(1)} MB across all three WebP sizes. Logo and WG icons generated.`);
} finally { await rm(temp, { recursive: true, force: true }); }

await import('./optimize-pastor.mjs');

await import('./optimize-church.mjs');
