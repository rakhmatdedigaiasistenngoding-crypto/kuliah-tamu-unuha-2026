(function (global) {
  'use strict';

  const STORAGE_KEY = 'lecture_portal_timer_v21';

  /**
   * Memformat detik menjadi MM:SS (atau H:MM:SS bila >= 60 menit).
   * @param {number} totalSec
   * @returns {string}
   */
  function formatDuration(totalSec) {
    const safe = Math.max(0, Math.floor(Number(totalSec) || 0));
    const hrs = Math.floor(safe / 3600);
    const mins = Math.floor((safe % 3600) / 60);
    const secs = safe % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
  }

  /**
   * Mengevaluasi status batas waktu slide saat ini.
   * - <= budgetMin menit: normal (tanpa bingkai peringatan)
   * - > budgetMin s.d. budgetMin + 5 menit: warning (bingkai kuning)
   * - > budgetMin + 5 menit: danger (bingkai merah)
   * @param {number} slideElapsedSec
   * @param {number} budgetMin
   */
  function evaluateSlideTimerState(slideElapsedSec, budgetMin) {
    const elapsed = Math.max(0, Math.floor(Number(slideElapsedSec) || 0));
    const budgetSec = Math.max(60, Math.round((Number(budgetMin) || 5) * 60));
    const overSec = Math.max(0, elapsed - budgetSec);
    let status = 'normal';
    if (elapsed > budgetSec + 300) status = 'danger';
    else if (elapsed > budgetSec) status = 'warning';
    return { status, budgetSec, overSec };
  }

  /**
   * Timer presentasi lintas tampilan (aktif di bar atas dek & header portal).
   * Terus berjalan saat pindah slide / keluar masuk dek hingga tombol Stop (kotak merah) ditekan.
   */
  class PresentationTimer {
    #slides = [];
    #deckSlot = null;
    #portalSlot = null;
    #onStop = null;
    #running = false;
    #sessionStartMs = 0;
    #slideStartMs = 0;
    #activeSlideIndex = 0;
    #intervalId = null;
    #nowFn = () => Date.now();

    constructor({ slides, deckSlotEl, portalSlotEl, onStop, nowFn } = {}) {
      this.#slides = Array.isArray(slides) ? slides : [];
      this.#deckSlot = deckSlotEl || null;
      this.#portalSlot = portalSlotEl || null;
      this.#onStop = typeof onStop === 'function' ? onStop : null;
      if (typeof nowFn === 'function') this.#nowFn = nowFn;

      this.#bindStopDelegation(this.#deckSlot);
      this.#bindStopDelegation(this.#portalSlot);
      this.#restoreSession();
      this.render();
    }

    #bindStopDelegation(el) {
      if (!el || typeof el.addEventListener !== 'function') return;
      el.addEventListener('click', (e) => {
        if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-timer-stop]')) {
          this.stop();
        }
      });
    }

    #restoreSession() {
      try {
        if (typeof sessionStorage === 'undefined') return;
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const data = JSON.parse(raw);
        if (!data || !data.running || !data.sessionStartMs) return;
        this.#running = true;
        this.#sessionStartMs = Number(data.sessionStartMs) || this.#nowFn();
        this.#slideStartMs = Number(data.slideStartMs) || this.#sessionStartMs;
        this.#activeSlideIndex = Math.max(0, Math.min(Number(data.activeSlideIndex) || 0, Math.max(0, this.#slides.length - 1)));
        this.#ensureInterval();
      } catch {
        this.#running = false;
      }
    }

    #persist() {
      try {
        if (typeof sessionStorage === 'undefined') return;
        if (!this.#running) {
          sessionStorage.removeItem(STORAGE_KEY);
          return;
        }
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
          running: true,
          sessionStartMs: this.#sessionStartMs,
          slideStartMs: this.#slideStartMs,
          activeSlideIndex: this.#activeSlideIndex
        }));
      } catch { /* abaikan bila storage terkunci */ }
    }

    #ensureInterval() {
      if (this.#intervalId !== null || typeof setInterval !== 'function') return;
      this.#intervalId = setInterval(() => this.render(), 1000);
    }

    start(slideIndex = 0) {
      const clamped = Math.max(0, Math.min(Number(slideIndex) || 0, Math.max(0, this.#slides.length - 1)));
      if (this.#running) {
        this.setSlide(clamped);
        return;
      }
      const now = this.#nowFn();
      this.#running = true;
      this.#sessionStartMs = now;
      this.#slideStartMs = now;
      this.#activeSlideIndex = clamped;
      this.#ensureInterval();
      this.#persist();
      this.render();
    }

    setSlide(slideIndex) {
      const clamped = Math.max(0, Math.min(Number(slideIndex) || 0, Math.max(0, this.#slides.length - 1)));
      if (!this.#running) return;
      if (clamped !== this.#activeSlideIndex) {
        this.#activeSlideIndex = clamped;
        this.#slideStartMs = this.#nowFn();
        this.#persist();
      }
      this.render();
    }

    stop() {
      if (this.#intervalId !== null && typeof clearInterval === 'function') {
        clearInterval(this.#intervalId);
        this.#intervalId = null;
      }
      this.#running = false;
      this.#sessionStartMs = 0;
      this.#slideStartMs = 0;
      this.#activeSlideIndex = 0;
      this.#persist();
      this.render();
      if (this.#onStop) this.#onStop();
    }

    getState() {
      if (!this.#running) {
        return { running: false, totalSec: 0, slideSec: 0, slideIndex: 0, slideNumber: 1, budgetMin: 0, status: 'idle', overSec: 0 };
      }
      const now = this.#nowFn();
      const totalSec = Math.max(0, Math.floor((now - this.#sessionStartMs) / 1000));
      const slideSec = Math.max(0, Math.floor((now - this.#slideStartMs) / 1000));
      const slideMeta = this.#slides[this.#activeSlideIndex] || { id: this.#activeSlideIndex + 1, durationMin: 5 };
      const budgetMin = Number(slideMeta.durationMin) || 5;
      const ev = evaluateSlideTimerState(slideSec, budgetMin);
      return {
        running: true,
        totalSec,
        slideSec,
        slideIndex: this.#activeSlideIndex,
        slideNumber: Number(slideMeta.id) || (this.#activeSlideIndex + 1),
        budgetMin,
        budgetSec: ev.budgetSec,
        overSec: ev.overSec,
        status: ev.status
      };
    }

    #buildMarkup(st) {
      const num = String(st.slideNumber).padStart(2, '0');
      const totalStr = formatDuration(st.totalSec);
      const slideStr = formatDuration(st.slideSec);
      const budgetStr = formatDuration(st.budgetSec);
      const statusLabel = st.status === 'danger'
        ? ` • Lewat >5 menit`
        : st.status === 'warning'
          ? ` • Lewat jatah slide`
          : '';
      return `<div class="pres-timer-box is-${st.status}" role="status" aria-live="off" title="Durasi total presentasi & jatah Slide ${num} (${st.budgetMin} menit)${statusLabel}"><span class="pres-timer-total">${totalStr}</span><span class="pres-timer-sep">•</span><span class="pres-timer-slide">S${num}: ${slideStr}/${budgetStr}</span></div><button type="button" class="pres-timer-stop" data-timer-stop aria-label="Hentikan Timer Presentasi" title="Hentikan Timer Presentasi"><span class="pres-timer-stop-sq" aria-hidden="true"></span></button>`;
    }

    render() {
      const st = this.getState();
      const applySlot = (el) => {
        if (!el) return;
        if (!st.running) {
          el.hidden = true;
          el.innerHTML = '';
          el.setAttribute('data-timer-status', 'idle');
          return;
        }
        el.hidden = false;
        el.setAttribute('data-timer-status', st.status);
        el.innerHTML = this.#buildMarkup(st);
      };
      applySlot(this.#deckSlot);
      applySlot(this.#portalSlot);
    }
  }

  const TimerApi = Object.freeze({
    STORAGE_KEY,
    formatDuration,
    evaluateSlideTimerState,
    PresentationTimer
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = TimerApi;
  }
  if (global) {
    global.LecturePortal = global.LecturePortal || {};
    global.LecturePortal.PresentationTimer = PresentationTimer;
    global.LecturePortal.TimerHelpers = TimerApi;
    global.UNUHA = global.UNUHA || {};
    global.UNUHA.PresentationTimer = PresentationTimer;
  }
})(typeof window !== 'undefined' ? window : null);
