(function (global) {
  'use strict';

  function fallbackEscapeHtml(value) {
    const str = value === null || value === undefined ? '' : String(value);
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fallbackSplitHighlightSegments(text, query) {
    const str = text === null || text === undefined ? '' : String(text);
    const q = query === null || query === undefined ? '' : String(query).trim();
    if (!q || !str) return [{ text: str, match: false }];
    const lowerStr = str.toLowerCase();
    const lowerQ = q.toLowerCase();
    const segments = [];
    let pos = 0;
    let idx = lowerStr.indexOf(lowerQ, pos);
    while (idx !== -1) {
      if (idx > pos) segments.push({ text: str.slice(pos, idx), match: false });
      segments.push({ text: str.slice(idx, idx + q.length), match: true });
      pos = idx + q.length;
      idx = lowerStr.indexOf(lowerQ, pos);
    }
    if (pos < str.length) segments.push({ text: str.slice(pos), match: false });
    return segments;
  }

  /**
   * Komponen pencarian standar Pola Kasir v4 untuk portal UNUHA 2026.
   * Diadaptasi dari template kanonik C:\Users\RDG\.gemini\config\templates\kasir-v4-search\.
   * Mendukung panel floating/sticky otomatis (ResizeObserver), filter kategori,
   * lencana hasil (X / Y), navigasi Enter / Shift+Enter / Esc, & sorotan inline anti-XSS.
   */
  class SearchToolbar {
    #matches = [];
    #currentIdx = -1;
    #activeCategory = 'ALL';
    #query = '';
    #headerObserver = null;

    constructor(opts = {}) {
      this.inputEl = opts.inputEl || null;
      this.countBadgeEl = opts.countBadgeEl || null;
      this.navBarEl = opts.navBarEl || null;
      this.matchTextEl = opts.matchTextEl || null;
      this.prevBtnEl = opts.prevBtnEl || null;
      this.nextBtnEl = opts.nextBtnEl || null;
      this.resetBtnEl = opts.resetBtnEl || null;
      this.tabButtons = Array.isArray(opts.tabButtons) ? opts.tabButtons : [];
      this.tabAttr = opts.tabAttr || 'data-kw-cat';
      this.itemLabel = opts.itemLabel || 'kata kunci';
      this.maxMarks = typeof opts.maxMarks === 'number' ? opts.maxMarks : 500;
      this.escapeHtml = typeof opts.escapeHtml === 'function' ? opts.escapeHtml : fallbackEscapeHtml;
      this.splitHighlightSegments =
        typeof opts.splitHighlightSegments === 'function'
          ? opts.splitHighlightSegments
          : fallbackSplitHighlightSegments;
      this.onChange = typeof opts.onChange === 'function' ? opts.onChange : null;
      this.stickyHeaderEl = opts.stickyHeaderEl || null;
      this.stickyTargetEl = opts.stickyTargetEl || null;
      this.stickyCssVar = opts.stickyCssVar || '--kw-sticky-top';
      this.stickyGap = typeof opts.stickyGap === 'number' ? opts.stickyGap : 8;

      if (typeof document !== 'undefined') {
        this.#bindEvents();
        this.#observeStickyHeader();
      }
    }

    get query() { return this.#query; }
    get category() { return this.#activeCategory; }
    get matchCount() { return this.#matches.length; }

    #observeStickyHeader() {
      if (!this.stickyHeaderEl || !this.stickyTargetEl) return;
      const updateOffset = () => {
        const isStatic = window.getComputedStyle(this.stickyHeaderEl).position === 'static';
        const topPx = isStatic
          ? this.stickyGap
          : Math.ceil(this.stickyHeaderEl.getBoundingClientRect().height) + this.stickyGap;
        this.stickyTargetEl.style.setProperty(this.stickyCssVar, `${topPx}px`);
      };
      updateOffset();
      window.addEventListener('resize', updateOffset);
      if (typeof ResizeObserver !== 'undefined') {
        this.#headerObserver = new ResizeObserver(updateOffset);
        this.#headerObserver.observe(this.stickyHeaderEl);
      }
    }

    #bindEvents() {
      if (this.inputEl) {
        this.inputEl.addEventListener('input', () => {
          this.#query = this.inputEl.value.trim();
          this.#emit();
        });
        this.inputEl.addEventListener('keydown', (evt) => {
          if (evt.key === 'Enter' && this.#matches.length > 0) {
            evt.preventDefault();
            this.focusMatch(evt.shiftKey ? this.#currentIdx - 1 : this.#currentIdx + 1, true);
          } else if (evt.key === 'Escape' && this.inputEl.value) {
            evt.preventDefault();
            this.reset(false);
          }
        });
      }
      if (this.prevBtnEl) {
        this.prevBtnEl.addEventListener('click', () => this.focusMatch(this.#currentIdx - 1, true));
      }
      if (this.nextBtnEl) {
        this.nextBtnEl.addEventListener('click', () => this.focusMatch(this.#currentIdx + 1, true));
      }
      if (this.resetBtnEl) {
        this.resetBtnEl.addEventListener('click', () => this.reset(true));
      }
      this.tabButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          this.setCategory(btn.getAttribute(this.tabAttr) || 'ALL', true);
        });
      });
    }

    #emit() {
      if (this.onChange) this.onChange({ query: this.#query, category: this.#activeCategory });
    }

    setCategory(category, emit = true) {
      this.#activeCategory = category || 'ALL';
      this.tabButtons.forEach((b) => {
        const isAct = (b.getAttribute(this.tabAttr) || 'ALL') === this.#activeCategory;
        b.classList.toggle('is-active', isAct);
        b.setAttribute('aria-selected', String(isAct));
      });
      if (emit) this.#emit();
    }

    reset(refocus = false, emit = true) {
      this.#query = '';
      if (this.inputEl) this.inputEl.value = '';
      if (emit) this.#emit();
      if (refocus && this.inputEl) this.inputEl.focus();
    }

    highlightEscaped(rawText, query, counter) {
      const q = (query === undefined ? this.#query : query).trim();
      if (!q) return this.escapeHtml(rawText);
      const segs = this.splitHighlightSegments(rawText, q);
      return segs.map((seg) => {
        if (seg.match && counter.count < this.maxMarks) {
          counter.count += 1;
          counter.cardCount += 1;
          return `<mark class="search-hit">${this.escapeHtml(seg.text)}</mark>`;
        }
        return this.escapeHtml(seg.text);
      }).join('');
    }

    updateResults({ shownCount, totalCount, containerEl }) {
      if (this.countBadgeEl) {
        this.countBadgeEl.textContent = `${shownCount} / ${totalCount} ${this.itemLabel}`;
      }
      const hasQuery = this.#query.length > 0;
      this.#matches = hasQuery && containerEl
        ? Array.from(containerEl.querySelectorAll('mark.search-hit'))
        : [];
      this.#currentIdx = -1;
      if (this.navBarEl) {
        this.navBarEl.hidden = !hasQuery;
        if (hasQuery) this.focusMatch(0, false);
      }
    }

    focusMatch(index, shouldScroll = true) {
      if (!this.matchTextEl) return;
      if (!this.#matches.length) {
        this.#currentIdx = -1;
        this.matchTextEl.innerHTML = '<strong>0 kecocokan</strong>';
        if (this.prevBtnEl) this.prevBtnEl.disabled = true;
        if (this.nextBtnEl) this.nextBtnEl.disabled = true;
        return;
      }
      if (this.#currentIdx >= 0 && this.#matches[this.#currentIdx]) {
        this.#matches[this.#currentIdx].classList.remove('is-current');
      }
      this.#currentIdx = (index + this.#matches.length) % this.#matches.length;
      const activeMark = this.#matches[this.#currentIdx];
      activeMark.classList.add('is-current');
      const suffix = this.#matches.length >= this.maxMarks ? ` (maks. ${this.maxMarks} sorotan teratas)` : '';
      this.matchTextEl.innerHTML = `<strong>${this.#currentIdx + 1} / ${this.#matches.length} kecocokan</strong>${suffix}`;
      if (this.prevBtnEl) this.prevBtnEl.disabled = this.#matches.length <= 1;
      if (this.nextBtnEl) this.nextBtnEl.disabled = this.#matches.length <= 1;
      if (shouldScroll) {
        activeMark.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SearchToolbar, fallbackEscapeHtml, fallbackSplitHighlightSegments };
  }
  if (global) {
    global.LecturePortal = global.LecturePortal || {};
    global.LecturePortal.SearchToolbar = SearchToolbar;
    global.UNUHA = global.UNUHA || {};
    global.UNUHA.SearchToolbar = SearchToolbar;
  }
})(typeof window !== 'undefined' ? window : null);
