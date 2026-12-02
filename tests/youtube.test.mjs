import test from 'node:test';
import assert from 'node:assert/strict';
import { parseLiveServices, fetchLiveServices, CHANNEL_ID, SERVICE_TITLE } from '../lib/youtube.mjs';
const video = (id, title = SERVICE_TITLE, when = 'Streamed 3d ago', badgeStyle = 'DEFAULT') => ({ richItemRenderer: { content: { lockupViewModel: {
  contentId: id, contentType: 'LOCKUP_CONTENT_TYPE_VIDEO',
  contentImage: { thumbnailViewModel: { overlays: [{ thumbnailBottomOverlayViewModel: { badges: [{ thumbnailBadgeViewModel: { text: '1:20:30', badgeStyle } }] } }] } },
  metadata: { lockupMetadataViewModel: { title: { content: title }, metadata: { contentMetadataViewModel: { metadataRows: [{ metadataParts: [{ text: { content: when } }] }] } } } },
} } } });
const page = (items, {channel = CHANNEL_ID, tab = 'Live'} = {}) => `<script>var ytInitialData = ${JSON.stringify({metadata: {channelMetadataRenderer: {externalId: channel}}, contents: {twoColumnBrowseResultsRenderer: {tabs: [
  {tabRenderer: {title: 'Videos', content: {richGridRenderer: {contents: [video('UPLOAD00001')]}}}},
  {tabRenderer: {title: tab, selected: true, content: {richGridRenderer: {contents: items}}}},
]}}})};</script>`;
test('includes exact-title Live recordings only, excludes uploads, other titles and scheduled videos, deduplicates in source order', () => {
  const result = parseLiveServices(page([video('SERVICE0001'), video('FUNERAL0001', 'Memorial Service'), video('VARIANT0001', SERVICE_TITLE + ' extra'), video('SCHEDULE01A', SERVICE_TITLE, 'Scheduled tomorrow'), video('SERVICE0001'), video('SERVICE0002')]));
  assert.deepEqual(result.videos.map(v => v.id), ['SERVICE0001', 'SERVICE0002']);
  assert.equal(result.videos[0].duration, '1:20:30');
});
test('supports current live broadcasts with the exact service title', () => {
  assert.equal(parseLiveServices(page([video('LIVEVIDEO01', SERVICE_TITLE, 'Watching now', 'THUMBNAIL_OVERLAY_BADGE_STYLE_LIVE')])).videos[0].live, true);
});
test('rejects wrong channel, wrong tab, missing data and no matching services', () => {
  for (const html of [page([video('SERVICE0001')], {channel:'other'}), page([video('SERVICE0001')], {tab:'Videos'}), '<html>Consent</html>', page([video('FUNERAL0001','Memorial')])]) assert.throws(() => parseLiveServices(html));
});
test('limits the feed to nine recordings', () => {
  assert.equal(parseLiveServices(page(Array.from({length:12}, (_,i)=>video(`SERVICE00${String(i).padStart(2,'0')}`)))).videos.length, 9);
});
test('fetch uses the channel streams URL and rejects upstream errors', async () => {
  await assert.rejects(fetchLiveServices(async url => { assert.match(url, /@willowgrove3094\/streams\?hl=en$/); return {ok:false,status:503}; }));
});
test('API returns saved matching recordings when YouTube is unavailable', async () => {
  const log = console.error; console.error = () => {};
  try {
    const {sermonResponse} = await import('../lib/sermon-response.mjs');
    const response = await sermonResponse(async () => {throw new Error('offline');});
    const data = await response.json();
    assert.equal(data.stale,true); assert.equal(data.videos.length,9);
    assert.ok(data.videos.every(v=>v.title===SERVICE_TITLE));
    assert.match(response.headers.get('Cache-Control'),/s-maxage=300/);
  } finally {console.error=log;}
});
test('successful refresh gets the hourly CDN cache policy', async () => {
  const {sermonResponse} = await import('../lib/sermon-response.mjs');
  const response = await sermonResponse(async () => parseLiveServices(page([video('SERVICE0001')])));
  assert.match(response.headers.get('Cache-Control'),/s-maxage=3600/);
  assert.equal((await response.json()).videos[0].id,'SERVICE0001');
});
