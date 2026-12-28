(function (global) {
  'use strict';

  function registerOpeningSlides(registry, helpers) {
    const { renderKicker } = helpers;

    registry.register(1, ({ esc, config }) => {
      const ev = config.EVENT;
      return `
        <div class="s-cover-split">
          <div class="s-cover-left">
            <div class="s-cover-kicker">Kuliah Tamu Informatika 2026</div>
            <h1 class="s-hero-title">Smart Research,<br><span>Clean Software</span></h1>
            <p class="s-hero-sub">${esc(ev.subtitle)}</p>
          </div>
          <div class="s-cover-right">
            <div class="s-cover-speaker-card">
              <div class="s-speaker-photo-wrap">
                <img src="${esc(ev.speakerPhoto || './assets/brand/narasumber-rdg.jpg')}" alt="Foto Narasumber ${esc(ev.speakerName)}" class="s-speaker-photo">
              </div>
              <div class="s-speaker-info">
                <small class="s-cover-tag is-gold">Narasumber</small>
                <strong>${esc(ev.speakerName)}</strong>
                <div class="s-campus-inline">
                  <img src="${esc(ev.brandLeftLogo || './assets/brand/logo-uti.png')}" alt="Logo ${esc(ev.brandLeftName || 'Universitas Teknokrat Indonesia')}" class="s-mini-logo">
                  <span>${esc(ev.speakerAffiliation)} • ${esc(ev.speakerLocation || 'Bandar Lampung, Lampung')}</span>
                </div>
                <a class="s-cover-email" href="mailto:${esc(ev.speakerEmail)}">
                  <svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                  <span>${esc(ev.speakerEmail)}</span>
                </a>
              </div>
            </div>
            <div class="s-cover-info-block">
              <small>Penyelenggara</small>
              <div class="s-campus-inline">
                <img src="${esc(ev.brandRightLogo || './assets/brand/logo-unuha.png')}" alt="Logo ${esc(ev.brandRightName || 'Universitas Nurul Huda')}" class="s-mini-logo">
                <div>
                  <strong>${esc(ev.hostShort || 'Universitas Nurul Huda')}</strong>
                  <span>${esc(ev.organizer)} • ${esc(ev.hostLocation)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    });

    registry.register(2, ({ esc, meta, config, core, state }) => {
      const kicker = renderKicker(meta, esc);
      const topics = config.POLL_TOPICS;
      const activeTopic = topics.find((t) => t.id === state.pollSlideTopicId) || topics[0];
      const pState = (state.pollData && state.pollData[activeTopic.id]) || { respondents: 0, counts: {}, other_texts: {} };
      const ranked = core.rankPollOptions(activeTopic.options, pState.counts, pState.respondents);
      const otherRanked = core.rankOtherTexts(pState.other_texts, 5);
      const tabsHtml = topics.map((t) => `
        <button type="button" class="chip-btn ${t.id === activeTopic.id ? 'is-active' : ''}" data-action="s2-poll" data-value="${esc(t.id)}">Poll ${t.number}</button>
      `).join('');
      const barsHtml = ranked.map((row) => `
        <div class="s-bar-row">
          <div class="s-bar-head">
            <span class="s-bar-rank">#${row.rank}</span>
            <span class="s-bar-label">${esc(row.label)}</span>
            <span class="s-bar-val">${row.count} (${row.percent}%)</span>
          </div>
          <div class="s-bar-track"><div class="s-bar-fill ${row.rank === 1 ? 'is-top' : ''}" style="width:${row.percent}%"></div></div>
        </div>
      `).join('');
      const otherChips = otherRanked.length
        ? `<div class="other-chips-row"><strong class="muted">Isian Lainnya:</strong> ${otherRanked.map((o) => `<span class="pill pill-amber">${esc(o.label)} (${o.count})</span>`).join('')}</div>`
        : '';
      return `
        <div class="s-layout">
          <div class="s-head">
            ${kicker}
            <h2>Rekap 5 Polling Pra-Acara</h2>
            <p>Data hasil pengisian polling mahasiswa sebelum acara</p>
          </div>
          <div class="s-grid-asym">
            <div class="s-panel s-panel-accent">
              <h3 class="s-card-title">Sesi Tanya Jawab</h3>
              <ul class="s-list">
                <li>Pertanyaan dapat dikirim kapan saja lewat tab <strong>Tanya &amp; Q&amp;A</strong> portal.</li>
              </ul>
              <div class="s-mini-stat">
                <span>Total Responden (Poll ${activeTopic.number})</span>
                <strong>${Number(pState.respondents || 0)} Mahasiswa</strong>
              </div>
              <button type="button" class="btn-inline" data-action="open-poll-portal">Buka Halaman Polling</button>
            </div>
            <div class="s-panel s-panel-gold">
              <div class="s-tab-row">${tabsHtml}</div>
              <div class="s-poll-caption">
                <strong>${esc(activeTopic.title)}</strong>
                <span class="pill pill-muted">${esc(activeTopic.linkedSlide)}</span>
              </div>
              <div class="s-bar-list">${barsHtml}${otherChips}</div>
            </div>
          </div>
        </div>
      `;
    });

    registry.register(3, ({ esc, meta, state }) => {
      const kicker = renderKicker(meta, esc);
      const isRevealed = state.s3Step === 1;
      const bigArrowSvg = `
        <div class="s-big-arrow" aria-hidden="true">
          <svg viewBox="0 0 44 44" width="38" height="38">
            <path d="M6 22 H34 M24 10 L36 22 L24 34" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
      `;
      return `
        <div class="s-layout">
          <div class="s-head">
            ${kicker}
            <h2>Kenapa Proyek Kuliah Berhenti di Pengumpulan &amp; Nilai?</h2>
            <p>Membandingkan kebiasaan lama mahasiswa dengan alur <em>Smart Research → Clean Software → Clean Code</em>.</p>
          </div>
          ${!isRevealed ? `
            <div class="s-s3-stage-old">
              <div class="s-old-hero">
                <span class="pill pill-amber">POLA LAMA MAHASISWA</span>
                <h3>Proyek Selesai Begitu Dikumpulkan &amp; Dapat Nilai</h3>
                <div class="s-old-points">
                  <div class="s-old-point">
                    <strong>Rapuh untuk Produk Nyata</strong>
                    <ol class="s-old-ol">
                      <li>Dibuat sekadar lolos demo sesaat tanpa validasi aturan bisnis lapangan.</li>
                      <li>Ubah satu fitur atau aturan → bagian lain mudah ikut <em>error</em>.</li>
                      <li>Kode bisnis, tampilan, &amp; konfigurasi bercampur sehingga sulit dirawat tim lain.</li>
                    </ol>
                  </div>
                  <div class="s-old-point">
                    <strong>Acak untuk Riset Terukur</strong>
                    <ol class="s-old-ol">
                      <li>Logika, query database, &amp; tampilan menyatu di satu file/fungsi.</li>
                      <li>Tidak ada variabel pembanding atau metrik uji yang bisa dibuktikan.</li>
                      <li>Sulit diuji ulang orang lain (<em>reproduksibilitas</em>) untuk skripsi atau jurnal.</li>
                    </ol>
                  </div>
                </div>
              </div>
              <div class="s-reveal-bar">
                <button type="button" class="btn btn-primary" data-action="s3-reveal" data-value="1">
                  Tampilkan Pola Baru (Smart Research → Clean Software → Clean Code) →
                </button>
              </div>
            </div>
          ` : `
            <div class="s-old-banner-big">
              <div>
                <span class="s-old-badge">POLA LAMA</span>
                <strong>Selesai di Pengumpulan &amp; Nilai</strong> — Rapuh untuk <em>Produk Nyata</em> • Acak untuk <em>Riset Terukur</em>
              </div>
              <button type="button" class="s-step-reset-btn" data-action="s3-reveal" data-value="0">← Fokus Pola Lama</button>
            </div>
            <div class="s-flow-3 is-animated">
              <div class="s-pillar is-amber">
                <div class="s-pillar-head"><span class="s-pillar-num">01</span><h3>Smart Research</h3></div>
                <p class="s-pillar-def">Pendekatan merancang proyek dari masalah nyata lapangan dan membuktikan solusinya dengan data terukur (<em>empiris</em>).</p>
                <div class="s-pillar-block">
                  <h4 class="s-pillar-subhead">Tujuan</h4>
                  <ol class="s-pillar-ol">
                    <li>Menggali kebutuhan riil mitra lewat observasi &amp; wawancara.</li>
                    <li>Merancang arsitektur, data, &amp; antarmuka (mis. UML, ERD, C4, wireframe, kontrak API) sebelum ngoding.</li>
                    <li>Menentukan variabel uji &amp; metrik evaluasi yang adil.</li>
                  </ol>
                </div>
                <div class="s-pillar-out">
                  <h4 class="s-pillar-subhead is-goal">Goal</h4>
                  <ol class="s-pillar-ol is-goal">
                    <li>Produk tepat guna bagi pengguna nyata.</li>
                    <li>Bahan skripsi &amp; artikel jurnal SINTA/prosiding.</li>
                  </ol>
                </div>
              </div>
              ${bigArrowSvg}
              <div class="s-pillar is-sky">
                <div class="s-pillar-head"><span class="s-pillar-num">02</span><h3>Clean Software</h3></div>
                <p class="s-pillar-def">Arsitektur perangkat lunak yang memisahkan peran antar-modul secara tegas agar sistem aman, stabil, dan mudah dikembangkan.</p>
                <div class="s-pillar-block">
                  <h4 class="s-pillar-subhead">Tujuan</h4>
                  <ol class="s-pillar-ol">
                    <li>Memisahkan logika inti bisnis dari database, tampilan, &amp; layanan luar.</li>
                    <li>Melindungi data sensitif &amp; rahasia konfigurasi (<code>.env</code>).</li>
                    <li>Memudahkan pengujian otomatis &amp; pertukaran vendor/algoritma.</li>
                  </ol>
                </div>
                <div class="s-pillar-out">
                  <h4 class="s-pillar-subhead is-goal">Goal</h4>
                  <ol class="s-pillar-ol is-goal">
                    <li>Aplikasi layak dipakai masyarakat dalam jangka panjang.</li>
                    <li>Mudah dirawat &amp; dilanjutkan oleh tim lain.</li>
                  </ol>
                </div>
              </div>
              ${bigArrowSvg}
              <div class="s-pillar is-emerald">
                <div class="s-pillar-head"><span class="s-pillar-num">03</span><h3>Clean Code</h3></div>
                <p class="s-pillar-def">Disiplin menulis baris kode yang jelas, ringkas, terlindungi aturan bisnisnya, dan langsung dipahami tanpa menebak.</p>
                <div class="s-pillar-block">
                  <h4 class="s-pillar-subhead">Tujuan</h4>
                  <ol class="s-pillar-ol">
                    <li>Memberi penamaan bermakna &amp; menjaga fungsi tetap fokus pada 1 tugas.</li>
                    <li>Membungkus aturan bisnis di dalam objek (<em>enkapsulasi</em>) agar data sah.</li>
                    <li>Mencegah <em>copy-paste</em> liar, fungsi raksasa, &amp; konfigurasi tertulis mati.</li>
                  </ol>
                </div>
                <div class="s-pillar-out">
                  <h4 class="s-pillar-subhead is-goal">Goal</h4>
                  <ol class="s-pillar-ol is-goal">
                    <li>Kode mudah dibaca, diaudit, &amp; di-debug cepat.</li>
                    <li>Aman ditambah fitur baru tanpa merusak fitur lama.</li>
                  </ol>
                </div>
              </div>
            </div>
          `}
        </div>
      `;
    });
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { registerOpeningSlides };
  }
  const ns = global && (global.LecturePortal || global.UNUHA);
  if (ns && ns.SlideRegistry) {
    registerOpeningSlides(ns.SlideRegistry.defaultRegistry, ns.SlideRegistry.helpers);
  }
})(typeof window !== 'undefined' ? window : null);
