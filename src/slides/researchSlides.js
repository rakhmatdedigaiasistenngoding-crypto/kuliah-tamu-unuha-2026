(function (global) {
  'use strict';

  function registerResearchSlides(registry, helpers) {
    const { renderKicker } = helpers;

    registry.register(4, ({ esc, meta }) => `
      <div class="s-layout">
        <div class="s-head s-head-flex">
          <div>
            ${renderKicker(meta, esc)}
            <h2>Smart Research Dimulai dari Sumber Masalah</h2>
            <p>Membandingkan pola tugas berbasis asumsi dengan riset yang berangkat dari masalah nyata di lapangan.</p>
          </div>
          <div class="s-example-bar">
            <button type="button" class="ex-trigger-btn" data-action="open-example" data-value="observasi">Contoh Observasi</button>
            <button type="button" class="ex-trigger-btn" data-action="open-example" data-value="wawancara">Contoh Wawancara</button>
            <button type="button" class="ex-trigger-btn" data-action="open-example" data-value="pertanyaan_riset">Contoh Pertanyaan Riset</button>
          </div>
        </div>
        <div class="s-grid-2">
          <div class="s-panel s-panel-warn">
            <span class="pill pill-rose">Pola Umum Tugas</span>
            <h3 class="s-card-title">Asumsi Internet / Soal Statis</h3>
            <ul class="s-list">
              <li>Fitur disusun berdasarkan tebakan atau salinan tutorial.</li>
              <li>Tidak pernah divalidasi ke pengguna lapangan (UMKM/sekolah/klinik).</li>
              <li>Sering berakhir sebagai CRUD seragam tanpa pembeda ilmiah.</li>
            </ul>
          </div>
          <div class="s-panel s-panel-good">
            <span class="pill pill-emerald">Smart Research (2 Lapis)</span>
            <h3 class="s-card-title">Berangkat dari Kebutuhan Nyata</h3>
            <div class="s-layer-box">
              <strong>Lapis 1 — Product Discovery (Semua Semester)</strong>
              <span>Observasi &amp; wawancara narasumber langsung untuk memetakan masalah riil &amp; alur kerja.</span>
            </div>
            <div class="s-layer-box is-amber">
              <strong>Lapis 2 — Riset Berbasis Bukti Nyata (Empiris) &amp; Publikasi (Skripsi/Jurnal)</strong>
              <span>Merumuskan pertanyaan riset &amp; merancang modul yang dapat diukur dengan data nyata.</span>
            </div>
          </div>
        </div>
      </div>
    `);

    registry.register(5, ({ esc, meta }) => `
      <div class="s-layout">
        <div class="s-head s-head-flex">
          <div>
            ${renderKicker(meta, esc)}
            <h2>Merancang Sebelum Ngoding: UML, ERD, &amp; C4 Model</h2>
            <p>Perancangan visual menjaga keselarasan antara metodologi skripsi/jurnal, kontrak tim, dan kode nyata.</p>
          </div>
          <div class="s-example-bar">
            <button type="button" class="ex-trigger-btn" data-action="open-example" data-value="uml">Contoh UML</button>
            <button type="button" class="ex-trigger-btn" data-action="open-example" data-value="erd">Contoh ERD</button>
            <button type="button" class="ex-trigger-btn" data-action="open-example" data-value="c4">Contoh C4</button>
            <button type="button" class="ex-trigger-btn" data-action="open-example" data-value="mermaid">Contoh Mermaid</button>
          </div>
        </div>
        <div class="s-grid-3">
          <div class="s-panel s-panel-gold">
            <span class="pill pill-amber">Skripsi &amp; Jurnal</span>
            <h3 class="s-card-title">Metodologi Otentik</h3>
            <p class="s-body"><em>Use Case</em>, <em>Sequence</em>, &amp; <em>Class Diagram</em> tetap penting di Bab III/Methods untuk menjelaskan alur &amp; batas modul secara visual.</p>
          </div>
          <div class="s-panel s-panel-accent">
            <span class="pill pill-crimson">Dokumen Proyek / KAK</span>
            <h3 class="s-card-title">Kontrak Tim &amp; Klien</h3>
            <p class="s-body">Menyamakan persepsi alur bisnis (<em>Activity Diagram</em>), skema data (ERD), dan kontrak API sebelum pekerjaan dibagi.</p>
          </div>
          <div class="s-panel s-panel-good">
            <span class="pill pill-emerald">Praktik Industri</span>
            <h3 class="s-card-title">C4 &amp; Diagram Berbasis Teks (Diagram-as-Code)</h3>
            <p class="s-body">Hindari merancang berlebihan di awal (<em>Big Design Up Front</em>) ratusan kelas. Gambar batas modul inti memakai <strong>Mermaid / PlantUML</strong> di repo Git agar selalu sinkron.</p>
          </div>
        </div>
        <div class="s-diagram-strip" aria-label="Alur Perancangan Sebelum Implementasi">
          <span class="s-strip-label">Alur Rancangan:</span>
          <div class="s-node">Masalah Mitra</div><span class="s-arrow-sm">→</span>
          <button type="button" class="s-node is-design" data-action="open-example" data-value="c4" title="Lihat contoh C4 Model">C4 Model</button><span class="s-arrow-sm">→</span>
          <button type="button" class="s-node is-design" data-action="open-example" data-value="uml" title="Lihat contoh UML (Use Case, Sequence, Class)">UML Kritis</button><span class="s-arrow-sm">→</span>
          <button type="button" class="s-node is-design" data-action="open-example" data-value="erd" title="Lihat contoh ERD &amp; relasi tabel">ERD &amp; Kontrak</button><span class="s-arrow-sm">→</span>
          <div class="s-node">Implementasi</div>
        </div>
      </div>
    `);

    registry.register(6, ({ esc, meta, data, state }) => {
      const eng = data.RESEARCH_SIM_ENGINES[state.researchEngineId] || data.RESEARCH_SIM_ENGINES.rule;
      const btns = Object.values(data.RESEARCH_SIM_ENGINES).map((item) => `
        <button type="button" class="plug-btn ${item.id === eng.id ? 'is-active' : ''}" data-action="s6-engine" data-value="${esc(item.id)}">
          <span class="plug-badge">${esc(item.badge)}</span>
          <strong>${esc(item.label)}</strong>
          <small>${esc(item.name)}</small>
        </button>
      `).join('');
      return `
        <div class="s-layout">
          <div class="s-head s-head-flex">
            <div>
              ${renderKicker(meta, esc)}
              <h2>IMRaD &amp; Inti Riset Lepas-Pasang (<em>Pluggable Core</em>)</h2>
              <p>Satu aplikasi kasir UMKM / prediksi akademik tetap sama — cukup tukar mesin uji lewat <code>interface IPredictor</code>.</p>
            </div>
            <div class="s-example-bar">
              <button type="button" class="ex-trigger-btn" data-action="open-example" data-value="modul_terukur">Contoh Modul &amp; Log Uji</button>
            </div>
          </div>
          <div class="s-intro-strip">
            <strong>Pengantar:</strong> <strong>IMRaD</strong> (<em>Introduction, Methods, Results, Discussion</em>) adalah format standar artikel ilmiah. Slide ini membahas pemisahan algoritma ke <strong>modul lepas-pasang (<em>Pluggable Core</em>)</strong> agar beberapa metode bisa dibandingkan secara adil tanpa mengubah UI maupun database.
          </div>
          <div class="s-plug-layout">
            <div class="s-panel s-panel-accent">
              <h3 class="s-card-title">Peta Arsitektur → Riset</h3>
              <div class="s-map-row"><span>Batas Modul / UML</span><strong>Bab III (Methods)</strong></div>
              <div class="s-map-row"><span>Soket Interface</span><strong>Variabel Kontrol</strong></div>
              <div class="s-map-row"><span>Pure Core + Log</span><strong>Bab IV (Results)</strong></div>
              <div class="s-map-row"><span>Repo &amp; Unit Test</span><strong>Bisa Diuji Ulang (Reproduksibilitas)</strong></div>
            </div>
            <div class="s-panel s-panel-gold">
              <div class="s-sim-socket"><span>UI + DB + Controller (Tetap)</span><span class="s-socket-pill">implements IPredictor</span></div>
              <div class="s-plug-grid">${btns}</div>
              <div class="s-metrics-strip">
                <div class="s-metric"><small>Akurasi (Ilustrasi)</small><strong>${esc(eng.accuracy)}</strong></div>
                <div class="s-metric"><small>F1-Score</small><strong>${esc(eng.f1Score)}</strong></div>
                <div class="s-metric"><small>Latensi</small><strong>${esc(eng.latencyMs)}</strong></div>
                <div class="s-metric"><small>Memori</small><strong>${esc(eng.ramMb)}</strong></div>
              </div>
              <div class="s-code-inline"><code>${esc(eng.codeNote)}</code></div>
              <p class="s-sim-note">${esc(eng.pros)} <em>(Angka ilustrasi untuk perbandingan setara / apple-to-apple.)</em></p>
            </div>
          </div>
          <div class="s-cite">Sumber: Pola Strategy/Adapter (Gamma et al., 1994) &amp; <a href="https://www.destroyallsoftware.com/talks/boundaries" target="_blank" rel="noopener noreferrer">Bernhardt (2012) — Boundaries ↗</a>.</div>
        </div>
      `;
    });

    registry.register(7, ({ esc, meta }) => `
      <div class="s-layout">
        <div class="s-head s-head-flex">
          <div>
            ${renderKicker(meta, esc)}
            <h2><em>Build Once, Harvest Thrice</em> &amp; 4 Metrik Riset Valid</h2>
            <p>Naik kelas dari pengujian <em>“Tombol Simpan Berhasil”</em> menuju evaluasi ilmiah yang diakui jurnal.</p>
          </div>
          <div class="s-example-bar">
            <button type="button" class="ex-trigger-btn" data-action="open-example" data-value="sus">Contoh 10 Butir SUS</button>
          </div>
        </div>
        <div class="s-harvest-ribbon">
          <div class="s-ribbon-step is-1"><span class="s-ribbon-num">1</span><div><strong>Produk / Portofolio</strong><span>Repo rapi, demo berjalan, siap dipakai mitra.</span></div></div>
          <div class="s-ribbon-step is-2"><span class="s-ribbon-num">2</span><div><strong>Skripsi / Tugas Akhir</strong><span>Eksperimen lanjutan tanpa bangun dari nol.</span></div></div>
          <div class="s-ribbon-step is-3"><span class="s-ribbon-num">3</span><div><strong>Artikel SINTA / Prosiding</strong><span>Kontribusi terfokus dengan data bukti nyata (empiris).</span></div></div>
        </div>
        <div class="s-kpi-grid">
          <div class="s-kpi-col"><div class="s-kpi-head is-crimson">AI &amp; Machine Learning</div><div class="s-kpi-body"><div class="s-kpi-big">F1 / ms</div><h4>Akurasi &amp; Latensi</h4><p>Bandingkan F1-Score, RMSE, waktu respons, &amp; biaya inferensi antar-model.</p><button type="button" class="s-kpi-ex-btn" data-action="open-example" data-value="modul_terukur">Lihat Contoh ↗</button></div></div>
          <div class="s-kpi-col"><div class="s-kpi-head is-emerald">Software Quality</div><div class="s-kpi-body"><div class="s-kpi-big">ISO 25010</div><h4>Maintainability</h4><p>Ukur kompleksitas cabang (<em>cyclomatic complexity</em>), keterikatan modul (<em>coupling</em>), &amp; cakupan tes pasca-perapian kode (<em>refactoring</em>).</p><button type="button" class="s-kpi-ex-btn" data-action="open-example" data-value="iso_maintainability">Lihat Contoh ↗</button></div></div>
          <div class="s-kpi-col"><div class="s-kpi-head is-gold">Performa Backend</div><div class="s-kpi-body"><div class="s-kpi-big">RPS / p95</div><h4>Kapasitas (Throughput)</h4><p>Uji beban endpoint sebelum &amp; sesudah optimasi query maupun caching.</p><button type="button" class="s-kpi-ex-btn" data-action="open-example" data-value="perf_rps_p95">Lihat Contoh ↗</button></div></div>
          <div class="s-kpi-col"><div class="s-kpi-head is-dark">Validasi Pengguna</div><div class="s-kpi-body"><div class="s-kpi-big">SUS 0–100</div><h4>Skala Kegunaan (SUS)</h4><p>Kuesioner kemudahan pakai (<em>Usability Scale</em>) 10 butir pada pengguna nyata (UMKM, sekolah, atau klinik).</p><button type="button" class="s-kpi-ex-btn" data-action="open-example" data-value="sus">Lihat Contoh ↗</button></div></div>
        </div>
        <div class="s-cite">Sumber: <a href="https://www.iso.org/standard/81611.html" target="_blank" rel="noopener noreferrer">ISO/IEC 25010:2023 (SQuaRE) ↗</a>; <a href="https://doi.org/10.1201/9781498710411-35" target="_blank" rel="noopener noreferrer">Brooke, J. (1996) — SUS, DOI: 10.1201/9781498710411-35 ↗</a>.</div>
      </div>
    `);

    registry.register(8, ({ esc, meta }) => `
      <div class="s-layout">
        <div class="s-head">
          ${renderKicker(meta, esc)}
          <h2>3 Pagar Emas Etika Riset di Era AI</h2>
          <p>AI boleh mempercepat eksplorasi &amp; review, tetapi integritas data dan sitasi sepenuhnya tanggung jawab peneliti.</p>
        </div>
        <div class="s-grid-3">
          <div class="s-panel s-shield"><div class="s-shield-num">01</div><h3>No Fake Metrics</h3><p class="s-body">Semua angka akurasi, latensi, maupun skor kuesioner wajib berasal dari eksekusi nyata lengkap dengan log mentah yang tersimpan.</p></div>
          <div class="s-panel s-shield"><div class="s-shield-num">02</div><h3>No Hallucinated Citations</h3><p class="s-body">Verifikasi langsung judul, penulis, tahun, &amp; DOI setiap referensi. Jangan menyalin daftar pustaka buatan AI tanpa membuka sumber aslinya.</p></div>
          <div class="s-panel s-shield"><div class="s-shield-num">03</div><h3>Reproducible Repository</h3><p class="s-body">Pisahkan rahasia ke <code>.env</code>, ganti data sensitif masyarakat dengan data anonim/sintetis, &amp; sediakan panduan menjalankan ulang.</p></div>
        </div>
      </div>
    `);
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { registerResearchSlides };
  }
  const ns = global && (global.LecturePortal || global.UNUHA);
  if (ns && ns.SlideRegistry) {
    registerResearchSlides(ns.SlideRegistry.defaultRegistry, ns.SlideRegistry.helpers);
  }
})(typeof window !== 'undefined' ? window : null);
