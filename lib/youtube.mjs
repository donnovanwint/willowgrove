import { get } from 'node:https';
export const CHANNEL_URL = 'https://www.youtube.com/@willowgrove3094';
export const CHANNEL_ID = 'UCC3rfakEbhCyvfju5x85T6A';
export const SERVICE_TITLE = 'Willow Grove SDA Church Service';
const text = value => value?.simpleText || value?.runs?.map(r => r.text).join('') || '';

// Parse only the selected Live tab, never recommendations, uploads or playlists.
// YouTube's public page data is undocumented; fail closed if its shape changes.
export function parseLiveServices(html) {
  const match = html.match(/(?:var\s+)?ytInitialData\s*=\s*(\{.*?\});\s*<\/script>/s);
  if (!match) throw new Error('YouTube did not return public channel data');
  const data = JSON.parse(match[1]);
  if (data.metadata?.channelMetadataRenderer?.externalId !== CHANNEL_ID) throw new Error('Unexpected YouTube channel');
  const selected = data.contents?.twoColumnBrowseResultsRenderer?.tabs?.find(t => t.tabRenderer?.selected)?.tabRenderer;
  if (selected?.title !== 'Live') throw new Error('Expected the channel Live tab');
  const items = selected.content?.richGridRenderer?.contents;
  if (!Array.isArray(items)) throw new Error('Unrecognized Live tab layout');
  const seen = new Set();
  const videos = [];
  for (const item of items) {
    const content = item.richItemRenderer?.content;
    const modern = content?.lockupViewModel;
    const legacy = content?.videoRenderer;
    if (!modern && !legacy) continue;
    if (modern && modern.contentType !== 'LOCKUP_CONTENT_TYPE_VIDEO') continue;
    const id = modern?.contentId || legacy?.videoId;
    const title = (modern?.metadata?.lockupMetadataViewModel?.title?.content || text(legacy?.title)).replace(/\s+/g, ' ').trim();
    if (!/^[\w-]{11}$/.test(id || '') || title !== SERVICE_TITLE || seen.has(id)) continue;
    const metadata = modern?.metadata?.lockupMetadataViewModel?.metadata?.contentMetadataViewModel;
    const parts = metadata?.metadataRows?.flatMap(r => r.metadataParts || []).map(p => p.text?.content || '') || [];
    const overlays = modern?.contentImage?.thumbnailViewModel?.overlays || legacy?.thumbnailOverlays || [];
    const overlayText = JSON.stringify(overlays);
    const live = /BADGE_STYLE_TYPE_LIVE_NOW|THUMBNAIL_OVERLAY_BADGE_STYLE_LIVE|"style":"LIVE"/.test(overlayText + JSON.stringify(legacy?.badges || []));
    const streamed = parts.some(p => /^Streamed\b/i.test(p)) || /^Streamed\b/i.test(text(legacy?.publishedTimeText));
    if (!live && !streamed) continue; // Excludes upcoming streams.
    const duration = modern ? overlays.flatMap(o => o.thumbnailBottomOverlayViewModel?.badges || []).map(b => b.thumbnailBadgeViewModel?.text).find(t => /^\d[\d:]+$/.test(t || '')) || '' : text(legacy.lengthText);
    seen.add(id);
    videos.push({ id, title, duration, live, url: `https://www.youtube.com/watch?v=${id}`, thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` });
  }
  if (!videos.length) throw new Error('No matching church services found');
  return { channel: CHANNEL_URL, fetchedAt: new Date().toISOString(), videos: videos.slice(0, 9) };
}

// YouTube can exceed Node fetch's default response-header limit.
function fetchPage(url, options) {
  return new Promise((resolve, reject) => {
    const request = get(url, { headers: options.headers, maxHeaderSize: 131072, signal: options.signal }, response => {
      let bytes = 0;
      const chunks = [];
      response.on('data', chunk => {
        bytes += chunk.length;
        if (bytes > 6_000_000) response.destroy(new Error('YouTube response exceeds expected size'));
        else chunks.push(chunk);
      });
      response.on('error', reject);
      response.on('end', () => resolve({ ok: response.statusCode === 200, status: response.statusCode, text: async () => Buffer.concat(chunks).toString('utf8') }));
    });
    request.on('error', reject);
  });
}
export async function fetchLiveServices(fetcher = fetchPage) {
  const response = await fetcher(`${CHANNEL_URL}/streams?hl=en`, {
    headers: { 'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'en-US,en;q=0.9' },
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error(`YouTube responded ${response.status}`);
  const html = await response.text();
  if (html.length > 6_000_000) throw new Error('YouTube response exceeds expected size');
  return parseLiveServices(html);
}
