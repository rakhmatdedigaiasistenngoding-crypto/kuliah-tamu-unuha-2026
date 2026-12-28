(function (global) {
  'use strict';

  /**
   * Slide Renderer Registry (Open/Closed Principle):
   * Menambah, mengganti, atau mengurutkan slide cukup dengan mendaftarkan renderer baru
   * tanpa mengubah class DeckController.
   */
  class SlideRendererRegistry {
    #renderers = new Map();

    register(slideId, rendererFn) {
      if (typeof rendererFn !== 'function') {
        throw new Error(`Renderer untuk slide "${slideId}" wajib berupa fungsi.`);
      }
      this.#renderers.set(Number(slideId), rendererFn);
      return this;
    }

    has(slideId) {
      return this.#renderers.has(Number(slideId));
    }

    listIds() {
      return Array.from(this.#renderers.keys()).sort((a, b) => a - b);
    }

    render(slideId, ctx) {
      const fn = this.#renderers.get(Number(slideId));
      if (!fn) {
        return '<div class="s-layout"><h2>Slide tidak ditemukan</h2></div>';
      }
      return fn(ctx);
    }
  }

  function renderKicker(meta, esc) {
    if (meta && meta.researchFocus) {
      return `<div class="s-kicker-row"><span class="s-kicker">${esc(meta.episode)} • Bagian ${esc(meta.epIndex)}</span><span class="s-research-pill">${esc(meta.researchFocus)}</span></div>`;
    }
    return `<span class="s-kicker">${esc(meta.episode)} • Bagian ${esc(meta.epIndex)}</span>`;
  }

  function renderCodeLines(code, esc) {
    const lines = String(code || '').replace(/\r\n/g, '\n').split('\n');
    return `<div class="code-lines">${lines.map((line, i) =>
      `<div class="code-line"><span class="code-ln" aria-hidden="true">${i + 1}</span><span class="code-txt">${line === '' ? ' ' : esc(line)}</span></div>`
    ).join('')}</div>`;
  }

  function codeFileLabel(langKey, baseName) {
    const extMap = { ts: 'ts', java: 'java', php: 'php', python: 'py' };
    return `${baseName}.${extMap[langKey] || 'txt'}`;
  }

  const defaultRegistry = new SlideRendererRegistry();
  const SlideHelpers = Object.freeze({ renderKicker, renderCodeLines, codeFileLabel });
  const SlideRegistryApi = Object.freeze({ SlideRendererRegistry, defaultRegistry, helpers: SlideHelpers });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SlideRegistryApi;
  }
  if (global) {
    global.LecturePortal = global.LecturePortal || {};
    global.LecturePortal.SlideRegistry = SlideRegistryApi;
    global.UNUHA = global.UNUHA || {};
    global.UNUHA.SlideRegistry = SlideRegistryApi;
  }
})(typeof window !== 'undefined' ? window : null);
