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
   * Widget Kuesioner Evaluasi Kegunaan Portal (SUS 10 Butir — Brooke, 1996).
   * Menghasilkan data riset empiris nyata untuk validasi pengguna akhir.
   */
  function renderSusWidget({ container, core, susSummary, onSubmit, onNotify }) {
    if (!container) return;
    const esc = core.escapeHtml;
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
        <legend><span class="sus-qnum">${item.id}.</span> ${esc(item.text)}</legend>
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

    container.innerHTML = `
      <article class="card sus-card">
        <div class="sus-head">
          <div>
            <span class="pill pill-emerald">Instrumen Riset Aktif • Brooke (1996)</span>
            <h3>Evaluasi Kegunaan Portal (Kuesioner SUS 10 Butir)</h3>
            <p class="muted">Skala <strong>1</strong> (Sangat Tidak Setuju) s.d. <strong>5</strong> (Sangat Setuju). Skor otomatis dihitung 0–100 tanpa menyimpan nama atau email.</p>
          </div>
          <div class="sus-summary-box">
            <small>Rata-rata Skor SUS</small>
            <strong id="susAvgScoreVal">${sum.count > 0 ? sum.avgScore.toFixed(1) : '—'}</strong>
            <span id="susSummaryBadge" class="pill ${badgeCls}">${sum.count > 0 ? `Grade ${esc(sum.grade)} • ${esc(sum.label)} (${sum.count} resp.)` : 'Belum Ada Responden'}</span>
          </div>
        </div>
        <form id="susSurveyForm" novalidate>
          <div class="sus-role-row">
            <label for="susRoleInput">Peran Responden (Anonim)</label>
            <select id="susRoleInput" class="input" style="max-width:260px;">
              <option value="Mahasiswa">Mahasiswa</option>
              <option value="Dosen / Pengajar">Dosen / Pengajar</option>
              <option value="Praktisi / Umum">Praktisi / Umum</option>
            </select>
          </div>
          <div class="sus-scale-legend muted">
            <span>1 = Sangat Tidak Setuju</span>
            <span>3 = Netral</span>
            <span>5 = Sangat Setuju</span>
          </div>
          <div class="sus-items-list">${rowsHtml}</div>
          <div class="sus-actions">
            <button type="submit" class="btn btn-primary btn-sm">Kirim Evaluasi SUS (Anonim)</button>
            <span id="susLastFeedback" class="muted" style="font-size:13px;"></span>
          </div>
        </form>
      </article>
    `;

    const form = container.querySelector('#susSurveyForm');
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
        const btn = form.querySelector('button[type="submit"]');
        btn.disabled = true;
        try {
          const res = await onSubmit({ role, answers });
          form.reset();
          if (res && typeof res.score === 'number') {
            const fb = container.querySelector('#susLastFeedback');
            const lbl = res.label || (core.gradeSusScore ? core.gradeSusScore(res.score).label : '');
            if (fb) fb.textContent = `Terima kasih! Skor SUS Anda: ${res.score.toFixed(1)}${lbl ? ` (${lbl})` : ''}.`;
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
