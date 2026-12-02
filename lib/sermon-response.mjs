import { readFileSync } from 'node:fs';
import { fetchLiveServices } from './youtube.mjs';
const saved = JSON.parse(readFileSync(new URL('../data/sermons.json', import.meta.url), 'utf8'));
export async function sermonResponse(refresh = fetchLiveServices) {
  try {
    const data = await refresh();
    return Response.json(data, { headers: { 'Cache-Control': 'public, max-age=60, s-maxage=3600, stale-while-revalidate=86400' } });
  } catch (error) {
    console.error('Church service refresh failed:', error.message);
    // Preserve the usable build-time snapshot, and retry sooner after outages.
    return Response.json({ ...saved, stale: true }, { headers: { 'Cache-Control': 'public, max-age=60, s-maxage=300' } });
  }
}
