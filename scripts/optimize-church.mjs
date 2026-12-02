import sharp from 'sharp';
const source = new URL('../assets/img/church-exterior-original.jpg', import.meta.url);
for (const width of [400, 596]) {
  await sharp(source.pathname).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 88, effort: 5 }).toFile(new URL(`../src/assets/img/church-exterior-${width}.webp`, import.meta.url).pathname);
}
console.log('Church hero optimized to WebP at 400 and 596px (source resolution preserved).');
