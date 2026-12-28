(function (global) {
  'use strict';

  function triggerDownload(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /**
   * Widget Kuesioner Evaluasi Kegunaan Portal (All-Positive SUS — Sauro & Lewis, CHI 2011; berbasis Brooke, 1996)
   * + masukan tambahan terpisah di luar perhitungan skor SUS.
   */
  function renderSusWidget({ container, core, susSummary, onSubmit, onNotify }) {
    if (!container) return;
    const esc = core.escapeHtml;
    const devices = Array.isArray(core.SUS_DEVICES) ? core.SUS_DEVICES : ['Laptop / PC', 'Smartphone', 'Tablet'];
    const defaultDevice = typeof window !== 'undefined' && window.innerWidth <= 768 ? 'Smartphone' : 'Laptop / PC';
    const sum = susSummary || { count: 0, avgScore: 0, minScore: 0, maxScore: 0, grade: '-', label: 'Belum Ada Data' };
    const badgeCls = sum.count === 0 ? 'pill-muted' : sum.avgScore >= 80.3 ? 'pill-emerald' : sum.avgScore >= 68 ? 'pill-amber' : 'pill-rose';
    const avgEl = container.querySelector('#susAvgScoreVal');
    const badgeEl = container.querySelector('#susSummaryBadge');
    if (container.querySelector('#susSurveyForm') && avgEl && badgeEl) {
      avgEl.textContent = sum.count > 0 ? sum.avgScore.toFixed(1) : '—';
      badgeEl.className = `pill ${badgeCls}`;
      badgeEl.textContent = sum.count > 0 ? `Grade ${sum.grade} • ${sum.label} (${sum.count} resp.)` : 'Belum Ada Responden';
      return;
    }

    const rowsHtml = core.SUS_ITEMS.map((item) => `
      <fieldset class="sus-item-row">
        <legend><span class="sus-qline"><span class="sus-qnum">${item.id}.</span><span class="sus-qtext">${esc(item.text)}</span></span></legend>
        <div class="sus-scale" role="radiogroup" aria-label="Skala pernyataan ${item.id}">
          ${[1, 2, 3, 4, 5].map((val) => `
            <label class="sus-radio">
              <input type="radio" name="sus_q_${item.id}" value="${val}" required>
              <span>${val}</span>
            </label>
          `).join('')}
        </div>
      </fieldset>
    `).join('');

    const deviceOptionsHtml = devices.map((dev) => `<option value="${esc(dev)}"${dev === defaultDevice ? ' selected' : ''}>${esc(dev)}</option>`).join('');
    const contentScaleHtml = [1, 2, 3, 4, 5].map((val) => `
      <label class="sus-radio">
        <input type="radio" name="sus_content_rating" value="${val}">
        <span>${val}</span>
      </label>
    `).join('');

    container.innerHTML = `
      <article class="card sus-card">
        <div class="sus-head">
          <div>
            <span class="pill pill-emerald">Instrumen Riset Aktif • All-Positive SUS (Sauro &amp; Lewis, CHI 2011; berbasis Brooke, 1996)</span>
            <h3>Evaluasi Kegunaan Portal (Kuesioner SUS 10 Butir)</h3>
            <p class="muted">Portal ini juga dirancang sebagai rujukan belajar &amp; template proyek mandiri pasca-acara. Skala <strong>1</strong> (Sangat Tidak Setuju) s.d. <strong>5</strong> (Sangat Setuju). Skor SUS dihitung otomatis 0–100 tanpa menyimpan nama atau email.</p>
          </div>
          <div class="sus-summary-box">
            <small>Rata-rata Skor SUS</small>
            <strong id="susAvgScoreVal">${sum.count > 0 ? sum.avgScore.toFixed(1) : '—'}</strong>
            <span id="susSummaryBadge" class="pill ${badgeCls}">${sum.count > 0 ? `Grade ${esc(sum.grade)} • ${esc(sum.label)} (${sum.count} resp.)` : 'Belum Ada Responden'}</span>
          </div>
        </div>
        <form id="susSurveyForm" novalidate>
          <div class="sus-meta-grid">
            <div class="sus-meta-field">
              <label for="susRoleInput">Peran Responden (Anonim)</label>
              <select id="susRoleInput" class="input">
                <option value="Mahasiswa">Mahasiswa</option>
                <option value="Dosen / Pengajar">Dosen / Pengajar</option>
                <option value="Praktisi / Umum">Praktisi / Umum</option>
              </select>
            </div>
            <div class="sus-meta-field">
              <label for="susDeviceInput">Perangkat yang Digunakan</label>
              <select id="susDeviceInput" class="input">${deviceOptionsHtml}</select>
            </div>
          </div>
          <div class="sus-pos-note" role="note">
            Seluruh 10 pernyataan bernada <strong>positif</strong> (1 = Sangat Tidak Setuju s.d. 5 = Sangat Setuju) mengikuti versi tervalidasi <strong>All-Positive SUS (Sauro &amp; Lewis, 2011)</strong> agar bebas salah klik.
          </div>
          <div class="sus-scale-legend muted">
            <span>1 = Sangat Tidak Setuju</span>
            <span>3 = Netral</span>
            <span>5 = Sangat Setuju</span>
          </div>
          <div class="sus-items-list">${rowsHtml}</div>
          <div class="sus-extra-box">
            <div class="sus-extra-head">
              <span class="pill pill-muted">Di Luar Perhitungan Skor SUS • Opsional</span>
              <h4>Manfaat Materi &amp; Masukan Perbaikan</h4>
              <p class="muted">Bagian ini tidak memengaruhi skor SUS baku di atas, tetapi sangat membantu evaluasi konten dan penyempurnaan portal.</p>
            </div>
            <fieldset class="sus-item-row sus-extra-rating">
              <legend>Materi &amp; media di portal ini membantu saya memahami cara mengubah proyek kuliah menjadi riset dan perangkat lunak bersih.</legend>
              <div class="sus-scale" role="radiogroup" aria-label="Skala manfaat materi 1 sampai 5">
                ${contentScaleHtml}
                <button type="button" id="btnClearContentRating" class="btn btn-ghost btn-xs">Hapus</button>
              </div>
            </fieldset>
            <div class="sus-comment-group">
              <label for="susCommentInput">Komentar / Masukan Tambahan (Opsional)</label>
              <textarea id="susCommentInput" class="input sus-comment-textarea" rows="3" maxlength="500" placeholder="Bagian yang paling membantu, kendala yang ditemui (mis. tampilan HP/slide/komik), atau saran perbaikan portal..."></textarea>
              <div class="counter-row">
                <span>Anonim — mohon tidak mencantumkan nama, email, atau nomor pribadi.</span>
                <span id="susCommentCounter">0 / 500</span>
              </div>
            </div>
          </div>
          <div class="sus-actions">
            <button type="submit" class="btn btn-primary btn-sm">Kirim Evaluasi &amp; Masukan (Anonim)</button>
            <span id="susLastFeedback" class="muted" style="font-size:13px;"></span>
          </div>
        </form>
      </article>
    `;

    const form = container.querySelector('#susSurveyForm');
    const commentEl = container.querySelector('#susCommentInput');
    const counterEl = container.querySelector('#susCommentCounter');
    const clearRatingBtn = container.querySelector('#btnClearContentRating');
    if (commentEl && counterEl) {
      commentEl.addEventListener('input', () => { counterEl.textContent = `${commentEl.value.length} / 500`; });
    }
    if (clearRatingBtn && form) {
      clearRatingBtn.addEventListener('click', () => {
        form.querySelectorAll('input[name="sus_content_rating"]').forEach((r) => { r.checked = false; });
      });
    }
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const answers = [];
        for (let i = 1; i <= 10; i++) {
          const picked = form.querySelector(`input[name="sus_q_${i}"]:checked`);
          if (!picked) {
            onNotify(`Mohon pilih skor 1–5 untuk pernyataan SUS #${i}.`, 'error');
            return;
          }
          answers.push(Number(picked.value));
        }
        const role = form.querySelector('#susRoleInput')?.value || 'Mahasiswa';
        const device = form.querySelector('#susDeviceInput')?.value || defaultDevice;
        const pickedContent = form.querySelector('input[name="sus_content_rating"]:checked');
        const contentRating = pickedContent ? Number(pickedContent.value) : null;
        const comment = commentEl ? commentEl.value.trim() : '';
        const btn = form.querySelector('button[type="submit"]');
        btn.disabled = true;
        try {
          const res = await onSubmit({ role, device, answers, contentRating, comment });
          if (res) {
            form.reset();
            const devEl = form.querySelector('#susDeviceInput');
            if (devEl) devEl.value = defaultDevice;
            if (counterEl) counterEl.textContent = '0 / 500';
            if (typeof res.score === 'number') {
              const fb = container.querySelector('#susLastFeedback');
              const lbl = res.label || (core.gradeSusScore ? core.gradeSusScore(res.score).label : '');
              if (fb) fb.textContent = `Terima kasih! Skor SUS Anda: ${res.score.toFixed(1)}${lbl ? ` (${lbl})` : ''}.`;
            }
          }
        } finally {
          btn.disabled = false;
        }
      });
    }
  }

  /**
   * Panel Ekspor Riset Anonim (CSV RFC-4180 + JSON) & Telemetri Latensi Live (MeasuredDataAdapter).
   */
  function renderResearchExportPanel({ container, core, adapter, pollTopics, pollData, moderatorQuestions, susSummary, onNotify }) {
    if (!container) return;
    const esc = core.escapeHtml;
    const stats = typeof adapter.getTelemetrySummary === 'function'
      ? adapter.getTelemetrySummary()
      : { count: 0, errorCount: 0, errorRatePct: 0, minMs: 0, avgMs: 0, p50Ms: 0, p95Ms: 0, maxMs: 0 };

    container.innerHTML = `
      <div class="research-tools-box">
        <div class="research-tools-head">
          <div>
            <span class="pill pill-emerald">Instrumentasi Smart Research</span>
            <h4>Telemetri Latensi Adapter &amp; Ekspor Data Riset Anonim</h4>
            <p class="muted" style="font-size:12.5px;">Seluruh ekspor menghapus <code>nama</code>, <code>email</code>, dan kredensial pribadi sebelum diunduh (mitigasi formula injection CWE-1236 aktif).</p>
          </div>
        </div>
        <div class="telemetry-grid">
          <div class="telemetry-stat"><small>Mode Adapter</small><strong>${esc(adapter.modeName || '-')}</strong></div>
          <div class="telemetry-stat"><small>Total Request</small><strong>${stats.count}</strong></div>
          <div class="telemetry-stat"><small>Latensi p50</small><strong>${stats.p50Ms} ms</strong></div>
          <div class="telemetry-stat"><small>Latensi p95</small><strong>${stats.p95Ms} ms</strong></div>
          <div class="telemetry-stat"><small>Error Rate</small><strong>${stats.errorRatePct}%</strong></div>
        </div>
        <div class="research-export-btns">
          <button type="button" id="btnExportPollCsv" class="btn btn-ghost btn-sm">Unduh CSV Polling (Anonim)</button>
          <button type="button" id="btnExportQaCsv" class="btn btn-ghost btn-sm">Unduh CSV Q&amp;A (Anonim)</button>
          <button type="button" id="btnExportResearchJson" class="btn btn-primary btn-sm">Unduh JSON Paket Riset</button>
        </div>
      </div>
    `;

    const stamp = new Date().toISOString().slice(0, 10);
    const btnPoll = container.querySelector('#btnExportPollCsv');
    if (btnPoll) {
      btnPoll.addEventListener('click', () => {
        const headers = ['poll_id', 'poll_title', 'respondents', 'option', 'votes', 'percent', 'rank'];
        const rows = [];
        (pollTopics || []).forEach((t) => {
          const st = (pollData && pollData[t.id]) || { respondents: 0, counts: {} };
          core.rankPollOptions(t.options, st.counts, st.respondents).forEach((r) => {
            rows.push([t.id, t.title, Number(st.respondents || 0), r.label, r.count, r.percent, r.rank]);
          });
        });
        triggerDownload(`polling-anonim-${stamp}.csv`, `\uFEFF${core.buildCsvString(headers, rows)}`, 'text/csv;charset=utf-8');
        onNotify('CSV Polling anonim berhasil diunduh.', 'success');
      });
    }

    const btnQa = container.querySelector('#btnExportQaCsv');
    if (btnQa) {
      btnQa.addEventListener('click', () => {
        const anon = core.anonymizeQuestionsForExport(moderatorQuestions || []);
        const headers = ['respondent_id', 'timestamp', 'prodi', 'topik', 'status', 'order_no', 'pertanyaan', 'sudah_dijawab', 'panjang_pertanyaan_karakter'];
        const rows = anon.map((a) => headers.map((h) => a[h]));
        triggerDownload(`qa-anonim-${stamp}.csv`, `\uFEFF${core.buildCsvString(headers, rows)}`, 'text/csv;charset=utf-8');
        onNotify('CSV Q&A anonim (tanpa nama/email) berhasil diunduh.', 'success');
      });
    }

    const btnJson = container.querySelector('#btnExportResearchJson');
    if (btnJson) {
      btnJson.addEventListener('click', () => {
        const pkg = {
          exported_at: new Date().toISOString(),
          adapter_mode: adapter.modeName,
          telemetry_summary: stats,
          telemetry_samples: typeof adapter.getTelemetrySamples === 'function' ? adapter.getTelemetrySamples() : [],
          sus_summary: susSummary || null,
          polls: pollData || {},
          questions_anonymized: core.anonymizeQuestionsForExport(moderatorQuestions || [])
        };
        triggerDownload(`paket-riset-portal-${stamp}.json`, JSON.stringify(pkg, null, 2), 'application/json;charset=utf-8');
        onNotify('Paket JSON riset anonim + telemetri latensi berhasil diunduh.', 'success');
      });
    }
  }

  const ResearchToolsView = Object.freeze({ renderSusWidget, renderResearchExportPanel });

  if (typeof module !== 'undefined' && module.exports) module.exports = ResearchToolsView;
  if (global) {
    global.LecturePortal = global.LecturePortal || {};
    global.LecturePortal.ResearchToolsView = ResearchToolsView;
    global.UNUHA = global.UNUHA || {};
    global.UNUHA.ResearchToolsView = ResearchToolsView;
  }
})(typeof window !== 'undefined' ? window : null);
