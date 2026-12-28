(function (global) {
  'use strict';

  /**
   * Mengelola state, navigasi, penskalaan kanvas 1280×720, & modal Dek Presentasi.
   * Rendering isi setiap slide didelegasikan penuh ke SlideRendererRegistry (Open/Closed Principle).
   */
  class DeckController {
    #currentIndex = 0;
    #isOpen = false;
    #s3Step = 0;
    #pollSlideTopicId = 'poll_lang';
    #researchEngineId = 'rule';
    #s9Tab = 'so2025';
    #s12Case = 'config';
    #s13Lang = 'ts';
    #s14Lang = 'ts';
    #zoomScale = 1;
    #zoomScope = 's12';
    #zoomMode = 'bad';
    #pollData = {};
    #publicQuestions = [];
    #aiImageStatus = { before: false, after: false };
    #resizeObserver = null;
    #laserOn = true;
    #laserDot = null;

    constructor({ config, core, data, examples, adapter, timer, zoomView, slideRegistry }) {
      this.config = config;
      this.core = core;
      this.data = data;
      this.examples = examples || { EXAMPLES: {}, SLIDE_GLOSSARY: {}, KEYWORDS_DICT: {}, SLIDE_KEYWORDS: {} };
      this.adapter = adapter;
      this.timer = timer || null;
      const fallbackApi = global && ((global.LecturePortal && global.LecturePortal.SlideRegistry) || (global.UNUHA && global.UNUHA.SlideRegistry));
      const ns = (global && (global.LecturePortal || global.UNUHA)) || {};
      this.zoomView = zoomView || ns.ZoomView;
      this.slideRegistry = slideRegistry || (fallbackApi && fallbackApi.defaultRegistry);
      this.renderCodeLines = (fallbackApi && fallbackApi.helpers && fallbackApi.helpers.renderCodeLines)
        || ((code, esc) => `<pre>${esc(code)}</pre>`);

      this.overlay = document.getElementById('deckOverlay');
      this.viewport = document.getElementById('deckViewport');
      this.stageShell = document.getElementById('deckStageShell');
      this.stage = document.getElementById('deckStage');
      this.progressFill = document.getElementById('deckProgressFill');
      this.counterEl = document.getElementById('deckCounter');
      this.episodeEl = document.getElementById('deckEpisodeBadge');
      this.btnPrev = document.getElementById('deckPrev');
      this.btnNext = document.getElementById('deckNext');
      this.edgePrev = document.getElementById('deckEdgePrev');
      this.edgeNext = document.getElementById('deckEdgeNext');
      this.btnGrid = document.getElementById('deckGridBtn');
      this.btnFullscreen = document.getElementById('deckFullscreenBtn');
      this.btnClose = document.getElementById('deckCloseBtn');
      this.btnLaser = document.getElementById('deckLaserBtn');

      this.gridModal = document.getElementById('gridModal');
      this.gridContent = document.getElementById('gridModalContent');
      this.gridClose = document.getElementById('gridModalClose');

      this.zoomModal = document.getElementById('zoomModal');
      this.zoomTitle = document.getElementById('zoomModalTitle');
      this.zoomBody = document.getElementById('zoomModalBody');
      this.zoomLevelLabel = document.getElementById('zoomLevelLabel');
      this.zoomInBtn = document.getElementById('zoomInBtn');
      this.zoomOutBtn = document.getElementById('zoomOutBtn');
      this.zoomResetBtn = document.getElementById('zoomResetBtn');
      this.zoomCloseBtn = document.getElementById('zoomModalClose');

      this.exampleModal = document.getElementById('exampleModal');
      this.exampleTitle = document.getElementById('exampleModalTitle');
      this.exampleBadge = document.getElementById('exampleModalBadge');
      this.exampleBody = document.getElementById('exampleModalBody');
      this.exampleClose = document.getElementById('exampleModalClose');

      this.#preloadAiImages();
      this.#bindControls();
      this.#bindLaserPointer();
      this.#bindModals();
      this.#bindStageClicks();
      this.#bindTouchSwipe();
      this.#bindResize();
      this.#bindKeyboard();
    }

    #preloadAiImages() {
      if (!this.config.HAS_AI_COMPARE_IMAGES) return;
      const imgs = this.config.AI_COMPARE_IMAGES;
      ['before', 'after'].forEach((side) => {
        const src = imgs && imgs[side];
        if (!src) return;
        const testImg = new Image();
        testImg.onload = () => {
          this.#aiImageStatus[side] = true;
          if (this.#isOpen && this.#currentIndex === 11) this.#renderCurrentSlide();
        };
        testImg.onerror = () => { this.#aiImageStatus[side] = false; };
        testImg.src = src;
      });
    }

    #bindControls() {
      this.btnPrev.addEventListener('click', () => this.prev());
      this.btnNext.addEventListener('click', () => this.next());
      if (this.edgePrev) this.edgePrev.addEventListener('click', () => this.prev());
      if (this.edgeNext) this.edgeNext.addEventListener('click', () => this.next());
      this.btnGrid.addEventListener('click', () => this.openGrid());
      this.btnFullscreen.addEventListener('click', () => this.toggleFullscreen());
      this.btnClose.addEventListener('click', () => this.close());
      if (this.btnLaser) this.btnLaser.addEventListener('click', () => this.toggleLaser());
    }

    #bindLaserPointer() {
      const dot = document.createElement('div');
      dot.className = 'deck-laser-dot';
      dot.setAttribute('aria-hidden', 'true');
      dot.hidden = true;
      document.body.appendChild(dot);
      this.#laserDot = dot;
      this.#syncLaserUi();

      const targets = [this.stage, this.exampleModal, this.zoomModal].filter(Boolean);
      targets.forEach((el) => {
        el.addEventListener('mousemove', (e) => {
          if (!this.#laserOn || window.innerWidth <= 768) { dot.hidden = true; return; }
          dot.style.left = `${e.clientX}px`;
          dot.style.top = `${e.clientY}px`;
          dot.hidden = false;
        });
        el.addEventListener('mouseleave', () => { dot.hidden = true; });
      });
    }

    #syncLaserUi() {
      [this.stage, this.exampleModal, this.zoomModal].forEach((el) => {
        if (el) el.classList.toggle('is-laser-on', this.#laserOn);
      });
      if (this.btnLaser) {
        this.btnLaser.classList.toggle('is-laser-active', this.#laserOn);
        this.btnLaser.setAttribute('aria-pressed', this.#laserOn ? 'true' : 'false');
      }
      if (!this.#laserOn && this.#laserDot) this.#laserDot.hidden = true;
    }

    toggleLaser() {
      this.#laserOn = !this.#laserOn;
      this.#syncLaserUi();
    }

    #bindModals() {
      this.gridClose.addEventListener('click', () => this.closeGrid());
      this.gridModal.addEventListener('click', (e) => { if (e.target === this.gridModal) this.closeGrid(); });
      this.zoomCloseBtn.addEventListener('click', () => this.closeZoom());
      this.zoomModal.addEventListener('click', (e) => { if (e.target === this.zoomModal) this.closeZoom(); });
      this.zoomInBtn.addEventListener('click', () => this.#setZoom(this.#zoomScale + 0.25));
      this.zoomOutBtn.addEventListener('click', () => this.#setZoom(this.#zoomScale - 0.25));
      this.zoomResetBtn.addEventListener('click', () => this.#setZoom(1));
      this.zoomModal.querySelectorAll('[data-zoom-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.#zoomMode = btn.getAttribute('data-zoom-mode');
          this.#renderZoomModal();
        });
      });
      if (this.exampleClose && this.exampleModal) {
        this.exampleClose.addEventListener('click', () => this.closeExample());
        this.exampleModal.addEventListener('click', (e) => { if (e.target === this.exampleModal) this.closeExample(); });
      }
      if (this.exampleBody) {
        this.exampleBody.addEventListener('click', (e) => {
          const tabBtn = e.target.closest('[data-ex-tab]');
          if (!tabBtn) return;
          const targetKey = tabBtn.getAttribute('data-ex-tab');
          this.exampleBody.querySelectorAll('[data-ex-tab]').forEach((b) => {
            const active = b === tabBtn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          this.exampleBody.querySelectorAll('[data-ex-panel]').forEach((p) => {
            p.hidden = p.getAttribute('data-ex-panel') !== targetKey;
          });
        });
      }
    }

    #handleStageAction(action, val) {
      if (action === 's2-poll') { this.#pollSlideTopicId = val; this.#renderCurrentSlide(); }
      else if (action === 's3-reveal') { this.#s3Step = val === '1' ? 1 : 0; this.#renderCurrentSlide(); }
      else if (action === 's6-engine') { this.#researchEngineId = val; this.#renderCurrentSlide(); }
      else if (action === 's9-tab') { this.#s9Tab = val; this.#renderCurrentSlide(); }
      else if (action === 's12-case') { this.#s12Case = val; this.#renderCurrentSlide(); }
      else if (action === 's13-lang') { this.#s13Lang = val; this.#renderCurrentSlide(); }
      else if (action === 's14-lang') { this.#s14Lang = val; this.#renderCurrentSlide(); }
      else if (action === 's12-zoom') this.openZoom(val, 's12');
      else if (action === 's13-zoom') this.openZoom(val, 's13');
      else if (action === 's14-zoom') this.openZoom(val, 's14');
      else if (action === 'open-example') this.openExample(val);
      else if (action === 'open-keyword' && typeof this.onOpenKeyword === 'function') this.onOpenKeyword(val, this.#currentIndex);
      else if (action === 's17-refresh') this.refreshLiveData();
      else if (action === 'open-poll-portal') { this.close(); if (typeof this.onNavigatePortal === 'function') this.onNavigatePortal('polling'); }
      else if (action === 'open-qa-portal') { this.close(); if (typeof this.onNavigatePortal === 'function') this.onNavigatePortal('qa'); }
    }

    #bindStageClicks() {
      this.stage.addEventListener('click', (e) => {
        const target = e.target.closest('[data-action]');
        if (target) {
          this.#handleStageAction(target.getAttribute('data-action'), target.getAttribute('data-value'));
          return;
        }
        if (window.innerWidth <= 768) return;
        if (e.target.closest('a, button, input, textarea, select, pre, code')) return;
        if (window.getSelection && window.getSelection().toString()) return;
        const rect = this.stage.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width;
        if (relX <= 0.16) this.prev();
        else if (relX >= 0.84) this.next();
      });
    }

    #bindTouchSwipe() {
      const host = this.viewport || this.stage;
      if (!host || !this.core || typeof this.core.detectHorizontalSwipe !== 'function') return;
      let start = null;
      const modalOpen = () => [this.gridModal, this.zoomModal, this.exampleModal].some((m) => m && m.classList.contains('is-open'));
      host.addEventListener('touchstart', (e) => {
        if (!this.#isOpen || !e.touches || e.touches.length !== 1 || modalOpen()) { start = null; return; }
        const t = e.target;
        if (t && t.closest && t.closest('input, textarea, select, button, a')) { start = null; return; }
        for (let cur = t; cur && cur !== host; cur = cur.parentElement) {
          if (cur.matches && cur.matches('pre, code, table, .code-box, .s-code-lg') && cur.scrollWidth > cur.clientWidth + 4) { start = null; return; }
        }
        start = { x: e.touches[0].clientX, y: e.touches[0].clientY, time: Date.now() };
      }, { passive: true });
      host.addEventListener('touchend', (e) => {
        if (!start || !e.changedTouches || !e.changedTouches.length) { start = null; return; }
        const dir = this.core.detectHorizontalSwipe(start.x, start.y, e.changedTouches[0].clientX, e.changedTouches[0].clientY, { elapsedMs: Date.now() - start.time });
        start = null;
        if (dir === 'left') this.next(); else if (dir === 'right') this.prev();
      }, { passive: true });
    }

    #bindResize() {
      window.addEventListener('resize', () => { if (this.#isOpen) this.#updateStageScale(); });
      document.addEventListener('fullscreenchange', () => { if (this.#isOpen) this.#updateStageScale(); });
      if (typeof ResizeObserver !== 'undefined' && this.viewport) {
        this.#resizeObserver = new ResizeObserver(() => { if (this.#isOpen) this.#updateStageScale(); });
        this.#resizeObserver.observe(this.viewport);
      }
    }

    #bindKeyboard() {
      document.addEventListener('keydown', (e) => {
        if (this.exampleModal && this.exampleModal.classList.contains('is-open')) {
          if (e.key === 'Escape') this.closeExample();
          return;
        }
        if (this.zoomModal.classList.contains('is-open')) {
          if (e.key === 'Escape') this.closeZoom();
          if (e.key === '+' || e.key === '=') this.#setZoom(this.#zoomScale + 0.25);
          if (e.key === '-') this.#setZoom(this.#zoomScale - 0.25);
          if (e.key === '0') this.#setZoom(1);
          return;
        }
        if (!this.#isOpen) return;
        if (this.gridModal.classList.contains('is-open')) {
          if (e.key === 'Escape' || e.key.toLowerCase() === 'g') this.closeGrid();
          return;
        }
        const tag = (e.target && e.target.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

        if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); this.next(); }
        else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); this.prev(); }
        else if (e.key === 'Home') { e.preventDefault(); this.goTo(0); }
        else if (e.key === 'End') { e.preventDefault(); this.goTo(this.data.SLIDES.length - 1); }
        else if (e.key.toLowerCase() === 'g') { e.preventDefault(); this.openGrid(); }
        else if (e.key.toLowerCase() === 'f') { e.preventDefault(); this.toggleFullscreen(); }
        else if (e.key.toLowerCase() === 'l') { e.preventDefault(); this.toggleLaser(); }
        else if (e.key === 'Escape') this.close();
      });
    }

    syncState({ pollData, publicQuestions }) {
      if (pollData) this.#pollData = pollData;
      if (publicQuestions) this.#publicQuestions = publicQuestions;
      if (this.#isOpen && (this.#currentIndex === 1 || this.#currentIndex === 16)) this.#renderCurrentSlide();
    }

    async refreshLiveData() {
      try {
        const [pRes, qRes] = await Promise.all([this.adapter.fetchPollSummary(), this.adapter.fetchPublicQuestions()]);
        if (pRes && pRes.polls) this.#pollData = pRes.polls;
        if (qRes && qRes.questions) this.#publicQuestions = qRes.questions;
        if (this.#isOpen) this.#renderCurrentSlide();
      } catch { /* pertahankan cache lokal bila offline */ }
    }

    #updateStageScale() {
      if (!this.viewport || !this.stageShell || !this.stage) return;
      if (window.innerWidth <= 768) {
        this.stageShell.style.width = '';
        this.stageShell.style.height = '';
        this.stage.style.transform = '';
        return;
      }
      const vpRect = this.viewport.getBoundingClientRect();
      if (vpRect.width <= 0 || vpRect.height <= 0) return;
      const cs = window.getComputedStyle(this.viewport);
      const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
      const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
      const scale = Math.min(1.5, Math.max(240, vpRect.width - padX) / 1280, Math.max(160, vpRect.height - padY) / 720);
      this.stageShell.style.width = `${Math.floor(1280 * scale)}px`;
      this.stageShell.style.height = `${Math.floor(720 * scale)}px`;
      this.stage.style.transform = `scale(${scale})`;
    }

    open(startIndex = 0) {
      this.#isOpen = true;
      this.#currentIndex = Math.max(0, Math.min(startIndex, this.data.SLIDES.length - 1));
      if (this.#currentIndex === 2) this.#s3Step = 0;
      this.overlay.classList.add('is-open');
      this.overlay.setAttribute('aria-hidden', 'false');
      document.body.classList.add('deck-active');
      if (this.timer) this.timer.start(this.#currentIndex);
      this.#renderCurrentSlide();
      this.#updateStageScale();
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => this.#updateStageScale());
      this.refreshLiveData();
    }

    close() {
      this.#isOpen = false;
      this.closeGrid();
      this.closeZoom();
      this.closeExample();
      if (this.#laserDot) this.#laserDot.hidden = true;
      this.overlay.classList.remove('is-open');
      this.overlay.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('deck-active');
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    }

    goTo(index) {
      this.#currentIndex = Math.max(0, Math.min(index, this.data.SLIDES.length - 1));
      if (this.#currentIndex === 2) this.#s3Step = 0;
      if (this.timer) this.timer.setSlide(this.#currentIndex);
      this.#renderCurrentSlide();
      this.stage.scrollTop = 0;
    }

    next() {
      if (this.#currentIndex === 2 && this.#s3Step === 0) { this.#s3Step = 1; this.#renderCurrentSlide(); return; }
      if (this.#currentIndex < this.data.SLIDES.length - 1) {
        this.#currentIndex += 1;
        if (this.#currentIndex === 2) this.#s3Step = 0;
        if (this.timer) this.timer.setSlide(this.#currentIndex);
        this.#renderCurrentSlide();
        this.stage.scrollTop = 0;
      }
    }

    prev() {
      if (this.#currentIndex === 2 && this.#s3Step === 1) { this.#s3Step = 0; this.#renderCurrentSlide(); return; }
      if (this.#currentIndex > 0) {
        this.#currentIndex -= 1;
        if (this.#currentIndex === 2) this.#s3Step = 1;
        if (this.timer) this.timer.setSlide(this.#currentIndex);
        this.#renderCurrentSlide();
        this.stage.scrollTop = 0;
      }
    }

    toggleFullscreen() {
      if (!document.fullscreenElement) this.overlay.requestFullscreen?.().catch(() => {});
      else document.exitFullscreen?.().catch(() => {});
    }

    openGrid() {
      const esc = this.core.escapeHtml;
      this.gridContent.innerHTML = this.data.SLIDES.map((s, i) => `
        <button type="button" class="grid-thumb ${i === this.#currentIndex ? 'is-active' : ''}" data-grid-index="${i}">
          <span class="grid-thumb-num">${String(s.id).padStart(2, '0')}</span>
          <span class="grid-thumb-ep">${esc(s.episode)}</span>
          <span class="grid-thumb-title">${esc(s.shortTitle)}</span>
        </button>
      `).join('');
      this.gridContent.querySelectorAll('[data-grid-index]').forEach((btn) => {
        btn.addEventListener('click', () => { this.goTo(Number(btn.getAttribute('data-grid-index'))); this.closeGrid(); });
      });
      this.gridModal.classList.add('is-open');
      this.gridModal.setAttribute('aria-hidden', 'false');
    }

    closeGrid() {
      this.gridModal.classList.remove('is-open');
      this.gridModal.setAttribute('aria-hidden', 'true');
    }

    openExample(key) {
      if (!this.exampleModal) return;
      const map = this.examples.EXAMPLES;
      if (!map || !Object.prototype.hasOwnProperty.call(map, key)) return;
      const item = map[key];
      this.exampleBadge.textContent = item.badge;
      this.exampleTitle.textContent = item.title;
      this.exampleBody.innerHTML = `<p class="ex-summary">${this.core.escapeHtml(item.summary)}</p>${item.html}`;
      this.exampleModal.classList.add('is-open');
      this.exampleModal.setAttribute('aria-hidden', 'false');
    }

    closeExample() {
      if (!this.exampleModal) return;
      if (this.#laserDot && !this.#isOpen) this.#laserDot.hidden = true;
      this.exampleModal.classList.remove('is-open');
      this.exampleModal.setAttribute('aria-hidden', 'true');
    }

    openZoom(side, scope = 's12') {
      this.#zoomScope = scope;
      this.#zoomMode = side === 'both' ? 'both' : (side === 'after' || side === 'good') ? 'good' : 'bad';
      this.#zoomScale = 1;
      this.#renderZoomModal();
      this.zoomModal.classList.add('is-open');
      this.zoomModal.setAttribute('aria-hidden', 'false');
      this.zoomBody.scrollLeft = 0;
      this.zoomBody.scrollTop = 0;
      this.#applyZoom();
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => this.#applyZoom());
    }

    #renderZoomModal() {
      if (!this.zoomView) return;
      const out = this.zoomView.buildZoomContent({
        scope: this.#zoomScope,
        mode: this.#zoomMode,
        data: this.data,
        config: this.config,
        state: { s12Case: this.#s12Case, s13Lang: this.#s13Lang, s14Lang: this.#s14Lang, aiImageStatus: this.#aiImageStatus },
        esc: this.core.escapeHtml,
        renderCodeLines: this.renderCodeLines
      });
      this.zoomTitle.textContent = out.title;
      this.zoomBody.innerHTML = out.html;
      this.zoomModal.querySelectorAll('[data-zoom-mode]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.getAttribute('data-zoom-mode') === this.#zoomMode);
      });
      this.#applyZoom();
    }

    #setZoom(next) {
      this.#zoomScale = Math.max(0.75, Math.min(2.25, Math.round(next * 100) / 100));
      this.#applyZoom();
    }

    #applyZoom() {
      const stage = document.getElementById('zoomStage');
      const canvas = document.getElementById('zoomCanvas');
      if (stage && canvas && this.zoomBody) {
        const avail = Math.max(300, this.zoomBody.clientWidth - 36);
        const targetW = this.#zoomMode === 'both' ? 980 : 880;
        const baseW = Math.min(targetW, avail);
        canvas.style.width = `${baseW}px`;
        canvas.style.transform = 'none';
        const baseH = Math.max(220, canvas.scrollHeight);
        const scaledW = Math.ceil(baseW * this.#zoomScale);
        const scaledH = Math.ceil(baseH * this.#zoomScale);
        stage.style.width = `${scaledW}px`;
        stage.style.height = `${scaledH}px`;
        stage.style.margin = scaledW > avail ? '0' : '0 auto';
        canvas.style.transformOrigin = 'top left';
        canvas.style.transform = `scale(${this.#zoomScale})`;
      }
      this.zoomLevelLabel.textContent = `${Math.round(this.#zoomScale * 100)}%`;
    }

    closeZoom() {
      this.zoomModal.classList.remove('is-open');
      this.zoomModal.setAttribute('aria-hidden', 'true');
    }

    #buildGlossaryHtml(slideId) {
      const ids = this.examples.SLIDE_KEYWORDS && this.examples.SLIDE_KEYWORDS[slideId];
      const dict = this.examples.KEYWORDS_DICT || {};
      if (!Array.isArray(ids) || ids.length === 0) return '';
      const esc = this.core.escapeHtml;
      const chips = ids
        .map((id) => (Object.prototype.hasOwnProperty.call(dict, id) ? dict[id] : null))
        .filter(Boolean)
        .map((kw) => `<button type="button" class="gloss-chip is-link" data-action="open-keyword" data-value="${esc(kw.id)}" title="${esc(kw.full)} — klik untuk penjelasan lengkap">${esc(kw.term)}</button>`)
        .join('');
      return chips ? `<div class="slide-glossary"><span class="gloss-label">Kata Kunci:</span>${chips}</div>` : '';
    }

    #renderCurrentSlide() {
      const total = this.data.SLIDES.length;
      const meta = this.data.SLIDES[this.#currentIndex];
      const numStr = String(meta.id).padStart(2, '0');
      this.progressFill.style.width = `${((this.#currentIndex + 1) / total) * 100}%`;
      this.counterEl.textContent = `${numStr} / ${String(total).padStart(2, '0')}`;
      this.episodeEl.textContent = `${meta.episode} • ${meta.epIndex}`;

      const atStart = this.#currentIndex === 0;
      const atEnd = this.#currentIndex === total - 1;
      this.btnPrev.disabled = atStart;
      this.btnNext.disabled = atEnd;
      if (this.edgePrev) this.edgePrev.disabled = atStart;
      if (this.edgeNext) this.edgeNext.disabled = atEnd;

      const ctx = {
        esc: this.core.escapeHtml,
        meta,
        config: this.config,
        core: this.core,
        data: this.data,
        state: {
          s3Step: this.#s3Step,
          pollSlideTopicId: this.#pollSlideTopicId,
          researchEngineId: this.#researchEngineId,
          s9Tab: this.#s9Tab,
          s12Case: this.#s12Case,
          s13Lang: this.#s13Lang,
          s14Lang: this.#s14Lang,
          pollData: this.#pollData,
          publicQuestions: this.#publicQuestions,
          aiImageStatus: this.#aiImageStatus
        }
      };

      const bodyHtml = this.slideRegistry ? this.slideRegistry.render(meta.id, ctx) : '<div class="s-layout"><h2>Registry slide belum dimuat</h2></div>';
      if (meta.id === 1) {
        this.stage.innerHTML = `<div class="slide-frame is-cover" data-slide-id="1">${bodyHtml}</div>`;
      } else {
        this.stage.innerHTML = `<div class="slide-frame" data-slide-id="${meta.id}"><div class="slide-watermark" aria-hidden="true">${numStr}</div><div class="slide-frame-body">${bodyHtml}</div>${this.#buildGlossaryHtml(meta.id)}</div>`;
      }
      this.#updateStageScale();
    }
  }

  if (global) {
    global.LecturePortal = global.LecturePortal || {};
    global.LecturePortal.DeckController = DeckController;
    global.UNUHA = global.UNUHA || {};
    global.UNUHA.DeckController = DeckController;
  }
})(typeof window !== 'undefined' ? window : null);
