const title = 'Willow Grove SDA Church Service';
export function serviceCard(video) {
  if (!/^[\w-]{11}$/.test(video.id || '') || video.title !== title) return '';
  const duration = /^\d[\d:]+$/.test(video.duration || '') ? video.duration : '';
  return `<article class="sermon-card"><a class="vid" href="https://www.youtube.com/watch?v=${video.id}" aria-label="Watch ${video.live ? 'live: ' : ''}${title}${duration ? ', ' + duration : ''} on YouTube"><img src="https://i.ytimg.com/vi/${video.id}/hqdefault.jpg" alt="" width="480" height="360" loading="lazy" decoding="async"><span class="play" aria-hidden="true"><i>▶</i></span>${duration ? `<span class="video-duration">${duration}</span>` : ''}</a><div class="vid-meta">${video.live ? '<span>Live now</span>' : ''}<h3>${title}</h3><a href="https://www.youtube.com/watch?v=${video.id}">Watch on YouTube <span aria-hidden="true">↗</span></a></div></article>`;
}
const grid = typeof document !== 'undefined' ? document.querySelector('[data-sermons]') : null;
if (grid) {
  fetch('/api/sermons', { signal: AbortSignal.timeout(15000) })
    .then(r => { if (!r.ok) throw new Error('Service feed unavailable'); return r.json(); })
    .then(data => {
      if (!Array.isArray(data.videos)) return;
      const cards = data.videos.slice(0, 9).map(serviceCard).filter(Boolean);
      // Keep saved cards if the endpoint is unavailable, invalid, or empty.
      if (cards.length && !grid.contains(document.activeElement)) grid.innerHTML = cards.join('');
    }).catch(() => {});
}
