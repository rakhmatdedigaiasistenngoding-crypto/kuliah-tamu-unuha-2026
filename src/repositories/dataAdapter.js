(function (global) {
  'use strict';

  const coreRef =
    typeof require === 'function' && typeof module !== 'undefined'
      ? require('../core/pure.js')
      : global && ((global.LecturePortal && global.LecturePortal.Core) || (global.UNUHA && global.UNUHA.Core));

  function nowMs() {
    if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
      return performance.now();
    }
    return Date.now();
  }

  /**
   * Kontrak abstrak (Interface/Abstract Base Class) untuk lapisan data portal.
   */
  class PortalDataAdapter {
    constructor(modeName) {
      if (new.target === PortalDataAdapter) {
        throw new Error('PortalDataAdapter adalah kelas abstrak dan tidak dapat diinstansiasi langsung.');
      }
      this.modeName = modeName;
    }

    async fetchPollSummary() { throw new Error('Method fetchPollSummary() wajib diimplementasikan.'); }
    async submitPollVote(_pollId, _choices, _clientToken, _otherText) { throw new Error('Method submitPollVote() wajib diimplementasikan.'); }
    async fetchPublicQuestions() { throw new Error('Method fetchPublicQuestions() wajib diimplementasikan.'); }
    async submitQuestion(_payload) { throw new Error('Method submitQuestion() wajib diimplementasikan.'); }
    async fetchModeratorQuestions(_pin) { throw new Error('Method fetchModeratorQuestions() wajib diimplementasikan.'); }
    async moderateQuestion(_pin, _actionPayload) { throw new Error('Method moderateQuestion() wajib diimplementasikan.'); }
    async fetchSusSummary() { throw new Error('Method fetchSusSummary() wajib diimplementasikan.'); }
    async submitSusResponse(_payload) { throw new Error('Method submitSusResponse() wajib diimplementasikan.'); }
  }

  /**
   * Decorator Pattern: membungkus PortalDataAdapter dengan telemetri latensi nyata (ms, p50, p95, error rate)
   * tanpa mengubah kode UI maupun adapter sumber.
   */
  class MeasuredDataAdapter extends PortalDataAdapter {
    #inner;
    #samples = [];
    #maxSamples = 200;

    constructor(innerAdapter, options) {
      if (!innerAdapter || typeof innerAdapter.fetchPollSummary !== 'function') {
        throw new Error('MeasuredDataAdapter membutuhkan instance PortalDataAdapter yang valid.');
      }
      super(innerAdapter.modeName);
      this.#inner = innerAdapter;
      this.#maxSamples = (options && options.maxSamples) || 200;
    }

    get innerAdapter() { return this.#inner; }

    async #measure(action, fn) {
      const start = nowMs();
      let ok = true;
      try {
        return await fn();
      } catch (err) {
        ok = false;
        throw err;
      } finally {
        const durationMs = Math.max(0, Math.round((nowMs() - start) * 10) / 10);
        this.#samples.push({ action, mode: this.modeName, durationMs, ok, timestamp: new Date().toISOString() });
        if (this.#samples.length > this.#maxSamples) {
          this.#samples.splice(0, this.#samples.length - this.#maxSamples);
        }
      }
    }

    getTelemetrySamples() { return this.#samples.slice(); }
    getTelemetrySummary() { return coreRef.computeLatencyStats(this.#samples); }
    clearTelemetry() { this.#samples = []; }

    resetDemoData() {
      if (typeof this.#inner.resetDemoData === 'function') return this.#inner.resetDemoData();
      return null;
    }

    fetchPollSummary() { return this.#measure('polls', () => this.#inner.fetchPollSummary()); }
    submitPollVote(a, b, c, d) { return this.#measure('vote', () => this.#inner.submitPollVote(a, b, c, d)); }
    fetchPublicQuestions() { return this.#measure('questions_public', () => this.#inner.fetchPublicQuestions()); }
    submitQuestion(p) { return this.#measure('ask', () => this.#inner.submitQuestion(p)); }
    fetchModeratorQuestions(pin) { return this.#measure('mod_list', () => this.#inner.fetchModeratorQuestions(pin)); }
    moderateQuestion(pin, p) { return this.#measure('mod_action', () => this.#inner.moderateQuestion(pin, p)); }
    fetchSusSummary() { return this.#measure('sus_summary', () => this.#inner.fetchSusSummary()); }
    submitSusResponse(p) { return this.#measure('sus_submit', () => this.#inner.submitSusResponse(p)); }
  }

  /**
   * Adapter produksi untuk Google Apps Script Web App + Google Sheet.
   * POST memakai Content-Type: text/plain;charset=utf-8 agar bebas CORS preflight di GitHub Pages.
   */
  class AppsScriptAdapter extends PortalDataAdapter {
    constructor(baseUrl) {
      super('apps-script');
      this.baseUrl = String(baseUrl || '').trim();
      if (!this.baseUrl) throw new Error('AppsScriptAdapter membutuhkan APPS_SCRIPT_URL yang valid.');
    }

    async #get(action) {
      const sep = this.baseUrl.includes('?') ? '&' : '?';
      const url = `${this.baseUrl}${sep}action=${encodeURIComponent(action)}&_ts=${Date.now()}`;
      const res = await fetch(url, { method: 'GET', redirect: 'follow' });
      if (!res.ok) throw new Error(`Gagal memuat data (${res.status}).`);
      const data = await res.json();
      if (data && data.ok === false) throw new Error(data.error || 'Server mengembalikan kesalahan.');
      return data;
    }

    async #post(payload) {
      const res = await fetch(this.baseUrl, {
        method: 'POST',
        redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error(`Gagal mengirim data (${res.status}).`);
      const data = await res.json();
      if (data && data.ok === false) throw new Error(data.error || 'Aksi ditolak oleh server.');
      return data;
    }

    fetchPollSummary() { return this.#get('polls'); }
    submitPollVote(pollId, choices, clientToken, otherText) {
      return this.#post({ action: 'vote', poll_id: pollId, choices, other_text: coreRef.sanitizeOtherText(otherText || ''), client_token: clientToken });
    }
    async fetchPublicQuestions() {
      const data = await this.#get('questions_public');
      return { ok: true, questions: coreRef.filterPublicQuestions(data.questions || [], 'ALL') };
    }
    submitQuestion(payload) {
      const check = coreRef.validateQuestionInput(payload);
      if (!check.valid) throw new Error(check.error);
      return this.#post({ action: 'ask', ...check.cleaned, honeypot: '' });
    }
    fetchModeratorQuestions(pin) { return this.#post({ action: 'mod_list', pin: String(pin || '').trim() }); }
    moderateQuestion(pin, actionPayload) { return this.#post({ action: 'mod_action', pin: String(pin || '').trim(), ...actionPayload }); }
    fetchSusSummary() { return this.#get('sus_summary'); }
    submitSusResponse(payload) {
      const calc = coreRef.computeSusScore(payload && payload.answers);
      const fb = coreRef.sanitizeSusFeedback(payload || {});
      return this.#post({
        action: 'sus_submit',
        sus_variant: 'all-positive',
        role: String((payload && payload.role) || 'Mahasiswa').trim().slice(0, 60),
        device: fb.device,
        answers: payload.answers.map(Number),
        score: calc.score,
        content_rating: fb.contentRating !== null ? fb.contentRating : '',
        comment: fb.comment,
        client_token: String((payload && payload.clientToken) || '').slice(0, 64)
      });
    }
  }

  function createSeedState(pollTopics) {
    const polls = {
      poll_lang: {
        respondents: 48,
        counts: { Java: 21, Python: 29, PHP: 31, 'JavaScript / TypeScript': 26, 'C++': 14, 'C#': 8, 'Go / Rust': 4, Lainnya: 5 },
        other_texts: { Kotlin: 2, Dart: 2, SQL: 1 }
      },
      poll_source: {
        respondents: 48,
        counts: {
          'Soal / modul dari dosen': 34,
          'Mencari artikel / tutorial di internet': 39,
          'Bertanya ke AI (ChatGPT / Gemini / Claude)': 36,
          'Observasi / wawancara narasumber langsung (UMKM, sekolah, klinik, instansi)': 13,
          'Modifikasi proyek lama / repositori publik': 18
        },
        other_texts: {}
      },
      poll_pain: {
        respondents: 48,
        counts: {
          'Belum benar-benar menguasai bahasa pemrograman': 27,
          'Bingung mulai dari mana (alur & struktur awal)': 35,
          'Minim informasi atau kurang memahami permasalahannya': 23,
          'Tidak ada contoh atau referensi proyek yang mirip': 25,
          'Sering mentok saat memperbaiki error / bug': 31,
          'Kode makin menumpuk & susah dibagi saat kerja tim': 20,
          'Bingung mengubah aplikasi menjadi bahan skripsi / riset': 29,
          Lainnya: 3
        },
        other_texts: { 'Atur waktu kuliah': 2, 'Deploy ke hosting': 1 }
      },
      poll_ai: {
        respondents: 48,
        counts: { 'Belum memakai AI': 2, 'Minta buatkan kode penuh lalu langsung dipakai': 12, 'Asisten terarah per modul atau per bagian': 25, 'Hanya untuk mencari error / memahami konsep': 9 },
        other_texts: {}
      },
      poll_goal: {
        respondents: 48,
        counts: { 'Asal selesai untuk nilai mata kuliah': 5, 'Jadi Produk Nyata / Portofolio Kerja': 15, 'Jadi Skripsi / Publikasi Jurnal': 9, 'Keduanya (Produk sekaligus Riset)': 19 },
        other_texts: {}
      }
    };

    if (Array.isArray(pollTopics)) {
      pollTopics.forEach((topic) => {
        if (!polls[topic.id]) {
          const counts = {};
          (topic.options || []).forEach((opt) => { counts[opt] = 0; });
          polls[topic.id] = { respondents: 0, counts, other_texts: {} };
        }
      });
    }

    return {
      polls,
      votedByToken: {},
      susResponses: [],
      questions: [
        {
          id: 'Q-DEMO-102', timestamp: '2026-12-26T01:22:00+07:00', nama: 'Bagus Saputra', prodi: 'Informatika Sem. 3', email_privat: '',
          topik: 'Clean Code & PBO Modern',
          pertanyaan: 'Di proyek Laravel atau JavaScript, apakah saya tetap perlu membuat banyak interface jika timnya cuma 2 orang?',
          status: 'APPROVED', jawaban: '', order_no: 1, email_sent_at: ''
        },
        {
          id: 'Q-DEMO-101', timestamp: '2026-12-26T01:10:00+07:00', nama: 'Nadia Putri', prodi: 'Informatika Sem. 5', email_privat: 'nadia.demo@example.ac.id',
          topik: 'Smart Research & Skripsi/Jurnal',
          pertanyaan: 'Kalau proyek mata kuliah cuma aplikasi kasir UMKM biasa, bagaimana caranya supaya layak naik menjadi artikel jurnal SINTA?',
          status: 'ANSWERED',
          jawaban: 'Geser fokus pengujian dari sekadar Black-Box menjadi metrik terukur: misalnya komparasi 2 metode prediksi stok lewat Adapter Interface, evaluasi Maintainability ISO/IEC 25010 pasca-refactoring, atau uji SUS langsung pada pemilik UMKM.',
          order_no: 2, email_sent_at: ''
        },
        {
          id: 'Q-DEMO-103', timestamp: '2026-12-26T01:30:00+07:00', nama: 'Fajar Hidayat', prodi: 'Informatika Sem. 7', email_privat: 'fajar.demo@example.ac.id',
          topik: 'Penggunaan AI dalam Ngoding',
          pertanyaan: 'Bagaimana cara memberi tahu dosen pembimbing kalau kita memakai AI sebagai asisten per modul agar tetap etis?',
          status: 'PENDING', jawaban: '', order_no: 0, email_sent_at: ''
        }
      ]
    };
  }

  /**
   * Adapter lokal (localStorage / in-memory fallback untuk Node test).
   * Sepenuhnya config-driven: aturan single/multi choice dibaca dari pollTopics.
   */
  class LocalDemoAdapter extends PortalDataAdapter {
    constructor(options) {
      super('local-demo');
      const opts = options || {};
      this.storageKey = opts.storageKey || 'lecture_portal_demo_v2';
      this.demoPin = opts.demoPin || 'UNUHA2026';
      this.pollTopics = Array.isArray(opts.pollTopics) ? opts.pollTopics : [];
      this.topicMap = new Map(this.pollTopics.map((t) => [t.id, t]));
      this.state = this.#load();
    }

    #hasLocalStorage() {
      try { return typeof localStorage !== 'undefined' && localStorage !== null; } catch { return false; }
    }

    #load() {
      try {
        if (this.#hasLocalStorage()) {
          const raw = localStorage.getItem(this.storageKey);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.polls && Array.isArray(parsed.questions)) {
              if (!Array.isArray(parsed.susResponses)) parsed.susResponses = [];
              return parsed;
            }
          }
        }
      } catch { /* fallback ke seed */ }
      const seeded = createSeedState(this.pollTopics);
      this.#save(seeded);
      return seeded;
    }

    #save(nextState) {
      this.state = nextState;
      try {
        if (this.#hasLocalStorage()) localStorage.setItem(this.storageKey, JSON.stringify(nextState));
      } catch { /* abaikan error kuota */ }
    }

    #assertPin(pin) {
      if (String(pin || '').trim() !== this.demoPin) {
        throw new Error(`PIN moderator tidak sesuai. (Mode Demo Lokal: gunakan PIN ${this.demoPin})`);
      }
    }

    resetDemoData() {
      const fresh = createSeedState(this.pollTopics);
      this.#save(fresh);
      return fresh;
    }

    async fetchPollSummary() {
      return { ok: true, mode: this.modeName, polls: JSON.parse(JSON.stringify(this.state.polls)), updated_at: new Date().toISOString() };
    }

    async submitPollVote(pollId, choices, clientToken, otherText) {
      if (!this.state.polls[pollId]) throw new Error(`Topik polling "${pollId}" tidak ditemukan.`);
      if (!Array.isArray(choices) || choices.length === 0) throw new Error('Pilih minimal 1 jawaban terlebih dahulu.');

      const uniqueChoices = [...new Set(choices.map((c) => String(c).trim()).filter(Boolean))];
      const topicSpec = this.topicMap.get(pollId);
      const isSingleChoice = topicSpec ? topicSpec.type === 'single' : false;
      if (isSingleChoice && uniqueChoices.length > 1) {
        throw new Error('Topik polling ini hanya mengizinkan 1 pilihan.');
      }

      const cleanOther = coreRef.sanitizeOtherText(otherText || '');
      if (uniqueChoices.includes('Lainnya') && cleanOther.length === 0) {
        throw new Error('Mohon tuliskan isi pilihan "Lainnya" terlebih dahulu.');
      }

      const poll = this.state.polls[pollId];
      const nextCounts = { ...poll.counts };
      const nextOtherTexts = { ...(poll.other_texts || {}) };
      uniqueChoices.forEach((choice) => { nextCounts[choice] = Number(nextCounts[choice] || 0) + 1; });
      if (uniqueChoices.includes('Lainnya') && cleanOther) {
        nextOtherTexts[cleanOther] = Number(nextOtherTexts[cleanOther] || 0) + 1;
      }

      const nextPolls = { ...this.state.polls, [pollId]: { respondents: Number(poll.respondents || 0) + 1, counts: nextCounts, other_texts: nextOtherTexts } };
      this.#save({ ...this.state, polls: nextPolls, votedByToken: { ...this.state.votedByToken, [`${pollId}:${clientToken || 'anon'}`]: true } });
      return { ok: true, mode: this.modeName, poll: JSON.parse(JSON.stringify(nextPolls[pollId])) };
    }

    async fetchPublicQuestions() {
      return { ok: true, mode: this.modeName, questions: coreRef.filterPublicQuestions(this.state.questions, 'ALL') };
    }

    async submitQuestion(payload) {
      const check = coreRef.validateQuestionInput(payload);
      if (!check.valid) throw new Error(check.error);
      const newRow = {
        id: `Q-${Date.now().toString(36).toUpperCase()}`,
        timestamp: new Date().toISOString(),
        nama: check.cleaned.nama, prodi: check.cleaned.prodi, email_privat: check.cleaned.email,
        topik: check.cleaned.topik, pertanyaan: check.cleaned.pertanyaan,
        status: 'PENDING', jawaban: '', order_no: 0, email_sent_at: ''
      };
      this.#save({ ...this.state, questions: [newRow, ...this.state.questions] });
      return { ok: true, mode: this.modeName, id: newRow.id, status: newRow.status, message: 'Pertanyaan diterima dan menunggu moderasi panitia.' };
    }

    async fetchModeratorQuestions(pin) {
      this.#assertPin(pin);
      const items = this.state.questions.map((q) => {
        const email = String(q.email_privat || '');
        const hasEmail = email.length > 0;
        let emailMasked = '';
        if (hasEmail && email.includes('@')) {
          const [local, domain] = email.split('@');
          emailMasked = `${local.slice(0, Math.min(2, local.length))}***@${domain}`;
        }
        return {
          id: q.id, timestamp: q.timestamp, nama: q.nama, prodi: q.prodi, topik: q.topik,
          pertanyaan: q.pertanyaan, status: q.status, jawaban: q.jawaban || '',
          order_no: coreRef.normalizeOrderNo(q.order_no), has_email: hasEmail,
          email_masked: emailMasked, email_sent_at: q.email_sent_at || ''
        };
      });
      const rankStatus = { PENDING: 0, APPROVED: 1, ANSWERED: 2, HIDDEN: 3 };
      items.sort((a, b) => {
        const sa = rankStatus[a.status] ?? 9;
        const sb = rankStatus[b.status] ?? 9;
        if (sa !== sb) return sa - sb;
        if (a.status === 'APPROVED' || a.status === 'ANSWERED') {
          const ak = a.order_no > 0 ? a.order_no : Number.MAX_SAFE_INTEGER;
          const bk = b.order_no > 0 ? b.order_no : Number.MAX_SAFE_INTEGER;
          if (ak !== bk) return ak - bk;
        }
        return String(b.timestamp).localeCompare(String(a.timestamp));
      });
      return { ok: true, mode: this.modeName, questions: items };
    }

    async moderateQuestion(pin, actionPayload) {
      this.#assertPin(pin);
      const { id, op, jawaban, send_email: sendEmail, order_no: rawOrder } = actionPayload || {};
      const idx = this.state.questions.findIndex((q) => q.id === id);
      if (idx === -1) throw new Error('Pertanyaan tidak ditemukan.');

      const current = this.state.questions[idx];
      let nextStatus = current.status;
      let nextJawaban = current.jawaban || '';
      let nextOrderNo = coreRef.normalizeOrderNo(current.order_no);
      let nextEmailSentAt = current.email_sent_at || '';
      let emailNotice = '';
      const providedOrder = rawOrder !== undefined && rawOrder !== null && rawOrder !== '' ? coreRef.normalizeOrderNo(rawOrder) : null;

      if (op === 'APPROVE') {
        nextStatus = 'APPROVED';
        nextOrderNo = providedOrder > 0 ? providedOrder : (nextOrderNo || coreRef.getNextOrderNo(this.state.questions));
      } else if (op === 'MARK_ANSWERED') {
        nextStatus = 'ANSWERED';
        if (nextOrderNo === 0 && providedOrder > 0) nextOrderNo = providedOrder;
      } else if (op === 'HIDE') {
        nextStatus = 'HIDDEN';
      } else if (op === 'ANSWER') {
        const trimmed = String(jawaban || '').trim();
        if (trimmed.length < 3) throw new Error('Jawaban minimal 3 karakter.');
        nextStatus = 'ANSWERED';
        nextJawaban = trimmed;
        nextOrderNo = providedOrder > 0 ? providedOrder : (nextOrderNo || coreRef.getNextOrderNo(this.state.questions));
        if (sendEmail && current.email_privat) {
          nextEmailSentAt = new Date().toISOString();
          emailNotice = `Simulasi lokal: jawaban disimpan (No. ${nextOrderNo}) & notifikasi email dicatat siap dikirim.`;
        }
      } else {
        throw new Error(`Operasi moderasi "${op}" tidak dikenali.`);
      }

      const nextList = this.state.questions.map((item, i) =>
        i === idx ? { ...item, status: nextStatus, jawaban: nextJawaban, order_no: nextOrderNo, email_sent_at: nextEmailSentAt } : item
      );
      this.#save({ ...this.state, questions: nextList });

      return {
        ok: true, mode: this.modeName, id, status: nextStatus, order_no: nextOrderNo,
        email_sent: Boolean(op === 'ANSWER' && sendEmail && current.email_privat),
        message: emailNotice || (op === 'MARK_ANSWERED'
          ? `Ditandai sudah dijawab (No. ${nextOrderNo || '-'} tetap dipertahankan & turun ke bawah).`
          : `Status diperbarui menjadi ${nextStatus}${nextOrderNo ? ` (No. ${nextOrderNo})` : ''}.`)
      };
    }

    async fetchSusSummary() {
      const list = Array.isArray(this.state.susResponses) ? this.state.susResponses : [];
      return { ok: true, mode: this.modeName, summary: coreRef.summarizeSusScores(list), responses_count: list.length };
    }

    async submitSusResponse(payload) {
      const calc = coreRef.computeSusScore(payload && payload.answers);
      const fb = coreRef.sanitizeSusFeedback(payload || {});
      const entry = {
        id: `SUS-${Date.now().toString(36).toUpperCase()}`,
        timestamp: new Date().toISOString(),
        role: String((payload && payload.role) || 'Mahasiswa').trim().slice(0, 60),
        device: fb.device,
        answers: payload.answers.map(Number),
        score: calc.score,
        grade: calc.grade,
        contentRating: fb.contentRating,
        comment: fb.comment
      };
      const nextSus = [...(this.state.susResponses || []), entry];
      this.#save({ ...this.state, susResponses: nextSus });
      return { ok: true, mode: this.modeName, score: calc.score, grade: calc.grade, label: calc.label, summary: coreRef.summarizeSusScores(nextSus) };
    }
  }

  function createDataAdapter(config) {
    const url = config && String(config.APPS_SCRIPT_URL || '').trim();
    const inner = url
      ? new AppsScriptAdapter(url)
      : new LocalDemoAdapter({
          demoPin: (config && config.EVENT && config.EVENT.demoPinHint) || 'UNUHA2026',
          pollTopics: (config && config.POLL_TOPICS) || []
        });
    return new MeasuredDataAdapter(inner);
  }

  const Repo = Object.freeze({ PortalDataAdapter, MeasuredDataAdapter, AppsScriptAdapter, LocalDemoAdapter, createDataAdapter });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Repo;
  }
  if (global) {
    global.LecturePortal = global.LecturePortal || {};
    global.LecturePortal.Repo = Repo;
    global.UNUHA = global.UNUHA || {};
    global.UNUHA.Repo = Repo;
  }
})(typeof window !== 'undefined' ? window : null);
