// Optimize photos for one ministry gallery with Sharp.
// Usage: node scripts/optimize-ministry-photos.mjs <gallery-key> <input-dir>
// Reads JPEG/HEIC-free originals from <input-dir> (kept outside the repo), writes
// auto-oriented, metadata-stripped WebP variants (480/960/1600 px wide, no enlargement)
// to src/assets/img/<gallery-key>/ and merges them into that folder's manifest.json.
// Originals are never copied into the repository.
import sharp from 'sharp';
import { readdir, mkdir, writeFile, readFile, stat } from 'node:fs/promises';
import { join, resolve, basename } from 'node:path';

const [key, inputArg] = process.argv.slice(2);
if (!key || !inputArg || !/^[a-z0-9-]+$/.test(key)) {
  console.error('Usage: node scripts/optimize-ministry-photos.mjs <gallery-key> <input-dir>');
  process.exit(1);
}
const root = resolve(import.meta.dirname, '..');
const inputDir = resolve(inputArg);
const outDir = join(root, 'src/assets/img', key);
await mkdir(outDir, { recursive: true });
const manifestPath = join(outDir, 'manifest.json');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8').catch(() => '[]'));

let originalBytes = 0;
let optimizedBytes = 0;
const files = (await readdir(inputDir)).filter(f => /\.jpe?g$/i.test(f)).sort();
for (const file of files) {
  const input = join(inputDir, file);
  originalBytes += (await stat(input)).size;
  const id = basename(file).replace(/\.[^.]+$/, '').toLowerCase();
  const variants = [];
  for (const width of [480, 960, 1600]) {
    const filename = `${id}-${width}.webp`;
    const info = await sharp(input).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 80, effort: 5 }).toFile(join(outDir, filename));
    optimizedBytes += info.size;
    variants.push({ src: `/assets/img/${key}/${filename}`, width: info.width, height: info.height });
  }
  // Skip duplicate widths when the source is narrower than 1600 px.
  const unique = variants.filter((v, i) => variants.findIndex(x => x.width === v.width) === i);
  const entry = { id, source: file, variants: unique };
  const index = manifest.findIndex(photo => photo.id === id);
  if (index < 0) manifest.push(entry); else manifest[index] = entry;
}
await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log(`${files.length} photos: ${(originalBytes / 1e6).toFixed(1)} MB originals → ${(optimizedBytes / 1e6).toFixed(1)} MB WebP in src/assets/img/${key}/`);
