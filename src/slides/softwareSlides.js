(function (global) {
  'use strict';

  function registerSoftwareSlides(registry, helpers) {
    const { renderKicker, renderCodeLines } = helpers;

    registry.register(9, ({ esc, meta, data, state }) => {
      const isSo = state.s9Tab === 'so2025';
      const chartHtml = isSo
        ? data.LANGUAGE_STATS_2025.map((row) => `
            <div class="s-bar-row">
              <div class="s-bar-head">
                <span class="s-bar-label"><strong>${esc(row.label)}</strong> <small class="muted">(${esc(row.group)})</small></span>
                <span class="s-bar-val">${row.pct.toFixed(1)}%</span>
              </div>
              <div class="s-bar-track"><div class="s-bar-fill ${row.highlight ? 'is-top' : ''}" style="width:${row.pct}%"></div></div>
            </div>
          `).join('')
        : `
            <div class="s-octo-cards">
              <div class="s-octo-box"><strong>#1 TypeScript</strong><span>Peringkat 1 kontributor aktif GitHub sejak Agustus 2025 &amp; bertahan di 2026 — tipe statis membantu tim &amp; AI.</span></div>
              <div class="s-octo-box is-emerald"><strong>#2 Python</strong><span>Tulang punggung ekosistem AI, ML, otomasi data, &amp; backend eksperimen riset.</span></div>
              <div class="s-octo-box is-amber"><strong>Go &amp; Rust</strong><span>Tidak memakai keyword <code>class</code> klasik, namun tetap memakai <code>struct + interface / trait</code> (bukti kekuatan kontrak!).</span></div>
            </div>
          `;
      return `
        <div class="s-layout">
          <div class="s-head">
            ${renderKicker(meta, esc)}
            <h2>Bukti Aplikasi Populer &amp; Tren Industri 2025–2026</h2>
            <p>Pola arsitektur modular hidup di perangkat lunak berskala besar maupun ekosistem bahasa modern.</p>
          </div>
          <div class="s-grid-2">
            <div class="s-panel s-panel-accent">
              <h3 class="s-card-title">Arsitektur <em>Clean Software</em> di Aplikasi Sehari-hari</h3>
              <div class="s-app-list">
                <div class="s-app-item"><strong>WhatsApp / Telegram (Chat)</strong><span>Memisahkan antrean pesan, enkripsi, &amp; notifikasi agar pengiriman tetap stabil saat sinyal lemah (<em>Event / Observer</em>).</span></div>
                <div class="s-app-item"><strong>Gojek / Shopee (E-Commerce &amp; Super-App)</strong><span>Memisahkan katalog, ongkir, &amp; banyak metode bayar (QRIS, VA, e-wallet) lewat kontrak <em>Adapter</em> — tambah mitra tanpa bongkar sistem lama.</span></div>
                <div class="s-app-item"><strong>Spotify / YouTube (Streaming)</strong><span>Memisahkan pemutar media dari mesin rekomendasi AI (<em>Strategy</em>) sehingga algoritma bisa diuji tanpa mengganggu pemutaran.</span></div>
                <div class="s-app-item"><strong>Mobile Legends / Genshin Impact (Game)</strong><span>Menyusun karakter, <em>skill</em>, &amp; item sebagai komponen lepas (<em>Composition</em>) sehingga pembaruan hero baru tetap aman.</span></div>
              </div>
            </div>
            <div class="s-panel s-panel-gold">
              <div class="s-lang-context">
                <h3 class="s-card-title" style="margin-bottom:2px;">Tren Bahasa Pemrograman di Industri (2025–2026)</h3>
                <p>Persentase pemakaian developer global (Stack Overflow 2025) &amp; tren GitHub Octoverse — bukti prinsip arsitektur bersih berlaku lintas bahasa.</p>
              </div>
              <div class="s-tab-row">
                <button type="button" class="chip-btn ${isSo ? 'is-active' : ''}" data-action="s9-tab" data-value="so2025">Stack Overflow 2025</button>
                <button type="button" class="chip-btn ${!isSo ? 'is-active' : ''}" data-action="s9-tab" data-value="octoverse">Octoverse &amp; Era AI</button>
              </div>
              <div class="s-bar-list">${chartHtml}</div>
            </div>
          </div>
          <div class="s-cite">Sumber: <a href="https://survey.stackoverflow.co/2025" target="_blank" rel="noopener noreferrer">Stack Overflow Developer Survey 2025 ↗</a>; <a href="https://octoverse.github.com" target="_blank" rel="noopener noreferrer">GitHub Octoverse 2025–2026 ↗</a>.</div>
        </div>
      `;
    });

    registry.register(10, ({ esc, meta }) => `
      <div class="s-layout">
        <div class="s-head">
          ${renderKicker(meta, esc)}
          <h2>3 Pilar Arsitektur <em>Clean Software</em> &amp; Multi-Paradigma</h2>
          <p>Tidak harus 100% OOP murni — kuncinya memisahkan peran agar aplikasi mudah diubah, diuji, dan dikembangkan.</p>
        </div>
        <div class="s-grid-3">
          <div class="s-panel s-panel-accent">
            <span class="pill pill-crimson">Pilar 1 • Pemisahan Peran</span>
            <h3 class="s-card-title">Pisahkan Peran per Lapisan</h3>
            <p class="s-body">Jangan campur <strong>tampilan (UI)</strong>, <strong>aturan bisnis</strong> (rumus gaji, diskon, penilaian), dan <strong>database/API luar</strong> dalam 1 file. Mengubah tampilan atau pindah database tidak akan merusak rumus utama.</p>
          </div>
          <div class="s-panel s-panel-gold">
            <span class="pill pill-amber">Pilar 2 • Multi-Paradigma</span>
            <h3 class="s-card-title">Rangkai Komponen, Bukan Warisan Kaku</h3>
            <p class="s-body">Gunakan <strong>fungsi murni</strong> (<em>Functional Core</em>) untuk hitungan agar mudah diuji otomatis, dan bungkus layanan luar (pembayaran, WA, AI) di balik <em>interface</em> agar bisa ditukar tanpa bongkar ulang.</p>
          </div>
          <div class="s-panel s-panel-good">
            <span class="pill pill-emerald">Pilar 3 • Proporsional</span>
            <h3 class="s-card-title">Sederhana Tapi Terstruktur</h3>
            <p class="s-body">Hindari arsitektur rumit berlebihan (<em>over-engineering</em>) untuk proyek kampus/UMKM. Cukup <strong>1 aplikasi bermodul rapi</strong> (<em>Modular Monolith</em>) dengan pola praktis (<em>Strategy, Adapter, Observer</em>) seperlunya.</p>
          </div>
        </div>
        <div class="s-diagram-strip" aria-label="3 Lapisan Clean Software">
          <span class="s-strip-label">3 Lapisan Bersih:</span>
          <div class="s-node is-role">1. Tampilan (UI / Input)</div><span class="s-arrow-sm">→</span>
          <div class="s-node is-role">2. Aturan Bisnis Inti (Mudah Diuji)</div><span class="s-arrow-sm">→</span>
          <div class="s-node is-role">3. Database &amp; API Luar (Mudah Ditukar)</div>
        </div>
        <div class="s-cite">Sumber: Gamma et al. (1994); <a href="https://doi.org/10.1007/bfb0054099" target="_blank" rel="noopener noreferrer">Mikhajlov &amp; Sekerinski (1998), DOI: 10.1007/bfb0054099 ↗</a>; <a href="https://www.destroyallsoftware.com/talks/boundaries" target="_blank" rel="noopener noreferrer">Bernhardt (2012) ↗</a>; <a href="https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html" target="_blank" rel="noopener noreferrer">Martin (2017) ↗</a>.</div>
      </div>
    `);

    registry.register(11, ({ esc, meta }) => `
      <div class="s-layout">
        <div class="s-head">
          ${renderKicker(meta, esc)}
          <h2>Syarat Produk Benar-Benar Dipakai Masyarakat</h2>
          <p>Kode rapi saja belum cukup — produk lapangan (UMKM, sekolah, klinik, desa) wajib aman &amp; manusiawi. Klik teks bergaris bawah untuk melihat contoh.</p>
        </div>
        <div class="s-grid-2">
          <div class="s-check-card"><h4>1. Keamanan &amp; Privasi Dasar</h4><p>Kredensial wajib di <button type="button" class="s-inline-ex-link" data-action="open-example" data-value="env_security"><code>.env</code> ↗</button> (tidak di kode), validasi input &amp; anti-XSS, serta lindungi data pribadi pengguna (mis. email, NIK, rekam medis) agar tidak bocor ke publik.</p></div>
          <div class="s-check-card"><h4>2. Validasi Aturan Bisnis Ketat</h4><p>Cegah data mustahil (stok minus, nominal negatif, jadwal bentrok) di <button type="button" class="s-inline-ex-link" data-action="open-example" data-value="domain_validation">lapisan domain/server ↗</button>, bukan hanya mengandalkan atribut form HTML.</p></div>
          <div class="s-check-card"><h4>3. Pesan Error Ramah Pengguna</h4><p>Jangan tampilkan <button type="button" class="s-inline-ex-link" data-action="open-example" data-value="error_friendly">jejak error teknis mentah (<em>stack trace</em>) SQL ↗</button> ke kasir atau petugas. Beri pesan jelas + langkah solusi yang bisa langsung dilakukan pengguna.</p></div>
          <div class="s-check-card"><h4>4. Siap Dirawat Tim Lain</h4><p>Pisahkan <em>Domain</em>, <em>Tabel DB</em>, &amp; <em>DTO</em>, sertakan <button type="button" class="s-inline-ex-link" data-action="open-example" data-value="readme_template"><code>README.md</code> ↗</button> instalasi, serta siapkan cadangan/logging agar mudah dilacak saat ada gangguan.</p></div>
        </div>
      </div>
    `);

    registry.register(12, ({ esc, meta, data, config, state }) => {
      const casesObj = data.AI_COMPARE_CASES || {};
      const caseEntries = Object.values(casesObj);
      const curCase = Object.prototype.hasOwnProperty.call(casesObj, state.s12Case)
        ? casesObj[state.s12Case]
        : caseEntries[0];
      const caseTabs = caseEntries.map((c) => `
        <button type="button" class="chip-btn ${c.id === curCase.id ? 'is-active' : ''}" data-action="s12-case" data-value="${esc(c.id)}">${esc(c.tabLabel)}</button>
      `).join('');
      const imgs = config.AI_COMPARE_IMAGES;
      const renderSide = (side) => {
        const info = curCase[side];
        const isBad = side === 'before';
        const verdictText = isBad ? '✗ BUKAN CLEAN SOFTWARE' : '✓ CLEAN SOFTWARE';
        const hasImg = curCase.id === 'payment' && state.aiImageStatus && state.aiImageStatus[side];
        if (hasImg) {
          return `
            <article class="s-ai-card ${isBad ? 'is-bad' : 'is-good'}">
              <div class="s-ai-head">
                <span class="code-verdict-badge ${isBad ? 'is-bad' : 'is-good'}">${verdictText}</span>
                <strong>${esc(info.title)}</strong>
                <button type="button" class="pill ${isBad ? 'pill-rose' : 'pill-emerald'}" data-action="s12-zoom" data-value="${side}" style="cursor:pointer;">Perbesar + Zoom</button>
              </div>
              <img src="${esc(imgs[side])}" alt="${esc(info.title)}" class="s-ai-img" />
            </article>
          `;
        }
        const bullets = (isBad ? info.issues : info.wins).map((x) => `<li>${esc(x)}</li>`).join('');
        return `
          <article class="s-ai-card ${isBad ? 'is-bad' : 'is-good'}">
            <div class="s-ai-head">
              <div class="s-ai-title-wrap">
                <span class="code-verdict-badge ${isBad ? 'is-bad' : 'is-good'}">${verdictText}</span>
                <strong>${esc(info.title)}</strong>
              </div>
              <button type="button" class="pill ${isBad ? 'pill-rose' : 'pill-emerald'}" data-action="s12-zoom" data-value="${side}" style="cursor:pointer;">Perbesar + Zoom</button>
            </div>
            <div class="s-ai-prompt">${esc(info.prompt)}</div>
            <div class="code-box s-ai-code is-compact">${renderCodeLines(info.snippet, esc)}</div>
            <div class="s-code-explain ${isBad ? 'is-bad' : 'is-good'}">
              <strong class="explain-head">${isBad ? 'Penjelasan Masalah:' : 'Kenapa Lebih Bersih:'}</strong>
              <ul>${bullets}</ul>
            </div>
          </article>
        `;
      };
      return `
        <div class="s-layout">
          <div class="s-head s-head-flex">
            <div>
              ${renderKicker(meta, esc)}
              <h2>Clean Software di Era AI: Taktik vs Strategi</h2>
              <p><strong>GitClear (2025, 211M+ baris):</strong> <em>copy-paste</em> naik 8,3% → 12,3%. <strong>DORA (2025):</strong> AI adalah penguat kondisi yang ada (<em>amplifier</em>), bukan penambal sistem rapuh.</p>
            </div>
            <div class="s-tab-row s-inline-tabs">${caseTabs}</div>
          </div>
          <div class="s-ai-compare-wrap">
            ${renderSide('before')}
            <div class="s-vs-badge" aria-hidden="true">VS</div>
            ${renderSide('after')}
          </div>
          <div class="s-cite">Sumber: <a href="https://www.gitclear.com/ai_code_quality_research" target="_blank" rel="noopener noreferrer">GitClear (2025) ↗</a>; <a href="https://www.dora.dev/research/2025" target="_blank" rel="noopener noreferrer">Google DORA (2025) ↗</a>. Klik &ldquo;Perbesar + Zoom&rdquo; untuk inspeksi detail.</div>
        </div>
      `;
    });
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { registerSoftwareSlides };
  }
  const ns = global && (global.LecturePortal || global.UNUHA);
  if (ns && ns.SlideRegistry) {
    registerSoftwareSlides(ns.SlideRegistry.defaultRegistry, ns.SlideRegistry.helpers);
  }
})(typeof window !== 'undefined' ? window : null);
