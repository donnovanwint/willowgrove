# Images and ministry pages

- Large ministry photo originals were removed after optimization at the owner’s request. Published WebP variants and their manifest remain in `src/assets/img/young-adults/`. Small logo and pastor source PNGs remain in `Images/`; the church-photo source is in `assets/img/`. New JPEG/HEIC imports in `Images/` are ignored by Git.
- Run `npm ci`, then `npm run images` to process new imports and regenerate logo/headshot/hero assets using Sharp. The gallery manifest merges new imports and preserves already published entries when originals are absent. Photos receive auto-orientation, metadata removal, WebP quality 80, and 480/960/1600 px width variants without enlargement. HEIC files need macOS `sips` when the installed Sharp binary lacks HEVC decoding. Temporary decoded PNG files are deleted automatically. Generated assets are committed so ordinary builds and deployment do not need HEIC decoding.
- Run `npm run build` after image or content changes. It writes `dist/`.
- The supplied logo is cleaned to transparent brand blue, enlarged to 1600 px, and exported as WebP plus a white footer variant; unused enlarged PNG exports are omitted. Enlargement improves display sizing but cannot recover original vector detail. The WG crop supplies 32/48 px favicons and a 180 px touch icon.
- `src/ministries.mjs` is the shared source for homepage ministries, directory entries, detail pages, and leadership cards. The Church Clerk appears only in leadership. Update names and roles here rather than in generated HTML.
- Ministry detail pages share the introduction, leader, contact, optional gallery, and visit sections in `src/build.mjs`. To add photos for another ministry, generate its responsive assets and manifest, register that manifest in `galleries`, and assign its key to the ministry's `gallery` field. Galleries without photos are omitted. Update `photoDescriptions` with accurate alt text and captions.
- Pastor Marleena uses a sharpened, transparent circular headshot. Other leadership cards use a decorative silhouette with the church logo until headshots are available. `/about/#leadership` features Pastor Marleena first, followed by the other leaders; the removed `/leadership/` URL redirects here.

Checks for this update: production build; local links and responsive image variants; desktop and mobile browser review of the Young Adult Ministry gallery and leadership cards.

## YouTube church services

The footer and Watch page link to https://www.youtube.com/@willowgrove3094. `lib/youtube.mjs` fetches only its selected Live tab and accepts the exact title `Willow Grove SDA Church Service`. It excludes other titles and upcoming broadcasts, deduplicates IDs, and preserves YouTube’s newest-first order, returning up to nine entries.

`/api/sermons` is a Vercel Node function. Successful responses are cached by the CDN for one hour, then refreshed on a subsequent visitor request (with stale-while-revalidate). No YouTube API key or background scheduler is needed. The Watch page is pre-rendered with `data/sermons.json`, then requests the feed on page load. If YouTube fails, the endpoint serves the saved snapshot and retries after a five-minute cache period. Client errors preserve the pre-rendered cards. This depends on undocumented public YouTube page data: if YouTube changes it or blocks datacenter requests, the snapshot remains usable but fresh results may require parser updates or an official Data API integration.

Run `npm run sermons` to refresh the saved snapshot, `npm run build` to rebuild, and `npm start` to preview the site including the API. `npm test` checks title/channel/tab filtering, duplicates, upcoming streams, live entries, upstream failure and the saved fallback. Ordinary builds remain offline-capable. Production CDN behavior takes effect after deploying to Vercel.

## Temporarily hidden pages and contact form

Events is disabled by `EVENTS_ENABLED = false` in `src/build.mjs`. Replace the sample dates and set this flag to true to restore the page, navigation and sitemap entry. The Visit page is removed; its old URL redirects to Contact.

The contact form remains a front-end demo (`data-demo` in the template and `main.js`). It validates inputs, displays a success message and resets without sending or storing submissions. A real delivery backend is still needed before accepting messages.
