(function (global) {
  'use strict';

  /**
   * Merender kartu Kamus Kata Kunci Portal dengan sorotan pencarian (Pola Kasir v4),
   * tautan lompat ke slide, serta tombol "Lihat Contoh" untuk membuka modal contoh terkait.
   */
  function renderKeywordsGrid({ gridEl, allItems, toolbar, highlightId, core }) {
    if (!gridEl) return;
    const esc = core.escapeHtml;
    const q = toolbar ? toolbar.query : '';
    const qLower = q.toLowerCase();
    const cat = toolbar ? toolbar.category : 'ALL';

    const items = allItems.filter((item) => {
      if (cat !== 'ALL' && item.category !== cat) return false;
      if (!qLower) return true;
      return `${item.term} ${item.full} ${item.definition} ${item.example} ${item.category}`.toLowerCase().includes(qLower);
    });

    if (!items.length) {
      gridEl.innerHTML = '<div class="s-empty">Tidak ada kata kunci yang cocok dengan pencarian Anda.</div>';
      if (toolbar) toolbar.updateResults({ shownCount: 0, totalCount: allItems.length, containerEl: gridEl });
      return;
    }

    const catBadge = (c) => (
      c === 'Smart Research' ? 'pill-amber'
        : c === 'Clean Software' ? 'pill-crimson'
          : c === 'Clean Code' ? 'pill-emerald'
            : 'pill-muted'
    );
    const hl = (txt, counter) => (toolbar ? toolbar.highlightEscaped(txt, q, counter) : esc(txt));
    const counter = { count: 0, cardCount: 0 };

    gridEl.innerHTML = items.map((item) => {
      counter.cardCount = 0;
      const termHtml = hl(item.term, counter);
      const fullHtml = hl(item.full, counter);
      const defHtml = hl(item.definition, counter);
      const exHtml = hl(item.example, counter);
      const catHtml = hl(item.category, counter);
      const matchPill = q && counter.cardCount > 0 ? `<span class="card-match-pill">${counter.cardCount} cocok</span>` : '';
      const slideLinks = Array.isArray(item.slides) && item.slides.length
        ? item.slides.map((n) => `<button type="button" class="kw-slide-chip" data-jump-slide="${n - 1}">Slide ${String(n).padStart(2, '0')}</button>`).join('')
        : '<span class="pill pill-muted" style="font-size:11px;">Referensi Umum / Arsitektur Portal</span>';
      const exBtns = Array.isArray(item.examples) && item.examples.length
        ? `<div class="kw-example-links"><span class="muted" style="font-size:11.5px;">Contoh:</span>${item.examples.map((ex) => `<button type="button" class="kw-example-chip" data-open-example="${esc(ex.key)}">${esc(ex.label)} ↗</button>`).join('')}</div>`
        : '';
      return `<article id="kw-${esc(item.id)}" class="card kw-card ${item.id === highlightId ? 'is-highlighted' : ''}"><div class="kw-card-head"><div><h3>${termHtml}</h3><small class="kw-full">${fullHtml}</small></div><div class="kw-card-badges">${matchPill}<span class="pill ${catBadge(item.category)}">${catHtml}</span></div></div><p class="kw-def">${defHtml}</p><div class="kw-example"><strong>Contoh:</strong> ${exHtml}</div><div class="kw-card-footer"><div class="kw-slide-links"><span class="muted" style="font-size:11.5px;">${Array.isArray(item.slides) && item.slides.length ? 'Muncul di:' : 'Lingkup:'}</span>${slideLinks}</div>${exBtns}</div></article>`;
    }).join('');

    if (toolbar) toolbar.updateResults({ shownCount: items.length, totalCount: allItems.length, containerEl: gridEl });
  }

  const KeywordsView = Object.freeze({ renderKeywordsGrid });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = KeywordsView;
  }
  if (global) {
    global.LecturePortal = global.LecturePortal || {};
    global.LecturePortal.KeywordsView = KeywordsView;
    global.UNUHA = global.UNUHA || {};
    global.UNUHA.KeywordsView = KeywordsView;
  }
})(typeof window !== 'undefined' ? window : null);
