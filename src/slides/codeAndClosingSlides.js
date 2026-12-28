(function (global) {
  'use strict';

  function registerCodeAndClosingSlides(registry, helpers) {
    const { renderKicker, renderCodeLines, codeFileLabel } = helpers;

    registry.register(13, ({ esc, meta, data, state }) => {
      const langs = Object.entries(data.CODE_SLIDE_13);
      const cur = data.CODE_SLIDE_13[state.s13Lang] || data.CODE_SLIDE_13.ts;
      const fileName = codeFileLabel(state.s13Lang, 'Produk');
      const langBtns = langs.map(([k, v]) => `
        <button type="button" class="chip-btn ${k === state.s13Lang ? 'is-active' : ''}" data-action="s13-lang" data-value="${k}">${esc(v.label)}</button>
      `).join('');
      const badNotes = (cur.badNotes || []).map((n) => `<li>${esc(n)}</li>`).join('');
      const goodNotes = (cur.goodNotes || []).map((n) => `<li>${esc(n)}</li>`).join('');
      return `
        <div class="s-layout">
          <div class="s-head s-head-flex">
            <div>
              ${renderKicker(meta, esc)}
              <h2>Clean Code &amp; Enkapsulasi Aturan (<em>Invariant Encapsulation</em>)</h2>
            </div>
            <div class="s-tab-row s-inline-tabs">${langBtns}</div>
          </div>
          <div class="s-grid-2 s-code-compare-grid">
            <div class="s-code-card">
              <div class="s-code-panel is-bad">
                <div class="s-code-label">
                  <span class="s-code-dots"><i></i><i></i><i></i></span>
                  <span class="code-verdict-badge is-bad">✗ BEFORE • BUKAN CLEAN CODE</span>
                  <span class="s-code-title-txt">${esc(fileName)} — Anemic Getter/Setter</span>
                  <button type="button" class="s-code-zoom-btn is-bad" data-action="s13-zoom" data-value="bad">Perbesar + Zoom</button>
                </div>
                <div class="code-box is-compact">${renderCodeLines(cur.bad, esc)}</div>
              </div>
              <div class="s-code-explain is-bad"><strong class="explain-head">Penjelasan Masalah:</strong><ul>${badNotes}</ul></div>
            </div>
            <div class="s-code-card">
              <div class="s-code-panel is-good">
                <div class="s-code-label">
                  <span class="s-code-dots"><i></i><i></i><i></i></span>
                  <span class="code-verdict-badge is-good">✓ AFTER • CLEAN CODE</span>
                  <span class="s-code-title-txt">${esc(fileName)} — Enkapsulasi Aturan Bisnis</span>
                  <button type="button" class="s-code-zoom-btn is-good" data-action="s13-zoom" data-value="good">Perbesar + Zoom</button>
                </div>
                <div class="code-box is-compact">${renderCodeLines(cur.good, esc)}</div>
              </div>
              <div class="s-code-explain is-good"><strong class="explain-head">Kenapa Ini Clean Code:</strong><ul>${goodNotes}</ul></div>
            </div>
          </div>
          <div class="s-anti-strip">
            <span class="pill pill-rose">4 Anti-Pattern Klasik</span>
            <span>God Class</span><span>•</span><span>Logic di View / SQL</span><span>•</span><span>Konfigurasi Tertulis Mati (Hardcoded Config)</span><span>•</span><span>Copy-Paste Antar-Fitur</span>
          </div>
          <div class="s-cite">Sumber: <a href="https://martinfowler.com/bliki/AnemicDomainModel.html" target="_blank" rel="noopener noreferrer">Fowler, M. (2003) — Anemic Domain Model ↗</a>; <a href="https://www.pearson.com/en-us/subject-catalog/p/effective-java/P200000000180" target="_blank" rel="noopener noreferrer">Bloch, J. (2018) — Effective Java ↗</a>.</div>
        </div>
      `;
    });

    registry.register(14, ({ esc, meta, data, state }) => {
      const langs = Object.entries(data.CODE_SLIDE_14);
      const cur = data.CODE_SLIDE_14[state.s14Lang] || data.CODE_SLIDE_14.ts;
      const beforeFile = codeFileLabel(state.s14Lang, 'OldCheckoutController');
      const afterFile = codeFileLabel(state.s14Lang, 'CheckoutHandler');
      const langBtns = langs.map(([k, v]) => `
        <button type="button" class="chip-btn ${k === state.s14Lang ? 'is-active' : ''}" data-action="s14-lang" data-value="${k}">${esc(v.label)}</button>
      `).join('');
      const beforeNotes = (cur.beforeNotes || []).map((n) => `<li>${esc(n)}</li>`).join('');
      const afterNotes = (cur.afterNotes || []).map((n) => `<li>${esc(n)}</li>`).join('');
      return `
        <div class="s-layout s-layout-tight">
          <div class="s-head s-head-flex">
            <div>
              ${renderKicker(meta, esc)}
              <h2>Bedah Kasus: Autopsi <em>Controller</em> Kasir Gemuk (<em>God Controller</em>)</h2>
              <p>Ilustrasi ringkas pola <em>controller</em> ratusan–ribuan baris yang menumpuk semua tugas — bandingkan langsung <strong>Before</strong> vs <strong>After</strong>.</p>
            </div>
            <div class="s-tab-row s-inline-tabs">${langBtns}</div>
          </div>
          <div class="s-grid-2 s-code-compare-grid">
            <div class="s-code-card">
              <div class="s-code-panel is-bad">
                <div class="s-code-label">
                  <span class="s-code-dots"><i></i><i></i><i></i></span>
                  <span class="code-verdict-badge is-bad">✗ BEFORE • BUKAN CLEAN CODE</span>
                  <span class="s-code-title-txt">${esc(beforeFile)} — Gaya Tugas</span>
                  <button type="button" class="s-code-zoom-btn is-bad" data-action="s14-zoom" data-value="before">Perbesar + Zoom</button>
                </div>
                <div class="code-box s-code-s14 is-compact">${renderCodeLines(cur.before, esc)}</div>
              </div>
              <div class="s-code-explain is-bad"><strong class="explain-head">Masalah Utama:</strong><ul>${beforeNotes}</ul></div>
            </div>
            <div class="s-code-card">
              <div class="s-code-panel is-good">
                <div class="s-code-label">
                  <span class="s-code-dots"><i></i><i></i><i></i></span>
                  <span class="code-verdict-badge is-good">✓ AFTER • CLEAN CODE</span>
                  <span class="s-code-title-txt">${esc(afterFile)} — Arsitektur Bersih</span>
                  <button type="button" class="s-code-zoom-btn is-good" data-action="s14-zoom" data-value="after">Perbesar + Zoom</button>
                </div>
                <div class="code-box s-code-s14 is-compact">${renderCodeLines(cur.after, esc)}</div>
              </div>
              <div class="s-code-explain is-good"><strong class="explain-head">Peningkatan Arsitektur:</strong><ul>${afterNotes}</ul></div>
            </div>
          </div>
          <div class="s-diagram-stack" aria-label="Perbandingan Diagram Before vs After">
            <div class="s-diagram-strip is-compact">
              <span class="s-strip-label is-bad">BEFORE:</span>
              <div class="s-node is-danger is-sm">1 Controller Gemuk: Validasi + Diskon + SQL + Midtrans + WA (Ubah 1 = Risiko Rusak Semua)</div>
            </div>
            <div class="s-diagram-strip is-compact">
              <span class="s-strip-label is-good">AFTER:</span>
              <div class="s-node is-role is-sm">1. CheckoutHandler (Shell)</div><span class="s-arrow-sm">→</span>
              <div class="s-node is-role is-sm">2. PricingCore (Pure)</div><span class="s-arrow-sm">→</span>
              <div class="s-node is-role is-sm">3. PaymentGateway (Adapter)</div><span class="s-arrow-sm">→</span>
              <div class="s-node is-role is-sm">4. OrderPaidEvent (Observer)</div>
            </div>
          </div>
          <div class="s-cite">Sumber: <a href="https://www.destroyallsoftware.com/talks/boundaries" target="_blank" rel="noopener noreferrer">Bernhardt, G. (2012) — Boundaries ↗</a>; <a href="https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html" target="_blank" rel="noopener noreferrer">Martin, R. C. (2017) — Clean Architecture ↗</a>.</div>
        </div>
      `;
    });

    registry.register(15, ({ esc, meta }) => `
      <div class="s-layout">
        <div class="s-head">
          ${renderKicker(meta, esc)}
          <h2>4 Langkah Awal Perubahan</h2>
          <p>Tidak perlu langsung menulis ulang semuanya — mulailah dari satu proyek kuliah yang sudah ada. Klik teks bergaris bawah untuk melihat contoh.</p>
        </div>
        <div class="s-grid-2">
          <div class="s-step-card"><span class="s-step-num">1</span><div><h4>Validasi Masalah Nyata</h4><p>Datangi 1 mitra sekitar (UMKM/sekolah/klinik) dan lakukan <button type="button" class="s-inline-ex-link" data-action="open-example" data-value="observasi">observasi ↗</button> serta <button type="button" class="s-inline-ex-link" data-action="open-example" data-value="wawancara">wawancara ↗</button> sebelum membuka editor kode.</p></div></div>
          <div class="s-step-card"><span class="s-step-num">2</span><div><h4>Gambar 2 Diagram Inti</h4><p>Buat 1 diagram konteks/alur dan 1 diagram <em>Class/Sequence</em> ringkas dengan <button type="button" class="s-inline-ex-link" data-action="open-example" data-value="mermaid">Mermaid di <code>README.md</code> ↗</button>.</p></div></div>
          <div class="s-step-card"><span class="s-step-num">3</span><div><h4>Pecah 1 Controller Gemuk</h4><p>Pisahkan 1 <button type="button" class="s-inline-ex-link" data-action="open-example" data-value="split_controller">fungsi perhitungan murni ↗</button> dari akses DB/UI dan bungkus layanan eksternal di balik <code>interface</code>.</p></div></div>
          <div class="s-step-card"><span class="s-step-num">4</span><div><h4>Siapkan 1 Metrik Uji</h4><p>Gunakan standar kualitas (<button type="button" class="s-inline-ex-link" data-action="open-example" data-value="iso_maintainability">ISO 25010 ↗</button>, <button type="button" class="s-inline-ex-link" data-action="open-example" data-value="perf_rps_p95">latensi/RPS ↗</button>, atau <button type="button" class="s-inline-ex-link" data-action="open-example" data-value="sus">SUS ↗</button>) agar proyek siap menjadi portofolio &amp; riset.</p></div></div>
        </div>
      </div>
    `);

    registry.register(16, ({ esc, meta, data }) => {
      const renderRefList = (items) => items.map((r) => {
        const links = (r.links || []).map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.label)}</a>`).join(' • ');
        return `<li><strong>${esc(r.topic)}:</strong> ${esc(r.citation)}${links ? ` — ${links}` : ''}</li>`;
      }).join('');
      return `
        <div class="s-layout">
          <div class="s-head">
            ${renderKicker(meta, esc)}
            <h2>Daftar Pustaka &amp; Rujukan Terverifikasi</h2>
            <p>Seluruh tautan &amp; DOI di bawah aktif dan dapat diklik langsung melalui versi web portal.</p>
          </div>
          <div class="s-grid-2">
            <div class="s-panel s-panel-accent"><span class="pill pill-crimson">Data &amp; Standar Mutakhir (2023–2026)</span><ul class="s-ref-list">${renderRefList(data.REFERENCES.modern)}</ul></div>
            <div class="s-panel s-panel-gold"><span class="pill pill-amber">Karya Fondasional (<em>Seminal Works</em>)</span><ul class="s-ref-list">${renderRefList(data.REFERENCES.foundational)}</ul></div>
          </div>
        </div>
      `;
    });

    registry.register(17, ({ esc, meta, config, state }) => {
      const ev = config.EVENT;
      const list = (state.publicQuestions || []).slice(0, 6);
      const qHtml = list.length
        ? list.map((q) => `
            <div class="s-qa-item ${q.status === 'ANSWERED' ? 'is-answered' : ''}">
              <div class="s-qa-meta">
                ${q.order_no > 0 ? `<span class="order-badge ${q.status === 'ANSWERED' ? 'is-done' : ''}">No. ${q.order_no}</span>` : ''}
                <span class="pill ${q.status === 'ANSWERED' ? 'pill-emerald' : 'pill-crimson'}">${q.status === 'ANSWERED' ? 'Sudah Terjawab' : 'Siap Dibahas'}</span>
                <strong>${esc(q.nama)}</strong>
                ${q.prodi ? `<small class="muted">${esc(q.prodi)}</small>` : ''}
              </div>
              <p class="s-qa-text">${esc(q.pertanyaan)}</p>
              ${q.jawaban ? `<div class="s-qa-answer"><strong>Jawaban:</strong> ${esc(q.jawaban)}</div>` : ''}
            </div>
          `).join('')
        : '<div class="s-empty">Belum ada pertanyaan yang disetujui moderator. Silakan kirim lewat tab Tanya &amp; Q&amp;A portal atau chat Zoom.</div>';
      return `
        <div class="s-layout">
          <div class="s-head s-head-flex">
            <div>
              ${renderKicker(meta, esc)}
              <h2>Diskusi &amp; Q&amp;A</h2>
              <p>Pertanyaan pilihan moderator — yang sudah dijawab otomatis turun ke bawah tanpa mengubah nomor urut.</p>
            </div>
            <div class="s-head-actions">
              <button type="button" class="btn-inline" data-action="s17-refresh">Muat Ulang</button>
              <button type="button" class="btn-inline" data-action="open-qa-portal">Portal Q&amp;A</button>
            </div>
          </div>
          <div class="s-qa-grid">
            <div class="s-qa-list">${qHtml}</div>
            <div class="s-panel s-speaker-box">
              <span class="pill pill-amber">Terima Kasih, ${esc(ev.hostShort || 'Universitas Nurul Huda')}!</span>
              <h3>${esc(ev.speakerName)}</h3>
              <p>${esc(ev.speakerAffiliation)}</p>
              <div class="s-contact-item"><small>Email Resmi</small><a href="mailto:${esc(ev.speakerEmail)}">${esc(ev.speakerEmail)}</a></div>
              <div class="s-contact-item"><small>Portal &amp; Repo Kode</small><a href="${esc(ev.pagesUrl)}" target="_blank" rel="noopener noreferrer">GitHub Pages Kuliah Tamu</a></div>
            </div>
          </div>
        </div>
      `;
    });
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { registerCodeAndClosingSlides };
  }
  const ns = global && (global.LecturePortal || global.UNUHA);
  if (ns && ns.SlideRegistry) {
    registerCodeAndClosingSlides(ns.SlideRegistry.defaultRegistry, ns.SlideRegistry.helpers);
  }
})(typeof window !== 'undefined' ? window : null);
