(function (global) {
  'use strict';

  const THEME_STORAGE_KEY = 'unuha_2026_theme';

  /**
   * Orkestrator Portal Web (di luar mode presentasi).
   * Mendelegasikan tampilan ke komponen terpisah: PollView, QaView, ResearchToolsView, & SearchToolbar.
   */
  class PortalController {
    #pollData = {};
    #publicQuestions = [];
    #susSummary = null;
    #qaFilter = 'ALL';
    #moderatorPin = '';
    #moderatorQuestions = [];
    #activeReplyId = '';
    #clientToken = '';
    #theme = 'light';
    #kwHighlightId = '';
    #kwToolbar = null;
    #returnSlideIndex = null;
    #archBpTab = 'c4';
    #allowArchitectureTab = false;

    constructor({ config, core, data, examples, adapter, deckController, views, allowArchitectureTab }) {
      this.config = config;
      this.core = core;
      this.data = data;
      this.examples = examples || { KEYWORDS_DICT: {}, SLIDE_KEYWORDS: {} };
      this.adapter = adapter;
      this.deck = deckController;
      const ns = (global && (global.LecturePortal || global.UNUHA)) || {};
      this.pollView = (views && views.pollView) || ns.PollView;
      this.qaView = (views && views.qaView) || ns.QaView;
      this.researchView = (views && views.researchView) || ns.ResearchToolsView;
      this.keywordsView = (views && views.keywordsView) || ns.KeywordsView;
      this.architectureView = (views && views.architectureView) || ns.ArchitectureView;
      this.mediaView = (views && views.mediaView) || ns.MediaView;
      this.ToolbarClass = (views && views.SearchToolbar) || ns.SearchToolbar;
      this.#allowArchitectureTab = typeof allowArchitectureTab === 'boolean'
        ? allowArchitectureTab
        : Boolean(this.core && typeof this.core.isLocalPreviewEnvironment === 'function' && this.core.isLocalPreviewEnvironment(global && global.location));

      this.deck.onNavigatePortal = (tabId) => this.switchTab(tabId);
      this.deck.onOpenKeyword = (keywordId, slideIndex) => this.openKeywordGuide(keywordId, slideIndex);

      this.#clientToken = this.#getOrCreateClientToken();
      this.toastEl = document.getElementById('toastBox');
      this.btnBackToTop = document.getElementById('btnBackToTop');
      this.btnThemeToggle = document.getElementById('btnThemeToggle');
      this.deckThemeBtn = document.getElementById('deckThemeBtn');

      this.#initTheme();
      this.#renderStaticInfo();
      this.#bindNavigation();
      this.#bindQaForm();
      this.#bindModeratorLogin();
      this.#bindKeywordNavigation();
      this.loadAllData();
    }

    #initTheme() {
      let saved = 'light';
      try {
        const raw = localStorage.getItem(THEME_STORAGE_KEY);
        if (raw === 'dark' || raw === 'light') saved = raw;
      } catch { /* default light */ }
      this.applyTheme(saved);
    }

    applyTheme(nextTheme) {
      this.#theme = nextTheme === 'dark' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', this.#theme);
      try { localStorage.setItem(THEME_STORAGE_KEY, this.#theme); } catch { /* abaikan */ }
      const sunIco = '<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
      const moonIco = '<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
      const markup = this.#theme === 'dark' ? `${sunIco}<span>Terang</span>` : `${moonIco}<span>Gelap</span>`;
      if (this.btnThemeToggle) this.btnThemeToggle.innerHTML = markup;
      if (this.deckThemeBtn) this.deckThemeBtn.innerHTML = markup;
    }

    toggleTheme() {
      this.applyTheme(this.#theme === 'dark' ? 'light' : 'dark');
    }

    #getOrCreateClientToken() {
      const key = 'unuha_2026_client_token';
      try {
        let tok = localStorage.getItem(key);
        if (!tok) {
          tok = `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
          localStorage.setItem(key, tok);
        }
        return tok;
      } catch {
        return `u_mem_${Math.random().toString(36).slice(2, 8)}`;
      }
    }

    #showToast(msg, kind = 'info') {
      if (!this.toastEl) return;
      this.toastEl.textContent = msg;
      this.toastEl.className = `toast is-show is-${kind}`;
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => { this.toastEl.classList.remove('is-show'); }, 3600);
    }

    #renderStaticInfo() {
      const modeBadge = document.getElementById('dataModeBadge');
      if (modeBadge) {
        const isLive = this.adapter.modeName === 'apps-script';
        modeBadge.textContent = isLive ? 'Terhubung ke Google Sheet Live' : 'Mode Demo Lokal';
        modeBadge.className = `pill ${isLive ? 'pill-emerald' : 'pill-amber'}`;
      }
      const topikSelect = document.getElementById('qaTopik');
      if (topikSelect) {
        topikSelect.innerHTML = this.config.QUESTION_TOPICS.map(
          (t) => `<option value="${this.core.escapeHtml(t)}">${this.core.escapeHtml(t)}</option>`
        ).join('');
      }
      const modHint = document.getElementById('modDemoHint');
      if (modHint) {
        if (this.adapter.modeName === 'apps-script') {
          modHint.hidden = true;
          modHint.textContent = '';
        } else {
          modHint.hidden = false;
          modHint.innerHTML = `Mode Demo Lokal: gunakan PIN <code>${this.core.escapeHtml(this.config.EVENT.demoPinHint)}</code>`;
        }
      }
      this.#applyConfigToDom();
      this.#syncArchitectureVisibility();
      this.#renderReferencesTab();
      this.#renderSusWidget();
      if (this.mediaView) this.mediaView.mountMediaSection({ container: document.getElementById('mediaLiveShowcase'), config: this.config, core: this.core, isLocal: this.#allowArchitectureTab });
      if (this.#allowArchitectureTab) this.#renderArchitectureBlueprints();
    }

    #syncArchitectureVisibility() {
      const show = this.#allowArchitectureTab;
      document.querySelectorAll('[data-portal-tab="architecture"]').forEach((btn) => {
        btn.hidden = !show;
        btn.setAttribute('aria-hidden', show ? 'false' : 'true');
      });
      const sec = document.getElementById('section-architecture');
      if (sec) {
        sec.hidden = !show;
        if (!show) sec.classList.remove('is-active');
      }
    }

    #applyConfigToDom() {
      const ev = this.config.EVENT || {};
      const has = (k) => k && Object.prototype.hasOwnProperty.call(ev, k) && ev[k];
      document.querySelectorAll('[data-cfg]').forEach((el) => { const k = el.getAttribute('data-cfg'); if (has(k)) el.textContent = String(ev[k]); });
      document.querySelectorAll('[data-cfg-src]').forEach((el) => { const k = el.getAttribute('data-cfg-src'); if (has(k)) el.setAttribute('src', String(ev[k])); });
      document.querySelectorAll('[data-cfg-href]').forEach((el) => { const k = el.getAttribute('data-cfg-href'); if (has(k)) el.setAttribute('href', String(ev[k])); });
      document.querySelectorAll('[data-cfg-mailto]').forEach((el) => {
        const k = el.getAttribute('data-cfg-mailto');
        if (has(k)) { el.setAttribute('href', `mailto:${ev[k]}`); el.textContent = String(ev[k]); }
      });
    }

    #renderArchitectureBlueprints() {
      if (!this.architectureView) return;
      this.architectureView.renderArchitectureSection({
        container: document.getElementById('archLiveShowcase'),
        config: this.config,
        core: this.core,
        adapter: this.adapter,
        susSummary: this.#susSummary,
        activeBpTab: this.#archBpTab,
        onSelectBpTab: (tabId) => { this.#archBpTab = tabId || 'c4'; this.#renderArchitectureBlueprints(); },
        onNavigatePortal: (tabId) => this.switchTab(tabId)
      });
    }

    #bindNavigation() {
      if (this.btnThemeToggle) this.btnThemeToggle.addEventListener('click', () => this.toggleTheme());
      if (this.deckThemeBtn) this.deckThemeBtn.addEventListener('click', () => this.toggleTheme());
      document.querySelectorAll('[data-portal-tab]').forEach((btn) => {
        btn.addEventListener('click', () => this.switchTab(btn.getAttribute('data-portal-tab')));
      });
      document.querySelectorAll('[data-open-deck]').forEach((btn) => {
        btn.addEventListener('click', () => this.deck.open(Number(btn.getAttribute('data-open-deck') || 0)));
      });
      const btnRefreshPoll = document.getElementById('btnRefreshPolls');
      if (btnRefreshPoll) btnRefreshPoll.addEventListener('click', () => this.loadPolls(true));
      const btnResetDemo = document.getElementById('btnResetDemo');
      if (btnResetDemo) {
        if (this.adapter.modeName !== 'local-demo') btnResetDemo.hidden = true;
        else {
          btnResetDemo.addEventListener('click', () => {
            this.adapter.resetDemoData();
            this.#moderatorPin = '';
            this.#moderatorQuestions = [];
            this.#activeReplyId = '';
            this.#renderModeratorPanel();
            this.loadAllData();
            this.#showToast('Data demo lokal berhasil dikembalikan ke kondisi awal.', 'success');
          });
        }
      }
      if (this.btnBackToTop) {
        window.addEventListener('scroll', () => { this.btnBackToTop.classList.toggle('is-visible', window.scrollY > 160); }, { passive: true });
        this.btnBackToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
      }
    }

    #bindQaForm() {
      const qaForm = document.getElementById('qaForm');
      const qaText = document.getElementById('qaPertanyaan');
      const qaCounter = document.getElementById('qaCharCounter');
      if (qaText && qaCounter) {
        qaText.addEventListener('input', () => { qaCounter.textContent = `${qaText.value.length} / ${this.core.MAX_QUESTION_LENGTH}`; });
      }
      if (qaForm) {
        qaForm.addEventListener('submit', async (e) => {
          e.preventDefault();
          const submitBtn = qaForm.querySelector('button[type="submit"]');
          const payload = { nama: document.getElementById('qaNama').value, prodi: document.getElementById('qaProdi').value, topik: document.getElementById('qaTopik').value, email: document.getElementById('qaEmail').value, pertanyaan: qaText.value, honeypot: document.getElementById('qaWebsite').value };
          const check = this.core.validateQuestionInput(payload);
          if (!check.valid) { this.#showToast(check.error, 'error'); return; }
          submitBtn.disabled = true;
          try {
            const res = await this.adapter.submitQuestion(payload);
            qaForm.reset();
            if (qaCounter) qaCounter.textContent = `0 / ${this.core.MAX_QUESTION_LENGTH}`;
            this.#showToast(res.message || 'Pertanyaan terkirim & menunggu moderasi panitia.', 'success');
            if (this.#moderatorPin) await this.#reloadModeratorList();
          } catch (err) { this.#showToast(err.message || 'Gagal mengirim pertanyaan.', 'error'); }
          finally { submitBtn.disabled = false; }
        });
      }
      document.querySelectorAll('[data-qa-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.#qaFilter = btn.getAttribute('data-qa-filter');
          document.querySelectorAll('[data-qa-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
          this.#renderPublicQuestions();
        });
      });
      const btnRefreshQa = document.getElementById('btnRefreshQa');
      if (btnRefreshQa) btnRefreshQa.addEventListener('click', () => this.loadQuestions(true));
    }

    #bindModeratorLogin() {
      const modForm = document.getElementById('modLoginForm');
      if (modForm) {
        modForm.addEventListener('submit', async (e) => {
          e.preventDefault();
          const pinInput = document.getElementById('modPinInput');
          const pin = pinInput.value.trim();
          if (!pin) { this.#showToast('Masukkan PIN moderator terlebih dahulu.', 'error'); return; }
          const submitBtn = modForm.querySelector('button[type="submit"]');
          if (submitBtn) submitBtn.disabled = true;
          try {
            const res = await this.adapter.fetchModeratorQuestions(pin);
            this.#moderatorPin = pin;
            this.#moderatorQuestions = res.questions || [];
            pinInput.value = '';
            this.#renderModeratorPanel();
            this.#showToast('Akses panel moderator terbuka.', 'success');
          } catch (err) {
            this.#showToast(err.message || 'PIN tidak valid.', 'error');
          } finally {
            if (submitBtn) submitBtn.disabled = false;
          }
        });
      }
      const btnModLogout = document.getElementById('btnModLogout');
      if (btnModLogout) {
        btnModLogout.addEventListener('click', () => {
          this.#moderatorPin = '';
          this.#moderatorQuestions = [];
          this.#activeReplyId = '';
          this.#renderModeratorPanel();
        });
      }
      const btnModRefresh = document.getElementById('btnModRefresh');
      if (btnModRefresh) btnModRefresh.addEventListener('click', () => this.#reloadModeratorList(true));
    }

    #bindKeywordNavigation() {
      if (this.ToolbarClass) {
        this.#kwToolbar = new this.ToolbarClass({
          inputEl: document.getElementById('keywordSearchInput'),
          countBadgeEl: document.getElementById('kwCountBadge'),
          navBarEl: document.getElementById('kwSearchNavBar'),
          matchTextEl: document.getElementById('kwSearchMatchText'),
          prevBtnEl: document.getElementById('btnKwPrevMatch'),
          nextBtnEl: document.getElementById('btnKwNextMatch'),
          resetBtnEl: document.getElementById('btnKwResetSearch'),
          tabButtons: Array.from(document.querySelectorAll('[data-kw-cat]')),
          tabAttr: 'data-kw-cat',
          itemLabel: 'kata kunci',
          maxMarks: 500,
          escapeHtml: this.core.escapeHtml,
          splitHighlightSegments: this.core.splitHighlightSegments,
          stickyHeaderEl: document.querySelector('.portal-header'),
          stickyTargetEl: document.querySelector('.kw-controls-panel'),
          stickyCssVar: '--kw-sticky-top',
          stickyGap: 8,
          onChange: () => { this.#kwHighlightId = ''; this.#renderKeywords(); }
        });
      }
      this.#renderKeywords();

      const returnToSlide = () => {
        const retBar = document.getElementById('keywordReturnBar');
        const floatBtn = document.getElementById('btnFloatingReturnSlide');
        if (retBar) retBar.hidden = true;
        if (floatBtn) floatBtn.hidden = true;
        this.deck.open(typeof this.#returnSlideIndex === 'number' ? this.#returnSlideIndex : 0);
      };
      const btnReturnSlide = document.getElementById('btnReturnToSlide');
      const btnFloatSlide = document.getElementById('btnFloatingReturnSlide');
      if (btnReturnSlide) btnReturnSlide.addEventListener('click', returnToSlide);
      if (btnFloatSlide) btnFloatSlide.addEventListener('click', returnToSlide);
      const kwGrid = document.getElementById('keywordsGrid');
      if (kwGrid) {
        kwGrid.addEventListener('click', (e) => {
          const slideBtn = e.target.closest('[data-jump-slide]');
          if (slideBtn) { this.deck.open(Number(slideBtn.getAttribute('data-jump-slide') || 0)); return; }
          const exBtn = e.target.closest('[data-open-example]');
          if (exBtn) this.deck.openExample(exBtn.getAttribute('data-open-example'));
        });
      }
    }

    switchTab(tabId, opts = {}) {
      const targetTab = tabId === 'architecture' && !this.#allowArchitectureTab ? 'home' : tabId;
      document.querySelectorAll('[data-portal-tab]').forEach((btn) => btn.classList.toggle('is-active', btn.getAttribute('data-portal-tab') === targetTab));
      document.querySelectorAll('.portal-section').forEach((sec) => sec.classList.toggle('is-active', sec.id === `section-${targetTab}`));
      if (targetTab === 'architecture' && this.#allowArchitectureTab) this.#renderArchitectureBlueprints();
      if (opts && opts.instantScroll) window.scrollTo(0, 0);
      else window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    openKeywordGuide(keywordId, slideIndex) {
      this.#returnSlideIndex = typeof slideIndex === 'number' ? slideIndex : 0;
      this.#kwHighlightId = keywordId;
      if (this.#kwToolbar) { this.#kwToolbar.setCategory('ALL', false); this.#kwToolbar.reset(false, false); }
      this.deck.close();
      this.switchTab('keywords', { instantScroll: true });
      this.#renderKeywords();

      const slideNum = String(this.#returnSlideIndex + 1).padStart(2, '0');
      const retBar = document.getElementById('keywordReturnBar');
      const retTxt = document.getElementById('keywordReturnText');
      const floatBtn = document.getElementById('btnFloatingReturnSlide');
      if (retBar && retTxt) { retTxt.textContent = `Dibuka dari Slide ${slideNum} — penjelasan lengkap kata kunci disorot di bawah.`; retBar.hidden = false; }
      if (floatBtn) { floatBtn.textContent = `← Kembali ke Slide ${slideNum}`; floatBtn.hidden = false; }
      setTimeout(() => {
        const card = document.getElementById(`kw-${keywordId}`);
        if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 120);
    }

    #renderKeywords() {
      if (!this.keywordsView) return;
      this.keywordsView.renderKeywordsGrid({
        gridEl: document.getElementById('keywordsGrid'),
        allItems: Object.values(this.examples.KEYWORDS_DICT || {}),
        toolbar: this.#kwToolbar,
        highlightId: this.#kwHighlightId,
        core: this.core
      });
    }

    async loadAllData() {
      await Promise.all([this.loadPolls(false), this.loadQuestions(false), this.loadSusSummary()]);
      this.#renderModeratorPanel();
      if (this.#allowArchitectureTab) this.#renderArchitectureBlueprints();
    }

    async loadPolls(showFeedback) {
      try {
        const res = await this.adapter.fetchPollSummary();
        this.#pollData = res.polls || {};
        this.#renderPolls();
        this.deck.syncState({ pollData: this.#pollData });
        if (showFeedback) this.#showToast('Rekap polling diperbarui.', 'success');
      } catch (err) {
        if (showFeedback) this.#showToast(err.message || 'Gagal memuat polling.', 'error');
      }
    }

    async loadQuestions(showFeedback) {
      try {
        const res = await this.adapter.fetchPublicQuestions();
        this.#publicQuestions = res.questions || [];
        this.#renderPublicQuestions();
        this.deck.syncState({ publicQuestions: this.#publicQuestions });
        if (showFeedback) this.#showToast('Daftar Q&A diperbarui.', 'success');
      } catch (err) {
        if (showFeedback) this.#showToast(err.message || 'Gagal memuat Q&A.', 'error');
      }
    }

    async loadSusSummary() {
      try {
        const res = await this.adapter.fetchSusSummary();
        this.#susSummary = (res && res.summary) || null;
        this.#renderSusWidget();
      } catch {
        this.#renderSusWidget();
      }
    }

    async #reloadModeratorList(showFeedback = false) {
      if (!this.#moderatorPin) return;
      try {
        const res = await this.adapter.fetchModeratorQuestions(this.#moderatorPin);
        this.#moderatorQuestions = res.questions || [];
        this.#renderModeratorPanel();
        if (showFeedback) this.#showToast('Antrean moderasi diperbarui.', 'success');
      } catch (err) {
        this.#showToast(err.message || 'Gagal memuat antrean moderasi.', 'error');
      }
    }

    #renderPolls() {
      if (!this.pollView) return;
      this.pollView.renderPolls({
        container: document.getElementById('pollsContainer'),
        topics: this.config.POLL_TOPICS,
        pollData: this.#pollData,
        core: this.core,
        onNotify: (m, k) => this.#showToast(m, k),
        onVote: async ({ pollId, choices, otherText }) => {
          try {
            await this.adapter.submitPollVote(pollId, choices, this.#clientToken, otherText);
            this.#showToast('Terima kasih! Pilihan Anda sudah masuk ke peringkat.', 'success');
            await this.loadPolls(false);
          } catch (err) {
            this.#showToast(err.message || 'Gagal mengirim polling.', 'error');
          }
        }
      });
    }

    #renderSusWidget() {
      if (!this.researchView) return;
      this.researchView.renderSusWidget({
        container: document.getElementById('susWidgetContainer'),
        core: this.core,
        susSummary: this.#susSummary,
        onNotify: (m, k) => this.#showToast(m, k),
        onSubmit: async ({ role, answers }) => {
          try {
            const res = await this.adapter.submitSusResponse({ role, answers, clientToken: this.#clientToken });
            this.#susSummary = res.summary || this.#susSummary;
            this.#renderSusWidget();
            if (this.#moderatorPin) this.#renderResearchTools();
            this.#showToast(`Evaluasi SUS terkirim (Skor: ${res.score}).`, 'success');
            return res;
          } catch (err) {
            this.#showToast(err.message || 'Gagal menyimpan evaluasi SUS.', 'error');
            return null;
          }
        }
      });
    }

    #renderPublicQuestions() {
      if (!this.qaView) return;
      this.qaView.renderPublicQuestions({
        container: document.getElementById('publicQaList'),
        questions: this.#publicQuestions,
        filter: this.#qaFilter,
        core: this.core
      });
    }

    #renderResearchTools() {
      const el = document.getElementById('modResearchTools');
      if (!el) return;
      el.hidden = !this.#allowArchitectureTab;
      if (!this.#allowArchitectureTab || !this.researchView) { el.innerHTML = ''; return; }
      this.researchView.renderResearchExportPanel({
        container: el,
        core: this.core,
        adapter: this.adapter,
        pollTopics: this.config.POLL_TOPICS,
        pollData: this.#pollData,
        moderatorQuestions: this.#moderatorQuestions,
        susSummary: this.#susSummary,
        onNotify: (m, k) => this.#showToast(m, k)
      });
    }

    async #runModeratorOp(payload, clearReply = false) {
      try {
        const res = await this.adapter.moderateQuestion(this.#moderatorPin, payload);
        if (clearReply) this.#activeReplyId = '';
        this.#showToast(res.message || 'Status diperbarui.', 'success');
        await Promise.all([this.#reloadModeratorList(false), this.loadQuestions(false)]);
      } catch (err) {
        this.#showToast(err.message || 'Gagal memperbarui status.', 'error');
      }
    }

    #renderModeratorPanel() {
      const loginView = document.getElementById('modLoginView');
      const boardView = document.getElementById('modBoardView');
      if (!loginView || !boardView) return;
      const unlocked = Boolean(this.#moderatorPin);
      loginView.hidden = unlocked;
      boardView.hidden = !unlocked;
      if (!unlocked) return;

      this.#renderResearchTools();
      if (!this.qaView) return;
      this.qaView.renderModeratorQueue({
        listEl: document.getElementById('modQuestionList'),
        questions: this.#moderatorQuestions,
        activeReplyId: this.#activeReplyId,
        core: this.core,
        onToggleReply: (id) => { this.#activeReplyId = this.#activeReplyId === id ? '' : id; this.#renderModeratorPanel(); },
        onAction: (payload) => this.#runModeratorOp(payload, false),
        onSubmitReply: (payload) => this.#runModeratorOp(payload, true)
      });
    }

    #renderReferencesTab() {
      const modEl = document.getElementById('refModernList');
      const fndEl = document.getElementById('refFoundationalList');
      if (!modEl || !fndEl) return;
      const esc = this.core.escapeHtml;
      const buildCards = (items) => items.map((r) => {
        const links = (r.links || []).map((l) => `<a class="ref-link" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.label)} ↗</a>`).join('');
        return `<article class="card ref-card"><span class="pill pill-muted">${esc(r.topic)}</span><h4>${esc(r.citation)}</h4><p class="muted">${esc(r.relevance)}</p>${links ? `<div class="ref-links">${links}</div>` : '<small class="muted">Pustaka buku resmi cetak/penerbit.</small>'}</article>`;
      }).join('');
      modEl.innerHTML = buildCards(this.data.REFERENCES.modern);
      fndEl.innerHTML = buildCards(this.data.REFERENCES.foundational);
    }
  }

  if (global) {
    global.LecturePortal = global.LecturePortal || {};
    global.LecturePortal.PortalController = PortalController;
    global.UNUHA = global.UNUHA || {};
    global.UNUHA.PortalController = PortalController;
  }
})(typeof window !== 'undefined' ? window : null);
