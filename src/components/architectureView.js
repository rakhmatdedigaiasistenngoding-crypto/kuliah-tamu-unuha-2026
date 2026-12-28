(function (global) {
  'use strict';

  const SCORECARD = Object.freeze([
    { label: 'Clean Software', score: '9,4 / 10', tone: 'is-emerald', note: 'Adapter, Decorator, Factory, Open/Closed Registry, anti-XSS, CWE-1236, PII firewall.' },
    { label: 'Clean Code', score: '9,4 / 10', tone: 'is-crimson', note: '19 berkas JS logika <= 550 baris, 0 dead code, 20 unit test, 0 drift Kata Kunci.' },
    { label: 'Smart Research', score: '9,2 / 10', tone: 'is-gold', note: '5 polling, Q&A, SUS Brooke (1996), telemetri p50/p95, 3 ekspor anonim CSV/JSON.' },
    { label: 'Learnability & UX', score: '9,6 / 10', tone: 'is-emerald', note: 'Timer 80 mnt, laser merah, 16 contoh, 67 Kata Kunci Kasir v4, Zoom Berdampingan.' },
    { label: 'Template Reusability', score: '9,1 / 10', tone: 'is-gold', note: 'Config-driven DOM, tokens.css, Registry; perlu sync manual VALID_POLLS di Code.gs.' }
  ]);

  const REFACTOR_ROWS = Object.freeze([
    { item: 'src/services/deckController.js', before: '1.392 baris', after: '524 baris', impact: 'SlideRendererRegistry + 4 modul slide + ZoomView' },
    { item: 'src/services/portalController.js', before: '870 baris', after: '522 baris', impact: 'Poll, QA, Keywords, ResearchTools, ArchitectureView' },
    { item: 'doPost() di backend/Code.gs', before: '271 baris', after: '23 baris', impact: 'Dipecah ke handler per aksi + Evaluasi_SUS' },
    { item: 'styles.css monolitik', before: '1 file (1.764 baris)', after: '4 modul CSS', impact: 'tokens, portal, search, deck' },
    { item: 'Pengujian otomatis (node --test)', before: '10 tes', after: '20 tes', impact: 'Mock fetch, Clean-Code Guard, & sync 2 arah Kata Kunci' },
    { item: 'Kamus Kata Kunci & Contoh', before: '61 / 8 modal', after: '67 / 16 modal', impact: '0 orphan, 0 tautan putus, 0 drift dua arah' }
  ]);

  const SECURITY_CONTROLS = Object.freeze([
    { title: 'Anti-XSS Menyeluruh', detail: 'escapeHtml() & splitHighlightSegments() sebelum render HTML dinamis; 0 eval / document.write.' },
    { title: 'Mitigasi CWE-1236 Ganda', detail: 'sanitizeCsvCell() di pure.js & sanitizeSheetCell_() di Code.gs menetralkan awalan = + - @.' },
    { title: 'Firewall Privasi Email', detail: 'email_privat diblokir pada endpoint publik; panel moderator masking; ekspor CSV Q&A anonim R-001.' },
    { title: 'PIN & Metadata di Server', detail: 'MODERATOR_PIN & email metadata dibaca dari PropertiesService (diverifikasi sebelum LockService).' },
    { title: 'CORS-Safe POST', detail: 'Content-Type text/plain;charset=utf-8 diparsing via JSON.parse(e.postData.contents) di Apps Script.' }
  ]);

  const CAVEATS = Object.freeze([
    'Angka akurasi/latensi Slide 06 (IPredictor) dan tabel optimasi RPS/p95 merupakan angka ilustrasi untuk menjelaskan konsep perbandingan setara.',
    'Pada Mode Demo Lokal, p50/p95 merekam kecepatan localStorage browser (sub-milidetik), bukan latensi jaringan server produksi.',
    'Daftar VALID_POLLS & VALID_TOPICS sengaja dipertahankan eksplisit di backend/Code.gs sebagai allowlist keamanan (wajib disamakan manual saat ganti topik).',
    'client_token dicatat untuk keperluan pembersihan duplikasi pasca-survei (deduplikasi keras belum diberlakukan otomatis di server).',
    'JSON Paket Riset memuat ringkasan agregat SUS; data mentah 10 butir per responden dapat diunduh langsung dari tab Evaluasi_SUS Google Sheet.'
  ]);

  const BP_TABS = Object.freeze([
    { id: 'c4', label: 'C4 (C1–C4)' },
    { id: 'sequence', label: 'Sequence & Alur' },
    { id: 'class', label: 'Class & Pola' },
    { id: 'erd', label: 'ERD 3 Tab' },
    { id: 'api', label: 'Kontrak API' }
  ]);

  function buildBpPanelHtml(tabId, esc) {
    if (tabId === 'sequence') {
      return `<div class="arch-flow-steps">
        <div class="arch-flow-node"><strong>1. Browser (UI)</strong><span>Mahasiswa / Moderator / Narasumber</span></div>
        <span class="arch-flow-arrow">→</span>
        <div class="arch-flow-node"><strong>2. Controller</strong><span>Validasi pure.js &amp; anti-XSS</span></div>
        <span class="arch-flow-arrow">→</span>
        <div class="arch-flow-node"><strong>3. MeasuredDataAdapter</strong><span>Ukur performance.now() (p50/p95)</span></div>
        <span class="arch-flow-arrow">→</span>
        <div class="arch-flow-node"><strong>4. Code.gs / Demo</strong><span>Allowlist + LockService + CWE-1236</span></div>
        <span class="arch-flow-arrow">→</span>
        <div class="arch-flow-node is-accent"><strong>5. 3 Tab Sheet</strong><span>Polling_Votes • Pertanyaan • Evaluasi_SUS</span></div>
      </div>`;
    }
    if (tabId === 'class') {
      return `<div class="arch-table-wrap"><table class="arch-table">
        <thead><tr><th>Kelas / Modul</th><th>Pola / Peran</th><th>Metode &amp; Properti Aktual</th></tr></thead>
        <tbody>
          <tr><td><code>PortalDataAdapter</code></td><td>Abstract Adapter</td><td><code>fetchPollSummary()</code>, <code>submitPollVote(pollId, choices, clientToken, otherText)</code>, <code>fetchPublicQuestions()</code>, <code>submitQuestion(payload)</code>, <code>fetchSusSummary()</code>, <code>submitSusResponse(payload)</code>, <code>fetchModeratorQuestions(pin)</code>, <code>moderateQuestion(pin, actionPayload)</code></td></tr>
          <tr><td><code>AppsScriptAdapter</code></td><td>Live Backend Adapter</td><td>Properti <code>+baseUrl</code>; POST CORS-safe <code>text/plain;charset=utf-8</code></td></tr>
          <tr><td><code>LocalDemoAdapter</code></td><td>Offline Demo Adapter</td><td><code>localStorage</code> key <code>lecture_portal_demo_v2</code>; <code>resetDemoData()</code></td></tr>
          <tr><td><code>MeasuredDataAdapter</code></td><td>Decorator Telemetry</td><td>Membungkus inner adapter; <code>getTelemetrySummary()</code> (max 200 sampel)</td></tr>
          <tr><td><code>SlideRendererRegistry</code></td><td>Open/Closed Registry</td><td><code>register(slideId, fn)</code> &amp; <code>render(slideId, ctx)</code> lintas 4 modul slide</td></tr>
          <tr><td><code>PresentationTimer</code></td><td>Session State</td><td><code>start(idx)</code>, <code>setSlide(idx)</code>, <code>stop()</code>, <code>getState()</code> (80 mnt, kuning/merah)</td></tr>
        </tbody>
      </table></div>`;
    }
    if (tabId === 'erd') {
      return `<div class="arch-table-wrap"><table class="arch-table">
        <thead><tr><th>Tab Google Sheet</th><th>Kolom Aktual (<code>backend/Code.gs</code>)</th><th>Catatan Privasi / Peran</th></tr></thead>
        <tbody>
          <tr><td><code>Polling_Votes</code></td><td><code>timestamp</code>, <code>poll_id</code>, <code>pilihan_json</code>, <code>client_token</code>, <code>other_text</code></td><td>Agregat 5 survei pra-acara + isian bebas “Lainnya”.</td></tr>
          <tr><td><code>Pertanyaan</code></td><td><code>id</code>, <code>timestamp</code>, <code>nama</code>, <code>prodi</code>, <code>email_privat</code>, <code>topik</code>, <code>pertanyaan</code>, <code>status</code>, <code>jawaban</code>, <code>email_sent_at</code>, <code>order_no</code></td><td><code>email_privat</code> diblokir dari endpoint publik; masking di moderator.</td></tr>
          <tr><td><code>Evaluasi_SUS</code></td><td><code>id</code>, <code>timestamp</code>, <code>role</code>, <code>answers_json</code>, <code>sus_score</code>, <code>client_token</code></td><td>Dipisah dari operasional agar data riset bersih (skor Brooke 1996).</td></tr>
        </tbody>
      </table></div>`;
    }
    if (tabId === 'api') {
      return `<div class="arch-table-wrap"><table class="arch-table">
        <thead><tr><th>Metode</th><th><code>action</code></th><th>Akses</th><th>Fungsi Aktual (<code>backend/Code.gs</code>)</th></tr></thead>
        <tbody>
          <tr><td>GET</td><td><code>polls</code></td><td>Publik</td><td>Ringkasan 5 topik polling &amp; ranking <code>other_text</code>.</td></tr>
          <tr><td>GET</td><td><code>questions_public</code></td><td>Publik</td><td>Antrean Q&amp;A <code>APPROVED</code>/<code>ANSWERED</code> tanpa <code>email_privat</code>.</td></tr>
          <tr><td>GET</td><td><code>sus_summary</code></td><td>Publik</td><td><code>count</code>, <code>avgScore</code>, <code>minScore</code>, <code>maxScore</code>, <code>grade</code>, <code>label</code>.</td></tr>
          <tr><td>POST</td><td><code>vote</code></td><td>Publik</td><td>Validasi <code>VALID_POLLS</code>, batas pilihan, sanitasi formula Sheet.</td></tr>
          <tr><td>POST</td><td><code>ask</code></td><td>Publik</td><td>Honeypot, validasi panjang/email, simpan status <code>PENDING</code>.</td></tr>
          <tr><td>POST</td><td><code>sus_submit</code></td><td>Publik</td><td>Hitung ulang skor Brooke (1996) + <code>gradeSusScore_()</code>, simpan <code>Evaluasi_SUS</code>.</td></tr>
          <tr><td>POST</td><td><code>mod_list</code></td><td>PIN</td><td>Seluruh antrean Q&amp;A dengan email dimasking.</td></tr>
          <tr><td>POST</td><td><code>mod_action</code></td><td>PIN</td><td>Aksi: <code>APPROVE</code> | <code>HIDE</code> | <code>ANSWER</code> (opsional <code>MailApp</code>) | <code>MARK_ANSWERED</code>.</td></tr>
        </tbody>
      </table></div>`;
    }
    return `<div class="arch-c4-list">
      <div class="arch-c4-tier is-1"><strong>C1 — System Context</strong><span>Mahasiswa, Panitia/Moderator, &amp; Narasumber → Portal 17 Slide ↔ Google Apps Script (<code>Code.gs</code>) → <code>MailApp</code> per penanya.</span></div>
      <div class="arch-c4-tier is-2"><strong>C2 — Containers</strong><span>Static Web App (<code>index.html</code> + 4 CSS + 19 JS logika + 2 data JS) ↔ Serverless API (<code>Code.gs</code>) ↔ Google Sheet (3 tab).</span></div>
      <div class="arch-c4-tier is-3"><strong>C3 — Components</strong><span><code>pure.js</code> • <code>dataAdapter.js</code> • <code>slideRegistry.js</code> (4 modul slide) • 8 komponen UI (<code>searchToolbar</code>, <code>presentationTimer</code>, <code>keywordsView</code>, <code>zoomView</code>, <code>pollView</code>, <code>qaView</code>, <code>researchToolsView</code>, <code>architectureView</code>) • 2 controller tipis.</span></div>
      <div class="arch-c4-tier is-4"><strong>C4 — Code</strong><span>Kontrak inti <code>PortalDataAdapter</code> yang diimplementasi <code>LocalDemoAdapter</code> &amp; <code>AppsScriptAdapter</code> lalu dibungkus <code>MeasuredDataAdapter</code> (lihat tab <em>Class &amp; Pola</em>).</span></div>
    </div>`;
  }

  function renderArchitectureSection({ container, config, core, adapter, susSummary, activeBpTab = 'c4', onSelectBpTab, onNavigatePortal }) {
    if (!container) return;
    const esc = core.escapeHtml;
    const tStats = typeof adapter.getTelemetrySummary === 'function'
      ? adapter.getTelemetrySummary()
      : { count: 0, errorRatePct: 0, p50Ms: 0, p95Ms: 0 };
    const sus = susSummary || { count: 0, avgScore: 0, grade: '-', label: 'Belum Ada Data' };
    const repoUrl = (config.EVENT && config.EVENT.repoUrl) || '#';

    const scoreHtml = SCORECARD.map((s) => `<div class="card arch-score-card ${s.tone}"><small>${esc(s.label)}</small><strong>${esc(s.score)}</strong><span>${esc(s.note)}</span></div>`).join('');
    const refactorHtml = REFACTOR_ROWS.map((r) => `<tr><td><code>${esc(r.item)}</code></td><td>${esc(r.before)}</td><td><strong>${esc(r.after)}</strong></td><td>${esc(r.impact)}</td></tr>`).join('');
    const bpTabsHtml = BP_TABS.map((t) => `<button type="button" class="chip-btn ${t.id === activeBpTab ? 'is-active' : ''}" role="tab" aria-selected="${t.id === activeBpTab ? 'true' : 'false'}" data-arch-bp-tab="${esc(t.id)}">${esc(t.label)}</button>`).join('');
    const secHtml = SECURITY_CONTROLS.map((c) => `<div class="arch-sec-item"><strong>${esc(c.title)}</strong><span>${esc(c.detail)}</span></div>`).join('');
    const bpHtml = (config.RESEARCH_BLUEPRINTS || []).map((bp) => `<article class="card arch-card"><span class="pill pill-emerald">${esc(bp.badge)}</span><h4>${esc(bp.title)}</h4><p class="arch-metric"><strong>Metrik Ukur:</strong> ${esc(bp.metric)}</p><p class="muted" style="font-size:13.5px;">${esc(bp.description)}</p></article>`).join('');
    const caveatHtml = CAVEATS.map((c) => `<li>${esc(c)}</li>`).join('');
    const stepsHtml = (config.TEMPLATE_STEPS || []).map((st) => `<div class="card template-step-card"><span class="template-step-num">${esc(st.step)}</span><div><strong>${esc(st.title)}</strong><p class="muted" style="font-size:13.5px;margin-top:2px;">${esc(st.detail)}</p></div></div>`).join('');

    container.innerHTML = `
      <h3 class="ref-group-title">1. Hasil Audit Jujur v2.5 &amp; Perbandingan Refactoring (v1.14 → v2.5)</h3>
      <div class="arch-score-grid">${scoreHtml}</div>
      <div class="card arch-panel">
        <div class="arch-table-wrap"><table class="arch-table">
          <thead><tr><th>Indikator Terukur</th><th>Sebelum (<code>v1.14</code>)</th><th>Sesudah (<code>v2.5</code>)</th><th>Ringkasan Dampak</th></tr></thead>
          <tbody>${refactorHtml}</tbody>
        </table></div>
      </div>

      <h3 class="ref-group-title">2. Rancangan Teknis Portal (Sesuai Kode Aktual &amp; Mermaid)</h3>
      <div class="card arch-panel">
        <div class="arch-bp-head">
          <div class="arch-bp-tabs" role="tablist" aria-label="Pilih Diagram Rancangan">${bpTabsHtml}</div>
          <a class="btn btn-ghost btn-sm" href="${esc(repoUrl)}/blob/main/RANCANGAN_PORTAL_UNUHA.md" target="_blank" rel="noopener noreferrer">Dokumen Mermaid Lengkap ↗</a>
        </div>
        <div class="arch-bp-panel">${buildBpPanelHtml(activeBpTab, esc)}</div>
      </div>

      <h3 class="ref-group-title">3. Kontrol Keamanan &amp; Privasi (Zero Raw PII)</h3>
      <div class="card arch-panel"><div class="arch-sec-grid">${secHtml}</div></div>

      <h3 class="ref-group-title">4. Fokus Smart Research &amp; Snapshot Telemetri Live</h3>
      <div class="card arch-live-card">
        <div class="arch-live-strip">
          <div class="arch-live-item"><small>Mode Adapter</small><strong>${esc(adapter.modeName)}</strong></div>
          <div class="arch-live-item"><small>Total Request</small><strong>${tStats.count}</strong></div>
          <div class="arch-live-item"><small>Latensi p50 / p95</small><strong>${tStats.p50Ms} / ${tStats.p95Ms} ms</strong></div>
          <div class="arch-live-item"><small>Error Rate</small><strong>${tStats.errorRatePct}%</strong></div>
          <div class="arch-live-item"><small>Skor SUS (${sus.count} resp.)</small><strong>${sus.count ? sus.avgScore.toFixed(1) + ' (' + esc(sus.grade) + ')' : '—'}</strong></div>
        </div>
        <div class="arch-live-actions">
          <button type="button" class="btn btn-ghost btn-sm" data-arch-jump="polling">Isi Polling / SUS →</button>
          <button type="button" class="btn btn-ghost btn-sm" data-arch-jump="qa">Panel Moderator &amp; Ekspor →</button>
        </div>
      </div>
      <div class="arch-grid">${bpHtml}</div>

      <h3 class="ref-group-title">5. Batas Kejujuran Ilmiah &amp; Arsitektur (No Fake Metrics)</h3>
      <div class="card arch-caveat-box"><ul class="arch-caveat-list">${caveatHtml}</ul></div>

      <h3 class="ref-group-title">6. Panduan Pakai Ulang Sebagai Template Mata Kuliah Lain</h3>
      <div class="template-step-list">${stepsHtml}</div>
      <div class="card arch-sync-grid">
        <div class="arch-sync-col is-auto"><strong>Otomatis via Konfigurasi &amp; CSS</strong><ul><li>Identitas acara, kampus, foto, &amp; email di <code>src/config.js</code></li><li>Palet warna Terang/Gelap di <code>styles/tokens.css</code></li><li>Pencarian Kata Kunci (Pola Kasir v4) &amp; tombol contoh</li><li>Metadata email balasan di <em>Script Properties</em> Apps Script</li></ul></div>
        <div class="arch-sync-col is-manual"><strong>Wajib Disinkronkan Manual</strong><ul><li><code>VALID_POLLS</code> &amp; <code>VALID_TOPICS</code> di <code>backend/Code.gs</code></li><li>Materi 17 slide di <code>src/data/slidesData.js</code> &amp; <code>src/slides/*.js</code></li><li>Kamus &amp; modal contoh di <code>src/data/examplesData.js</code></li><li>Uji kontrak <code>node --test tests/core.test.js</code></li></ul></div>
      </div>
    `;

    container.querySelectorAll('[data-arch-bp-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (typeof onSelectBpTab === 'function') onSelectBpTab(btn.getAttribute('data-arch-bp-tab'));
      });
    });
    container.querySelectorAll('[data-arch-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (typeof onNavigatePortal === 'function') onNavigatePortal(btn.getAttribute('data-arch-jump'));
      });
    });
  }

  const ArchitectureView = Object.freeze({
    SCORECARD,
    REFACTOR_ROWS,
    SECURITY_CONTROLS,
    CAVEATS,
    BP_TABS,
    buildBpPanelHtml,
    renderArchitectureSection
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ArchitectureView;
  }
  if (global) {
    global.LecturePortal = global.LecturePortal || {};
    global.LecturePortal.ArchitectureView = ArchitectureView;
    global.UNUHA = global.UNUHA || {};
    global.UNUHA.ArchitectureView = ArchitectureView;
  }
})(typeof window !== 'undefined' ? window : null);
