(function (global) {
  'use strict';

  function mountMediaSection({ container, config, core, isLocal }) {
    if (!container || !config || !core) return;
    const esc = core.escapeHtml;
    const media = config.MEDIA || {};
    const pages = Array.isArray(media.comicPages) ? media.comicPages : [];
    const ytId = typeof core.extractYouTubeVideoId === 'function'
      ? core.extractYouTubeVideoId(media.videoYoutubeUrl)
      : '';

    let videoBadgeHtml = '';
    let videoBodyHtml = '';
    if (ytId) {
      videoBadgeHtml = '<span class="pill pill-emerald">Streaming YouTube</span>';
      const ytWatchUrl = `https://www.youtube.com/watch?v=${ytId}`;
      videoBodyHtml = `
        <div class="media-video-frame">
          <iframe
            class="media-video-iframe"
            src="https://www.youtube-nocookie.com/embed/${ytId}?rel=0"
            title="${esc(media.videoTitle || 'Video Slide Bercerita')}"
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen></iframe>
        </div>
        <div class="media-video-meta">
          <span class="muted">Durasi: <strong>${esc(media.videoDurationLabel || '-')}</strong></span>
          <a class="btn btn-ghost btn-sm" href="${esc(ytWatchUrl)}" target="_blank" rel="noopener noreferrer">Buka di YouTube ↗</a>
        </div>`;
    } else if (isLocal && media.videoLocalFallback) {
      videoBadgeHtml = '<span class="pill pill-amber">Pratinjau Video Lokal • Siap Tautan YouTube</span>';
      videoBodyHtml = `
        <div class="media-video-frame">
          <video class="media-video-el" controls preload="metadata" playsinline src="${esc(media.videoLocalFallback)}"></video>
        </div>
        <div class="media-video-meta">
          <span class="muted">Durasi: <strong>${esc(media.videoDurationLabel || '-')}</strong> • File master lokal diputar di <code>localhost</code>. Tempel URL YouTube ke <code>MEDIA.videoYoutubeUrl</code> di <code>src/config.js</code> untuk versi online ringan.</span>
        </div>`;
    } else {
      videoBadgeHtml = '<span class="pill pill-amber">Menunggu Tautan YouTube</span>';
      videoBodyHtml = `
        <div class="media-video-placeholder">
          <strong>Video Slide Bercerita (${esc(media.videoDurationLabel || '-')})</strong>
          <p class="muted">Video sedang ditautkan ke YouTube agar ringan diputar di perangkat mobile maupun laptop.</p>
        </div>`;
    }

    const thumbsHtml = pages.map((p, idx) => `
      <button type="button" class="comic-thumb ${idx === 0 ? 'is-active' : ''}" role="tab" aria-selected="${idx === 0 ? 'true' : 'false'}" data-comic-idx="${idx}" aria-label="Buka halaman ${esc(p.page)}: ${esc(p.title)}">
        <img src="${esc(p.src)}" alt="Miniatur halaman ${esc(p.page)}" loading="lazy">
        <span>Hal. ${esc(p.page)}</span>
      </button>`).join('');

    const pdfBtnHtml = media.comicPdfUrl
      ? `<a class="btn btn-primary btn-sm" href="${esc(media.comicPdfUrl)}" download>Unduh PDF Ringan (10 Hal.)</a>`
      : '';

    container.innerHTML = `
      <div class="media-stack">
        <article class="card media-card">
          <div class="media-head">
            <div>
              <h3>${esc(media.videoTitle || 'Video Slide Bercerita')}</h3>
              <p class="muted">${esc(media.videoSubtitle || '')}</p>
            </div>
            <div class="media-head-badges">${videoBadgeHtml}</div>
          </div>
          ${videoBodyHtml}
        </article>

        <article class="card media-card">
          <div class="media-head">
            <div>
              <h3>${esc(media.comicTitle || 'Komik Edukatif')}</h3>
              <p class="muted">${esc(media.comicSubtitle || '')}</p>
            </div>
            <div class="media-head-badges">
              <span class="pill pill-crimson" id="comicPagePill">Halaman 1 / ${pages.length}</span>
              ${pdfBtnHtml}
            </div>
          </div>

          <div class="comic-stage-wrap">
            <img id="comicStageImg" class="comic-stage-img" src="${pages[0] ? esc(pages[0].src) : ''}" alt="${pages[0] ? esc(`Halaman ${pages[0].page}: ${pages[0].title}`) : 'Halaman komik'}">
          </div>
          <p class="mobile-swipe-hint">← Geser gambar ke kiri/kanan untuk pindah halaman →</p>

          <div class="comic-controls">
            <button type="button" id="comicZoomBtn" class="btn btn-ghost btn-sm">Perbesar <span class="hide-xs">/ Zoom</span></button>
            <div class="comic-caption">
              <strong id="comicPageTitle">${pages[0] ? esc(`Halaman ${pages[0].page} — ${pages[0].title}`) : ''}</strong>
            </div>
            <div class="comic-control-right">
              <button type="button" id="comicPrevBtn" class="btn btn-ghost btn-sm" disabled>← <span class="hide-xs">Sebelumnya</span></button>
              <button type="button" id="comicNextBtn" class="btn btn-primary btn-sm"${pages.length <= 1 ? ' disabled' : ''}><span class="hide-xs">Berikutnya</span> →</button>
            </div>
          </div>

          <div class="comic-thumbs-slider">
            <button type="button" id="comicThumbPrev" class="comic-slider-nav" aria-label="Geser daftar halaman ke kiri">‹</button>
            <div id="comicThumbsTrack" class="comic-thumbs" role="tablist" aria-label="Pilih halaman komik">
              ${thumbsHtml}
            </div>
            <button type="button" id="comicThumbNext" class="comic-slider-nav" aria-label="Geser daftar halaman ke kanan">›</button>
          </div>
        </article>
      </div>

      <div id="comicLightbox" class="comic-lightbox" role="dialog" aria-modal="true" aria-label="Pratinjau Komik Layar Penuh" hidden>
        <div class="comic-lb-bar">
          <strong id="comicLbTitle">Halaman 1 / ${pages.length}</strong>
          <div class="comic-lb-actions">
            <button type="button" id="comicLbPrev" class="btn btn-ghost btn-sm">←</button>
            <button type="button" id="comicLbNext" class="btn btn-ghost btn-sm">→</button>
            <button type="button" id="comicLbClose" class="btn btn-primary btn-sm">Tutup (Esc)</button>
          </div>
        </div>
        <div class="comic-lb-body">
          <img id="comicLbImg" src="${pages[0] ? esc(pages[0].src) : ''}" alt="Tampilan zoom halaman komik">
        </div>
      </div>
    `;

    if (!pages.length) return;

    let currentIdx = 0;
    const stageImg = container.querySelector('#comicStageImg');
    const pagePill = container.querySelector('#comicPagePill');
    const pageTitle = container.querySelector('#comicPageTitle');
    const prevBtn = container.querySelector('#comicPrevBtn');
    const nextBtn = container.querySelector('#comicNextBtn');
    const zoomBtn = container.querySelector('#comicZoomBtn');
    const thumbsTrack = container.querySelector('#comicThumbsTrack');
    const thumbPrevBtn = container.querySelector('#comicThumbPrev');
    const thumbNextBtn = container.querySelector('#comicThumbNext');
    const thumbs = container.querySelectorAll('.comic-thumb');
    const lb = container.querySelector('#comicLightbox');
    const lbImg = container.querySelector('#comicLbImg');
    const lbTitle = container.querySelector('#comicLbTitle');
    const lbPrev = container.querySelector('#comicLbPrev');
    const lbNext = container.querySelector('#comicLbNext');
    const lbClose = container.querySelector('#comicLbClose');

    const syncPage = (nextIdx) => {
      currentIdx = Math.max(0, Math.min(pages.length - 1, nextIdx));
      const p = pages[currentIdx];
      const fullTitle = `Halaman ${p.page} — ${p.title}`;
      const pillText = `Halaman ${p.page} / ${pages.length}`;
      if (stageImg) {
        stageImg.src = p.src;
        stageImg.alt = fullTitle;
      }
      if (pagePill) pagePill.textContent = pillText;
      if (pageTitle) pageTitle.textContent = fullTitle;
      if (prevBtn) prevBtn.disabled = currentIdx === 0;
      if (nextBtn) nextBtn.disabled = currentIdx === pages.length - 1;
      if (lbImg) {
        lbImg.src = p.src;
        lbImg.alt = fullTitle;
      }
      if (lbTitle) lbTitle.textContent = `${pillText} — ${p.title}`;
      if (lbPrev) lbPrev.disabled = currentIdx === 0;
      if (lbNext) lbNext.disabled = currentIdx === pages.length - 1;
      thumbs.forEach((el, i) => {
        const active = i === currentIdx;
        el.classList.toggle('is-active', active);
        el.setAttribute('aria-selected', active ? 'true' : 'false');
        if (active && typeof el.scrollIntoView === 'function') {
          el.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
        }
      });
    };

    const setLightboxOpen = (open) => {
      if (!lb) return;
      lb.hidden = !open;
      document.body.style.overflow = open ? 'hidden' : '';
      if (open && lbClose) lbClose.focus();
      else if (!open && zoomBtn) zoomBtn.focus();
    };

    if (prevBtn) prevBtn.addEventListener('click', () => syncPage(currentIdx - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => syncPage(currentIdx + 1));
    if (zoomBtn) zoomBtn.addEventListener('click', () => setLightboxOpen(true));
    if (stageImg) stageImg.addEventListener('click', () => setLightboxOpen(true));
    if (thumbPrevBtn && thumbsTrack) thumbPrevBtn.addEventListener('click', () => thumbsTrack.scrollBy({ left: -240, behavior: 'smooth' }));
    if (thumbNextBtn && thumbsTrack) thumbNextBtn.addEventListener('click', () => thumbsTrack.scrollBy({ left: 240, behavior: 'smooth' }));

    const attachSwipe = (el) => {
      if (!el || typeof core.detectHorizontalSwipe !== 'function') return;
      let start = null;
      el.addEventListener('touchstart', (e) => {
        if (!e.touches || e.touches.length !== 1) { start = null; return; }
        start = { x: e.touches[0].clientX, y: e.touches[0].clientY, time: Date.now() };
      }, { passive: true });
      el.addEventListener('touchend', (e) => {
        if (!start || !e.changedTouches || !e.changedTouches.length) { start = null; return; }
        const end = e.changedTouches[0];
        const dir = core.detectHorizontalSwipe(start.x, start.y, end.clientX, end.clientY, { elapsedMs: Date.now() - start.time });
        start = null;
        if (dir === 'left') syncPage(currentIdx + 1);
        else if (dir === 'right') syncPage(currentIdx - 1);
      }, { passive: true });
    };
    attachSwipe(container.querySelector('.comic-stage-wrap'));
    attachSwipe(container.querySelector('.comic-lb-body'));
    thumbs.forEach((btn) => {
      btn.addEventListener('click', () => syncPage(Number(btn.getAttribute('data-comic-idx') || 0)));
    });
    if (lbPrev) lbPrev.addEventListener('click', () => syncPage(currentIdx - 1));
    if (lbNext) lbNext.addEventListener('click', () => syncPage(currentIdx + 1));
    if (lbClose) lbClose.addEventListener('click', () => setLightboxOpen(false));
    if (lb) {
      lb.addEventListener('click', (e) => {
        if (e.target === lb || e.target.classList.contains('comic-lb-body')) setLightboxOpen(false);
      });
    }

    if (global && global.__unuhaComicKeyHandler) {
      document.removeEventListener('keydown', global.__unuhaComicKeyHandler);
    }
    const onKeyDown = (e) => {
      if (!lb || lb.hidden) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        setLightboxOpen(false);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        syncPage(currentIdx - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        syncPage(currentIdx + 1);
      }
    };
    if (global) global.__unuhaComicKeyHandler = onKeyDown;
    document.addEventListener('keydown', onKeyDown);
  }

  const MediaView = Object.freeze({ mountMediaSection });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = MediaView;
  }
  if (global) {
    global.LecturePortal = global.LecturePortal || {};
    global.LecturePortal.MediaView = MediaView;
    global.UNUHA = global.UNUHA || {};
    global.UNUHA.MediaView = MediaView;
  }
})(typeof window !== 'undefined' ? window : null);
