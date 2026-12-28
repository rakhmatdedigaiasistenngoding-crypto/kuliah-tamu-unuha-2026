(function (global) {
  'use strict';

  /**
   * Membangun isi modal Perbesar + Zoom untuk Slide 12, 13, dan 14.
   * Mendukung mode tunggal ('bad' / 'good') maupun berdampingan ('both').
   */
  function buildZoomCardHtml({ badge, title, promptHtml, snippet, notesHeading, notes, isBad, imgSrc, esc, renderCodeLines }) {
    if (imgSrc) {
      return `<div class="zoom-card ${isBad ? 'is-bad' : 'is-good'}"><div class="zoom-card-head"><span class="code-verdict-badge ${isBad ? 'is-bad' : 'is-good'}">${badge}</span><strong>${esc(title)}</strong></div><img src="${esc(imgSrc)}" alt="${esc(title)}" class="zoom-img" /></div>`;
    }
    const listItems = (notes || []).map((item) => `<li>${esc(item)}</li>`).join('');
    return `<div class="zoom-card ${isBad ? 'is-bad' : 'is-good'}"><div class="zoom-card-head"><span class="code-verdict-badge ${isBad ? 'is-bad' : 'is-good'}">${badge}</span><strong>${esc(title)}</strong></div>${promptHtml || ''}<div class="code-box zoom-code is-compact">${renderCodeLines(snippet, esc)}</div><div class="s-code-explain ${isBad ? 'is-bad' : 'is-good'}"><strong class="explain-head">${notesHeading}</strong><ul>${listItems}</ul></div></div>`;
  }

  function resolvePair({ scope, data, config, state }) {
    const { s12Case, s13Lang, s14Lang, aiImageStatus } = state;
    if (scope === 's13') {
      const cur = data.CODE_SLIDE_13[s13Lang] || data.CODE_SLIDE_13.ts;
      return {
        label: `Slide 13 (${cur.label}) — Enkapsulasi`,
        bad: { badge: '✗ BEFORE • BUKAN CLEAN CODE', title: `${cur.label} — Anemic Getter/Setter`, snippet: cur.bad, notesHeading: 'Penjelasan Masalah:', notes: cur.badNotes },
        good: { badge: '✓ AFTER • CLEAN CODE', title: `${cur.label} — Enkapsulasi Aturan Bisnis`, snippet: cur.good, notesHeading: 'Kenapa Ini Clean Code:', notes: cur.goodNotes }
      };
    }
    if (scope === 's14') {
      const cur = data.CODE_SLIDE_14[s14Lang] || data.CODE_SLIDE_14.ts;
      return {
        label: `Slide 14 (${cur.label}) — God Controller`,
        bad: { badge: '✗ BEFORE • BUKAN CLEAN CODE', title: `${cur.label} — Gaya Tugas`, snippet: cur.before, notesHeading: 'Masalah Utama:', notes: cur.beforeNotes },
        good: { badge: '✓ AFTER • CLEAN CODE', title: `${cur.label} — Arsitektur Bersih`, snippet: cur.after, notesHeading: 'Peningkatan Arsitektur:', notes: cur.afterNotes }
      };
    }
    const cases = data.AI_COMPARE_CASES || {};
    const activeCase = Object.prototype.hasOwnProperty.call(cases, s12Case)
      ? cases[s12Case]
      : { before: data.AI_COMPARE_FALLBACK.before, after: data.AI_COMPARE_FALLBACK.after };
    return {
      label: `Slide 12${activeCase.tabLabel ? ' — ' + activeCase.tabLabel : ''}`,
      bad: {
        badge: '✗ BEFORE • BUKAN CLEAN SOFTWARE',
        title: activeCase.before.title,
        prompt: activeCase.before.prompt,
        snippet: activeCase.before.snippet,
        notesHeading: 'Penjelasan Masalah:',
        notes: activeCase.before.issues,
        imgSrc: s12Case === 'payment' && aiImageStatus && aiImageStatus.before ? config.AI_COMPARE_IMAGES.before : ''
      },
      good: {
        badge: '✓ AFTER • CLEAN SOFTWARE',
        title: activeCase.after.title,
        prompt: activeCase.after.prompt,
        snippet: activeCase.after.snippet,
        notesHeading: 'Kenapa Lebih Bersih:',
        notes: activeCase.after.wins,
        imgSrc: s12Case === 'payment' && aiImageStatus && aiImageStatus.after ? config.AI_COMPARE_IMAGES.after : ''
      }
    };
  }

  function buildZoomContent({ scope, mode, data, config, state, esc, renderCodeLines }) {
    const pair = resolvePair({ scope, data, config, state });
    const buildSide = (sideKey) => {
      const info = pair[sideKey];
      const promptHtml = info.prompt ? `<div class="zoom-prompt">${esc(info.prompt)}</div>` : '';
      return buildZoomCardHtml({ ...info, promptHtml, isBad: sideKey === 'bad', esc, renderCodeLines });
    };

    if (mode === 'both') {
      return {
        title: `${pair.label} (Berdampingan)`,
        isBoth: true,
        html: `<div class="zoom-stage" id="zoomStage"><div class="zoom-canvas" id="zoomCanvas"><div class="zoom-compare-grid">${buildSide('bad')}${buildSide('good')}</div></div></div>`
      };
    }
    const sideKey = mode === 'good' ? 'good' : 'bad';
    return {
      title: `${pair.label} — ${sideKey === 'bad' ? 'Before' : 'After'}`,
      isBoth: false,
      html: `<div class="zoom-stage" id="zoomStage"><div class="zoom-canvas" id="zoomCanvas">${buildSide(sideKey)}</div></div>`
    };
  }

  const ZoomView = Object.freeze({ buildZoomContent, resolvePair });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ZoomView;
  }
  if (global) {
    global.LecturePortal = global.LecturePortal || {};
    global.LecturePortal.ZoomView = ZoomView;
    global.UNUHA = global.UNUHA || {};
    global.UNUHA.ZoomView = ZoomView;
  }
})(typeof window !== 'undefined' ? window : null);
