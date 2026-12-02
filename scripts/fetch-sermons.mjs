import { writeFile } from 'node:fs/promises';
import { fetchLiveServices } from '../lib/youtube.mjs';
const data = await fetchLiveServices();
await writeFile(new URL('../data/sermons.json', import.meta.url), JSON.stringify(data, null, 2) + '\n');
console.log(`Saved ${data.videos.length} matching Live-tab church services.`);
