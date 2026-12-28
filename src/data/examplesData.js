(function (global) {
  'use strict';

  /**
   * Kumpulan contoh konkret yang dibuka saat diklik narasumber pada slide terkait
   * (Observasi, Wawancara, Pertanyaan Riset, UML, ERD, C4, Modul Terukur, & SUS).
   */
  const EXAMPLES = Object.freeze({
    observasi: {
      title: 'Contoh Lembar Observasi Lapangan (UMKM Warung / Kasir)',
      badge: 'Slide 04 • Lapis 1 Product Discovery',
      summary: 'Observasi langsung 30–60 menit di lokasi mitra jauh lebih tajam daripada menebak fitur dari internet.',
      html: `
        <div class="ex-meta-row">
          <span><strong>Lokasi:</strong> Toko Sembako / UMKM Sekitar Kampus</span>
          <span><strong>Fokus:</strong> Alur Transaksi &amp; Pencatatan Stok</span>
        </div>
        <div class="ex-table-wrap"><table class="ex-table">
          <thead>
            <tr><th>Aktivitas Diamati</th><th>Temuan Nyata di Lapangan</th><th>Dampak ke Desain Sistem</th></tr>
          </thead>
          <tbody>
            <tr>
              <td>Pencatatan stok habis</td>
              <td>Kasir baru sadar barang habis saat pembeli bertanya; catatan buku sering selisih 5–10 item.</td>
              <td>Butuh peringatan <em>low-stock</em> otomatis &amp; fitur prediksi stok mingguan.</td>
            </tr>
            <tr>
              <td>Antrean jam ramai (17.00–19.00)</td>
              <td>Input nama barang manual terlalu lama; pelanggan sering membeli 3–5 item sekaligus.</td>
              <td>Pencarian cepat 1 klik/barcode &amp; kalkulasi kembalian langsung tanpa pindah halaman.</td>
            </tr>
            <tr>
              <td>Koneksi internet toko</td>
              <td>Sinyal Wi-Fi/seluler kadang putus 1–2 menit saat hujan.</td>
              <td>Simpan draf transaksi sementara lokal + pesan error jelas tanpa menghilangkan keranjang.</td>
            </tr>
          </tbody>
        </table></div>
      `
    },
    wawancara: {
      title: 'Contoh Panduan Wawancara Narasumber (Pemilik UMKM / Admin)',
      badge: 'Slide 04 • Menggali Kebutuhan Nyata',
      summary: 'Hindari pertanyaan "Bapak mau fitur apa?" — ganti dengan pertanyaan tentang masalah dan proses kerja harian.',
      html: `
        <ol class="ex-ol">
          <li><strong>Alur Harian:</strong> "Dari toko buka sampai tutup, pekerjaan pencatatan apa yang paling menyita waktu atau paling sering bikin salah hitung?"</li>
          <li><strong>Titik Rugi / Masalah:</strong> "Kejadian apa yang dalam sebulan terakhir paling sering membuat rugi (stok kadaluarsa, selisih kas, atau salah harga)?"</li>
          <li><strong>Alat Saat Ini:</strong> "Saat ini pencatatannya pakai buku tulis, Excel, atau aplikasi HP? Bagian mana yang terasa paling ribet?"</li>
          <li><strong>Aturan Khusus:</strong> "Apakah ada potongan harga khusus pelanggan tetap, pembelian grosir, atau barang yang tidak boleh dijual jika kemasan rusak?"</li>
          <li><strong>Ukuran Berhasil:</strong> "Kalau aplikasi ini dipakai bulan depan, perubahan apa yang membuat Bapak/Ibu merasa aplikasi ini benar-benar membantu?"</li>
        </ol>
      `
    },
    pertanyaan_riset: {
      title: 'Contoh Perumusan Pertanyaan Riset (Lemah vs Tajam & Terukur)',
      badge: 'Slide 04 • Lapis 2 Riset Empiris',
      summary: 'Rumusan riset yang baik memiliki variabel pembanding dan metrik evaluasi yang jelas.',
      html: `
        <div class="ex-compare">
          <div class="ex-box is-bad">
            <h4><svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color:var(--rose);"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/></svg> Kurang Tajam (Hanya Bangun Aplikasi)</h4>
            <p>"Bagaimana membangun sistem informasi kasir berbasis web menggunakan PHP/Laravel untuk Toko X?"</p>
            <small>Kelemahan: Jawaban hanya selesai saat aplikasi jadi; sulit menembus jurnal SINTA karena tidak ada pengujian ilmiah terukur.</small>
          </div>
          <div class="ex-box is-good">
            <h4><svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color:var(--emerald);"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg> Tajam &amp; Terukur (Smart Research)</h4>
            <p>"Bagaimana perbandingan akurasi (RMSE/F1-Score) dan waktu respons (ms) antara metode <em>Rule-Based</em> dan <em>Random Forest</em> yang diintegrasikan lewat <em>Adapter Pattern</em> untuk prediksi restock harian UMKM X, serta bagaimana tingkat kegunaannya berdasarkan skor SUS?"</p>
            <small>Kelebihan: Ada inovasi arsitektur (<em>Pluggable Core</em>), perbandingan objektif, dan validasi pengguna nyata.</small>
          </div>
        </div>
      `
    },
    uml: {
      title: 'Contoh Diagram UML Ringkas (Use Case, Sequence, & Class)',
      badge: 'Slide 05 • Perancangan Sebelum Ngoding',
      summary: 'Pilih tab di bawah untuk melihat 3 diagram UML inti yang paling relevan dipakai pada skripsi/jurnal & dokumentasi proyek nyata.',
      html: `
        <div class="ex-tab-row" role="tablist" aria-label="Pilih Diagram UML">
          <button type="button" class="chip-btn is-active" role="tab" aria-selected="true" data-ex-tab="usecase">1. Use Case Diagram</button>
          <button type="button" class="chip-btn" role="tab" aria-selected="false" data-ex-tab="sequence">2. Sequence Diagram</button>
          <button type="button" class="chip-btn" role="tab" aria-selected="false" data-ex-tab="class">3. Class Diagram</button>
        </div>

        <div class="ex-tab-panel is-active" data-ex-panel="usecase">
          <div class="ex-svg-wrap">
            <svg viewBox="0 0 820 300" class="ex-svg" role="img" aria-label="Use Case Diagram Sistem Kasir dan Prediksi Stok">
              <rect x="200" y="18" width="420" height="264" rx="14" fill="var(--surface)" stroke="#a6192e" stroke-width="2.5"/>
              <text x="410" y="42" text-anchor="middle" fill="#a6192e" font-size="14" font-weight="800">Sistem Kasir &amp; Prediksi Stok</text>

              <!-- Aktor Kasir -->
              <circle cx="80" cy="100" r="16" fill="none" stroke="currentColor" stroke-width="2.5"/>
              <line x1="80" y1="116" x2="80" y2="162" stroke="currentColor" stroke-width="2.5"/>
              <line x1="56" y1="132" x2="104" y2="132" stroke="currentColor" stroke-width="2.5"/>
              <line x1="80" y1="162" x2="60" y2="188" stroke="currentColor" stroke-width="2.5"/>
              <line x1="80" y1="162" x2="100" y2="188" stroke="currentColor" stroke-width="2.5"/>
              <text x="80" y="210" text-anchor="middle" fill="currentColor" font-size="13" font-weight="700">Kasir</text>

              <!-- Aktor Pemilik UMKM -->
              <circle cx="740" cy="100" r="16" fill="none" stroke="currentColor" stroke-width="2.5"/>
              <line x1="740" y1="116" x2="740" y2="162" stroke="currentColor" stroke-width="2.5"/>
              <line x1="716" y1="132" x2="764" y2="132" stroke="currentColor" stroke-width="2.5"/>
              <line x1="740" y1="162" x2="720" y2="188" stroke="currentColor" stroke-width="2.5"/>
              <line x1="740" y1="162" x2="760" y2="188" stroke="currentColor" stroke-width="2.5"/>
              <text x="740" y="210" text-anchor="middle" fill="currentColor" font-size="13" font-weight="700">Pemilik UMKM</text>

              <!-- Aktor Payment Gateway -->
              <rect x="665" y="232" width="142" height="40" rx="8" fill="var(--surface-2)" stroke="#047857" stroke-width="2"/>
              <text x="736" y="250" text-anchor="middle" fill="#047857" font-size="11" font-weight="700">&lt;&lt;system&gt;&gt;</text>
              <text x="736" y="264" text-anchor="middle" fill="currentColor" font-size="11.5" font-weight="700">Payment Gateway</text>

              <!-- Use Case Ovals -->
              <ellipse cx="365" cy="90" rx="115" ry="25" fill="var(--crimson-bg)" stroke="#a6192e" stroke-width="2"/>
              <text x="365" y="94" text-anchor="middle" fill="currentColor" font-size="12.5" font-weight="700">Catat Transaksi Penjualan</text>

              <ellipse cx="445" cy="162" rx="118" ry="25" fill="var(--gold-bg)" stroke="#b45309" stroke-width="2"/>
              <text x="445" y="166" text-anchor="middle" fill="currentColor" font-size="12.5" font-weight="700">Proses Pembayaran QRIS/VA</text>

              <ellipse cx="410" cy="230" rx="125" ry="24" fill="var(--emerald-bg)" stroke="#047857" stroke-width="2"/>
              <text x="410" y="234" text-anchor="middle" fill="currentColor" font-size="12.5" font-weight="700">Lihat Prediksi &amp; Ekspor Log</text>

              <!-- Connectors -->
              <line x1="106" y1="128" x2="250" y2="90" stroke="currentColor" stroke-width="1.8"/>
              <line x1="106" y1="138" x2="327" y2="162" stroke="currentColor" stroke-width="1.8"/>
              <line x1="563" y1="162" x2="665" y2="250" stroke="#047857" stroke-width="1.8" stroke-dasharray="5 3"/>
              <line x1="714" y1="138" x2="535" y2="230" stroke="currentColor" stroke-width="1.8"/>
              <line x1="714" y1="126" x2="480" y2="90" stroke="currentColor" stroke-width="1.8"/>
              <line x1="386" y1="115" x2="404" y2="137" stroke="#b45309" stroke-width="1.6" stroke-dasharray="4 2"/>
              <rect x="400" y="117" width="76" height="17" rx="4" fill="var(--surface)"/>
              <text x="438" y="129" text-anchor="middle" fill="#b45309" font-size="10.5" font-weight="800">&lt;&lt;include&gt;&gt;</text>
            </svg>
          </div>
          <p class="ex-caption"><strong>Use Case Diagram:</strong> Menunjukkan <em>siapa</em> (aktor) berinteraksi dengan <em>fitur apa</em> di dalam batas sistem — dasar kesepakatan ruang lingkup Bab III &amp; dokumen proyek.</p>
        </div>

        <div class="ex-tab-panel" data-ex-panel="sequence" hidden>
          <div class="ex-svg-wrap">
            <svg viewBox="0 0 820 295" class="ex-svg" role="img" aria-label="Diagram Sequence Checkout Modular">
              <defs>
                <marker id="arrRed" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="#a6192e"/>
                </marker>
                <marker id="arrGreen" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="#047857"/>
                </marker>
              </defs>
              <rect x="20" y="14" width="118" height="36" rx="8" fill="#7a0e1c"/>
              <text x="79" y="37" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">Kasir (UI)</text>
              <line x1="79" y1="50" x2="79" y2="275" stroke="#c8b2b5" stroke-dasharray="5 4" stroke-width="2"/>

              <rect x="190" y="14" width="150" height="36" rx="8" fill="#a6192e"/>
              <text x="265" y="37" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">CheckoutHandler</text>
              <line x1="265" y1="50" x2="265" y2="275" stroke="#c8b2b5" stroke-dasharray="5 4" stroke-width="2"/>

              <rect x="392" y="14" width="136" height="36" rx="8" fill="#b45309"/>
              <text x="460" y="37" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">PricingCore</text>
              <line x1="460" y1="50" x2="460" y2="275" stroke="#c8b2b5" stroke-dasharray="5 4" stroke-width="2"/>

              <rect x="576" y="14" width="218" height="36" rx="8" fill="#047857"/>
              <text x="685" y="37" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">IPaymentGateway (Adapter)</text>
              <line x1="685" y1="50" x2="685" y2="275" stroke="#c8b2b5" stroke-dasharray="5 4" stroke-width="2"/>

              <line x1="79" y1="90" x2="258" y2="90" stroke="#a6192e" stroke-width="2.2" marker-end="url(#arrRed)"/>
              <text x="168" y="82" text-anchor="middle" fill="currentColor" font-size="12" font-weight="600">1. submitOrder(items, promo)</text>

              <line x1="265" y1="132" x2="452" y2="132" stroke="#a6192e" stroke-width="2.2" marker-end="url(#arrRed)"/>
              <text x="358" y="124" text-anchor="middle" fill="currentColor" font-size="12" font-weight="600">2. hitungTotalMurni()</text>

              <line x1="460" y1="164" x2="273" y2="164" stroke="#047857" stroke-width="2" stroke-dasharray="5 3" marker-end="url(#arrGreen)"/>
              <text x="366" y="156" text-anchor="middle" fill="#047857" font-size="12" font-weight="600">totalBersih (Immutable)</text>

              <line x1="265" y1="205" x2="677" y2="205" stroke="#a6192e" stroke-width="2.2" marker-end="url(#arrRed)"/>
              <text x="470" y="197" text-anchor="middle" fill="currentColor" font-size="12" font-weight="600">3. charge(totalBersih) → Midtrans / Xendit / Mock</text>

              <line x1="685" y1="246" x2="87" y2="246" stroke="#047857" stroke-width="2" stroke-dasharray="5 3" marker-end="url(#arrGreen)"/>
              <text x="380" y="238" text-anchor="middle" fill="#047857" font-size="12" font-weight="600">4. status Lunas + Nomor Referensi + Event Struk</text>
            </svg>
          </div>
          <p class="ex-caption"><strong>Sequence Diagram:</strong> Menggambarkan urutan pesan antar-modul pada satu alur kritis (checkout) agar sinkron dengan kode dan layak masuk <strong>Bab III Skripsi / Methodology Jurnal</strong>.</p>
        </div>

        <div class="ex-tab-panel" data-ex-panel="class" hidden>
          <div class="ex-svg-wrap">
            <svg viewBox="0 0 820 300" class="ex-svg" role="img" aria-label="Class Diagram Checkout Modular dan Adapter">
              <defs>
                <marker id="implArrow" markerWidth="10" markerHeight="10" refX="9" refY="5" orient="auto">
                  <path d="M0,1 L9,5 L0,9 Z" fill="#fff" stroke="#047857" stroke-width="1.5"/>
                </marker>
                <marker id="useArrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8" fill="none" stroke="#a6192e" stroke-width="2"/>
                </marker>
              </defs>

              <!-- Class Produk -->
              <rect x="20" y="34" width="215" height="145" rx="9" fill="var(--surface)" stroke="#7a0e1c" stroke-width="2"/>
              <rect x="20" y="34" width="215" height="34" rx="8" fill="#7a0e1c"/>
              <text x="127" y="56" text-anchor="middle" fill="#fff" font-size="13.5" font-weight="700">Produk</text>
              <line x1="20" y1="112" x2="235" y2="112" stroke="var(--border-strong)" stroke-width="1.5"/>
              <text x="32" y="88" fill="currentColor" font-size="12" font-family="Consolas, monospace">- sku : string</text>
              <text x="32" y="104" fill="currentColor" font-size="12" font-family="Consolas, monospace">- #stok : number</text>
              <text x="32" y="135" fill="currentColor" font-size="12" font-family="Consolas, monospace">+ kurangiStok(qty)</text>
              <text x="32" y="154" fill="currentColor" font-size="12" font-family="Consolas, monospace">+ getStok() : number</text>

              <!-- Class CheckoutHandler -->
              <rect x="285" y="34" width="215" height="145" rx="9" fill="var(--surface)" stroke="#a6192e" stroke-width="2"/>
              <rect x="285" y="34" width="215" height="34" rx="8" fill="#a6192e"/>
              <text x="392" y="56" text-anchor="middle" fill="#fff" font-size="13.5" font-weight="700">CheckoutHandler</text>
              <line x1="285" y1="112" x2="500" y2="112" stroke="var(--border-strong)" stroke-width="1.5"/>
              <text x="297" y="88" fill="currentColor" font-size="11.5" font-family="Consolas, monospace">- gateway : IPaymentGateway</text>
              <text x="297" y="104" fill="currentColor" font-size="11.5" font-family="Consolas, monospace">- pricing : PricingCore</text>
              <text x="297" y="135" fill="currentColor" font-size="12" font-family="Consolas, monospace">+ proses(orderDTO)</text>
              <text x="297" y="154" fill="currentColor" font-size="12" font-family="Consolas, monospace">+ validasiStok()</text>

              <!-- Interface IPaymentGateway -->
              <rect x="556" y="34" width="242" height="110" rx="9" fill="var(--surface)" stroke="#047857" stroke-width="2" stroke-dasharray="6 3"/>
              <rect x="556" y="34" width="242" height="44" rx="8" fill="#047857"/>
              <text x="677" y="52" text-anchor="middle" fill="#d1fae5" font-size="10.5" font-weight="700">&lt;&lt;interface&gt;&gt;</text>
              <text x="677" y="69" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">IPaymentGateway</text>
              <text x="568" y="108" fill="currentColor" font-size="12" font-family="Consolas, monospace">+ charge(total, ref)</text>
              <text x="568" y="128" fill="currentColor" font-size="12" font-family="Consolas, monospace">+ checkStatus(ref)</text>

              <!-- MidtransAdapter -->
              <rect x="520" y="206" width="142" height="72" rx="9" fill="var(--surface-2)" stroke="#047857" stroke-width="2"/>
              <text x="591" y="230" text-anchor="middle" fill="#047857" font-size="12" font-weight="800">MidtransAdapter</text>
              <line x1="520" y1="240" x2="662" y2="240" stroke="var(--border-strong)" stroke-width="1"/>
              <text x="532" y="261" fill="currentColor" font-size="11.5" font-family="Consolas, monospace">+ charge(...)</text>

              <!-- MockGateway -->
              <rect x="680" y="206" width="122" height="72" rx="9" fill="var(--surface-2)" stroke="#b45309" stroke-width="2"/>
              <text x="741" y="230" text-anchor="middle" fill="#b45309" font-size="12" font-weight="800">MockGateway</text>
              <line x1="680" y1="240" x2="802" y2="240" stroke="var(--border-strong)" stroke-width="1"/>
              <text x="690" y="261" fill="currentColor" font-size="11.5" font-family="Consolas, monospace">+ charge(...)</text>

              <!-- Relations -->
              <line x1="285" y1="106" x2="241" y2="106" stroke="#a6192e" stroke-width="2" marker-end="url(#useArrow)"/>
              <text x="260" y="96" text-anchor="middle" fill="currentColor" font-size="10.5" font-weight="700">1..*</text>
              <line x1="500" y1="88" x2="550" y2="88" stroke="#a6192e" stroke-width="2" marker-end="url(#useArrow)"/>
              <path d="M591 206 V176 H650 V148" fill="none" stroke="#047857" stroke-width="2" stroke-dasharray="5 3" marker-end="url(#implArrow)"/>
              <path d="M741 206 V176 H705 V148" fill="none" stroke="#047857" stroke-width="2" stroke-dasharray="5 3" marker-end="url(#implArrow)"/>
              <text x="260" y="236" text-anchor="middle" fill="var(--text-soft)" font-size="12" font-weight="600">Fokus pada class inti &amp; interface saja</text>
              <text x="260" y="254" text-anchor="middle" fill="var(--muted)" font-size="11.5">(bukan semua file getter/setter boilerplate).</text>
            </svg>
          </div>
          <p class="ex-caption"><strong>Class Diagram:</strong> Memperlihatkan enkapsulasi (<code>#stok</code> privat), ketergantungan ke kontrak <code>IPaymentGateway</code>, serta implementasi nyata (<code>MidtransAdapter</code>) vs pengujian otomatis (<code>MockGateway</code>).</p>
        </div>
      `
    },
    erd: {
      title: 'Contoh ERD Ringkas & Relasi Entitas Inti (Kasir + Eksperimen)',
      badge: 'Slide 05 • Model Data Terstruktur',
      summary: 'Pisahkan tabel transaksi utama dari tabel log eksperimen agar data uji riset tidak mencemari tabel operasional.',
      html: `
        <div class="ex-svg-wrap">
          <svg viewBox="0 0 820 265" class="ex-svg" role="img" aria-label="Diagram ERD Kasir dan Log Prediksi">
            <!-- Table Products -->
            <rect x="20" y="24" width="210" height="190" rx="10" fill="var(--surface-2)" stroke="#a6192e" stroke-width="2"/>
            <rect x="20" y="24" width="210" height="36" rx="10" fill="#a6192e"/>
            <text x="125" y="47" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">products</text>
            <text x="34" y="84" fill="currentColor" font-size="12.5" font-family="Consolas, monospace">PK id : INT</text>
            <text x="34" y="108" fill="currentColor" font-size="12.5" font-family="Consolas, monospace">   sku : VARCHAR(20)</text>
            <text x="34" y="132" fill="currentColor" font-size="12.5" font-family="Consolas, monospace">   nama : VARCHAR(120)</text>
            <text x="34" y="156" fill="currentColor" font-size="12.5" font-family="Consolas, monospace">   harga : DECIMAL</text>
            <text x="34" y="180" fill="currentColor" font-size="12.5" font-family="Consolas, monospace">   stok : INT (&gt;= 0)</text>

            <!-- Table Order Items -->
            <rect x="305" y="24" width="210" height="190" rx="10" fill="var(--surface-2)" stroke="#b45309" stroke-width="2"/>
            <rect x="305" y="24" width="210" height="36" rx="10" fill="#b45309"/>
            <text x="410" y="47" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">order_items</text>
            <text x="319" y="84" fill="currentColor" font-size="12.5" font-family="Consolas, monospace">PK id : INT</text>
            <text x="319" y="108" fill="currentColor" font-size="12.5" font-family="Consolas, monospace">FK order_id : INT</text>
            <text x="319" y="132" fill="currentColor" font-size="12.5" font-family="Consolas, monospace">FK product_id : INT</text>
            <text x="319" y="156" fill="currentColor" font-size="12.5" font-family="Consolas, monospace">   qty : INT</text>
            <text x="319" y="180" fill="currentColor" font-size="12.5" font-family="Consolas, monospace">   subtotal : DECIMAL</text>

            <!-- Table Benchmark Logs -->
            <rect x="590" y="24" width="210" height="190" rx="10" fill="var(--surface-2)" stroke="#047857" stroke-width="2"/>
            <rect x="590" y="24" width="210" height="36" rx="10" fill="#047857"/>
            <text x="695" y="47" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">experiment_logs</text>
            <text x="604" y="84" fill="currentColor" font-size="12.5" font-family="Consolas, monospace">PK id : INT</text>
            <text x="604" y="108" fill="currentColor" font-size="12.5" font-family="Consolas, monospace">FK product_id : INT</text>
            <text x="604" y="132" fill="currentColor" font-size="12.5" font-family="Consolas, monospace">   engine : VARCHAR(30)</text>
            <text x="604" y="156" fill="currentColor" font-size="12.5" font-family="Consolas, monospace">   latency_ms : FLOAT</text>
            <text x="604" y="180" fill="currentColor" font-size="12.5" font-family="Consolas, monospace">   predicted_qty : INT</text>

            <!-- Relations -->
            <line x1="230" y1="126" x2="305" y2="126" stroke="#a6192e" stroke-width="2.4"/>
            <text x="267" y="116" text-anchor="middle" fill="currentColor" font-size="12" font-weight="700">1 : N</text>

            <path d="M125 214 V246 H695 V214" fill="none" stroke="#047857" stroke-width="2.2" stroke-dasharray="6 4"/>
            <text x="410" y="240" text-anchor="middle" fill="#047857" font-size="12" font-weight="700">1 : N — Data Riset Tercatat Terpisah (Siap Diekspor ke CSV / Bab IV)</text>
          </svg>
        </div>
      `
    },
    c4: {
      title: 'Contoh Diagram C4 Model (Context → Container → Component → Code)',
      badge: 'Slide 05 • Arsitektur Modern',
      summary: 'C4 Model memetakan sistem bertingkat seperti Google Maps — Anda bisa melakukan zoom dari gambaran besar bisnis sampai ke level kode.',
      html: `
        <div class="ex-c4-intro">
          <p><strong>Apa itu C4 Model?</strong> Kerangka dokumentasi arsitektur perangkat lunak ciptaan Simon Brown agar tim teknis, dosen, maupun klien awam punya peta sistem yang sama tanpa tenggelam dalam ratusan kotak rumit.</p>
          <p><strong>Kenapa bernama &ldquo;C4&rdquo; (bukan C3)?</strong> Karena memiliki <strong>4 huruf C</strong> sesuai 4 tingkat abstraksi: <strong>1. Context</strong>, <strong>2. Container</strong>, <strong>3. Component</strong>, dan <strong>4. Code</strong>. Di praktik industri, <strong>3 level pertama</strong> paling sering digambar manual karena stabil, sedangkan <strong>Level 4 (Code)</strong> bersifat opsional (dibuat otomatis dari IDE atau khusus modul inti kritis saja) supaya tidak cepat usang saat kode berubah.</p>
        </div>
        <div class="ex-c4-grid">
          <div class="ex-c4-tier is-1">
            <strong>C1 — Context (Siapa &amp; Sistem Apa)</strong>
            <span>Pemilik UMKM &amp; Kasir → [Sistem Kasir &amp; Prediksi Stok] ↔ Payment Gateway / WA API</span>
          </div>
          <div class="ex-c4-tier is-2">
            <strong>C2 — Container (Aplikasi &amp; Penyimpanan)</strong>
            <span>Web App (Browser) → Backend API (Node/Laravel/Python) → Database SQLite/PostgreSQL</span>
          </div>
          <div class="ex-c4-tier is-3">
            <strong>C3 — Component (Modul di Dalam Backend)</strong>
            <span>CheckoutHandler • PricingCore (Pure) • IPredictor Adapter • OrderRepository • EventBus</span>
          </div>
          <div class="ex-c4-tier is-4">
            <strong>C4 — Code (Opsional / Khusus Bagian Kritis)</strong>
            <span>Class / Interface diagram ringkas di modul inti saja (mis. <code>IPaymentGateway</code> &amp; <code>Produk</code>), bukan seluruh file <em>boilerplate</em>.</span>
          </div>
        </div>
      `
    },
    mermaid: {
      title: 'Contoh Diagram-as-Code (Mermaid) Siap Pakai di README.md GitHub',
      badge: 'Slide 05 & 15 • Dokumentasi Hidup',
      summary: 'GitHub otomatis menggambar blok teks ```mermaid ... ``` di dalam README.md menjadi diagram rapi — ikut terlacak di riwayat Git tanpa aplikasi gambar eksternal.',
      html: `
        <div class="ex-mermaid-grid">
          <div>
            <strong style="display:block;font-size:13px;margin-bottom:6px;">1. Tulis Teks Ini di <code>README.md</code></strong>
            <pre class="code-box" style="border-radius:9px;font-size:12px;">\`\`\`mermaid
flowchart LR
  UI["UI Portal"] --> HC["CheckoutHandler"]
  HC --> PC["PricingCore (Pure)"]
  HC --> PG["PaymentGateway"]
  PG -.-> M["MidtransAdapter"]
  PG -.-> K["MockAdapter (Tes)"]
\`\`\`</pre>
          </div>
          <div>
            <strong style="display:block;font-size:13px;margin-bottom:6px;">2. Hasil Tampil Otomatis di GitHub</strong>
            <div class="ex-svg-wrap" style="padding:14px;">
              <svg viewBox="0 0 460 190" class="ex-svg" style="min-width:0;" role="img" aria-label="Pratinjau render diagram Mermaid alur checkout">
                <defs>
                  <marker id="mArr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                    <path d="M0,0 L8,4 L0,8 Z" fill="#a6192e"/>
                  </marker>
                </defs>
                <rect x="8" y="34" width="84" height="40" rx="8" fill="#7a0e1c"/>
                <text x="50" y="58" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="700">UI Portal</text>
                <rect x="122" y="34" width="126" height="40" rx="8" fill="#a6192e"/>
                <text x="185" y="58" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="700">CheckoutHandler</text>
                <rect x="284" y="12" width="162" height="36" rx="8" fill="#b45309"/>
                <text x="365" y="34" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="700">PricingCore (Pure)</text>
                <rect x="284" y="62" width="162" height="36" rx="8" fill="#047857"/>
                <text x="365" y="84" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="700">PaymentGateway</text>
                <rect x="200" y="136" width="122" height="36" rx="8" fill="var(--surface)" stroke="#047857" stroke-width="2"/>
                <text x="261" y="158" text-anchor="middle" fill="#047857" font-size="11" font-weight="700">MidtransAdapter</text>
                <rect x="334" y="136" width="120" height="36" rx="8" fill="var(--surface)" stroke="#b45309" stroke-width="2"/>
                <text x="394" y="158" text-anchor="middle" fill="#b45309" font-size="11" font-weight="700">MockAdapter (Tes)</text>
                <line x1="92" y1="54" x2="117" y2="54" stroke="#a6192e" stroke-width="2" marker-end="url(#mArr)"/>
                <line x1="248" y1="45" x2="279" y2="31" stroke="#a6192e" stroke-width="2" marker-end="url(#mArr)"/>
                <line x1="248" y1="62" x2="279" y2="79" stroke="#a6192e" stroke-width="2" marker-end="url(#mArr)"/>
                <line x1="335" y1="98" x2="272" y2="132" stroke="#047857" stroke-width="1.8" stroke-dasharray="4 3"/>
                <line x1="382" y1="98" x2="394" y2="132" stroke="#b45309" stroke-width="1.8" stroke-dasharray="4 3"/>
              </svg>
            </div>
          </div>
        </div>
        <p class="ex-caption">Keunggulan: perubahan arsitektur cukup diedit lewat teks (1 commit Git) — repositori portal ini sendiri sudah menyertakan contoh Mermaid aktif di <code>README.md</code>.</p>
      `
    },
    modul_terukur: {
      title: 'Contoh Modul Terukur & Log Eksperimen Siap Bab IV Skripsi/Jurnal',
      badge: 'Slide 06 • Pluggable Research Core',
      summary: 'Karena seluruh algoritma memakai 1 kontrak interface yang sama, hasil pengujiannya langsung keluar sebagai tabel data ilmiah.',
      html: `
        <pre class="code-box" style="border-radius:9px;margin-bottom:10px;">interface IPredictor {
  predictRestock(history: DailySale[]): Promise&lt;PredictionResult&gt;;
}
// Uji 100 sampel produk yang sama pada 3 implementasi:
const engines: IPredictor[] = [
  new RuleBasedPredictor(),
  new RandomForestPredictor(),
  new LocalLLMHybridPredictor()
];</pre>
        <div class="ex-c4-intro" style="margin-bottom:10px;">
          <p><strong>Apa maksud 3 nama kelas contoh di atas?</strong> Ketiganya adalah <strong>ilustrasi 3 metode berbeda</strong> untuk meramalkan barang mana yang perlu disetok ulang (<em>restock</em>) di aplikasi kasir UMKM — semuanya wajib mematuhi kontrak <code>IPredictor</code> yang sama:</p>
          <ul style="padding-left:20px;display:flex;flex-direction:column;gap:3px;font-size:13px;">
            <li><strong><code>RuleBasedPredictor</code> (Aturan Manual / <em>Baseline</em>):</strong> Memakai rumus <code>if-else</code> sederhana (mis. jika rata-rata jual &gt; 1,4× stok). Cepat &amp; mudah dijelaskan sebagai pembanding dasar.</li>
            <li><strong><code>RandomForestPredictor</code> (<em>Machine Learning</em> Klasik):</strong> Algoritma pohon keputusan berganda yang belajar pola musiman &amp; tren dari data riwayat penjualan tanpa butuh GPU besar.</li>
            <li><strong><code>LocalLLMHybridPredictor</code> (AI Lokal / <em>Hybrid</em>):</strong> Gabungan aturan/data dengan model bahasa lokal (LLM) agar ikut membaca catatan teks bebas (mis. keluhan pelanggan atau rencana promo).</li>
          </ul>
        </div>
        <div class="ex-table-wrap"><table class="ex-table">
          <thead>
            <tr><th>Implementasi (<code>IPredictor</code>)</th><th>Akurasi</th><th>F1-Score</th><th>Rata-rata Latensi</th><th>Catatan Analisis</th></tr>
          </thead>
          <tbody>
            <tr><td><code>RuleBasedPredictor</code></td><td>71,4%</td><td>0,69</td><td>4 ms</td><td>Paling cepat, cocok jadi baseline pembanding.</td></tr>
            <tr><td><code>RandomForestPredictor</code></td><td>86,2%</td><td>0,84</td><td>38 ms</td><td>Keseimbangan terbaik akurasi vs kebutuhan server UMKM.</td></tr>
            <tr><td><code>LocalLLMHybridPredictor</code></td><td>89,7%</td><td>0,88</td><td>420 ms</td><td>Akurasi tertinggi, namun butuh RAM besar &amp; fallback timeout.</td></tr>
          </tbody>
        </table></div>
        <p class="ex-caption"><em>Catatan kejujuran:</em> Angka di tabel merupakan <strong>angka ilustrasi</strong> untuk memperlihatkan format perbandingan setara (<em>apple-to-apple</em>) di Bab IV skripsi/jurnal.</p>
      `
    },
    sus: {
      title: 'Contoh 10 Butir Kuesioner SUS (System Usability Scale — Brooke, 1996)',
      badge: 'Slide 07 • Validasi Pengguna Masyarakat',
      summary: 'Skala Likert 1 (Sangat Tidak Setuju) s.d. 5 (Sangat Setuju). Skor akhir 0–100 (≥ 68 = di atas rata-rata, ≥ 80 = sangat baik).',
      html: `
        <ol class="ex-ol ex-sus-list">
          <li>Saya rasa saya akan sering menggunakan sistem ini. <em>(Positif)</em></li>
          <li>Saya merasa sistem ini terlalu rumit padahal seharusnya bisa lebih sederhana. <em>(Negatif)</em></li>
          <li>Saya merasa sistem ini mudah digunakan. <em>(Positif)</em></li>
          <li>Saya membutuhkan bantuan orang teknis untuk dapat memakai sistem ini. <em>(Negatif)</em></li>
          <li>Berbagai fungsi dalam sistem ini terintegrasi dengan baik. <em>(Positif)</em></li>
          <li>Terlalu banyak ketidakkonsistenan di dalam sistem ini. <em>(Negatif)</em></li>
          <li>Saya membayangkan kebanyakan orang akan cepat belajar memakai sistem ini. <em>(Positif)</em></li>
          <li>Saya merasa sistem ini sangat membingungkan saat digunakan. <em>(Negatif)</em></li>
          <li>Saya merasa sangat percaya diri saat menggunakan sistem ini. <em>(Positif)</em></li>
          <li>Saya perlu belajar banyak hal dulu sebelum bisa mulai memakai sistem ini. <em>(Negatif)</em></li>
        </ol>
        <p class="ex-caption"><strong>Rumus Skor Standar (Brooke, 1996):</strong> Butir ganjil = <code>(skor - 1)</code>, butir genap = <code>(5 - skor)</code>, lalu jumlahkan semuanya dan kalikan <strong>2,5</strong>.</p>
        <p class="ex-caption"><strong>Catatan Portal Ini:</strong> Tab <em>Evaluasi SUS</em> menggunakan varian tervalidasi <strong>All-Positive SUS (Sauro &amp; Lewis, ACM CHI 2011)</strong> dengan seluruh 10 pernyataan positif (<code>sum(skor - 1) × 2,5</code>) agar peserta tidak salah klik pada kalimat negatif.</p>
      `
    },
    iso_maintainability: {
      title: 'Contoh Evaluasi Maintainability (ISO/IEC 25010:2023) — Data Nyata Portal Ini',
      badge: 'Slide 07 & 15 • Software Quality',
      summary: 'Perbandingan terukur sebelum (v1.14) dan sesudah (v2.5) refactoring modular pada repositori portal ini sendiri — tanpa angka rekayasa.',
      html: `
        <div class="ex-table-wrap"><table class="ex-table">
          <thead>
            <tr><th>Metrik Maintainability</th><th>Sebelum (<code>v1.14</code>)</th><th>Sesudah (<code>v2.5</code>)</th><th>Dampak Praktis</th></tr>
          </thead>
          <tbody>
            <tr><td><code>deckController.js</code></td><td>1.392 baris</td><td>524 baris</td><td>Dipecah ke <em>SlideRendererRegistry</em> + 4 modul slide + <code>ZoomView</code>.</td></tr>
            <tr><td><code>portalController.js</code></td><td>870 baris</td><td>522 baris</td><td>Dipecah ke <code>PollView</code>, <code>QaView</code>, <code>KeywordsView</code>, <code>ArchitectureView</code>, &amp; <code>ResearchToolsView</code>.</td></tr>
            <tr><td><code>doPost()</code> di <code>Code.gs</code></td><td>271 baris</td><td>23 baris</td><td>Dipecah ke handler per aksi (<em>Single Responsibility</em>).</td></tr>
            <tr><td>File CSS monolitik</td><td>1 file (1.764 baris)</td><td>4 modul (<code>tokens, portal, search, deck</code>)</td><td>Ubah tema warna tanpa menyentuh tata letak slide.</td></tr>
            <tr><td>Pagar otomatis (<em>Clean-Code Guard</em>)</td><td>Belum ada</td><td>19 file JS logika <code>&lt;= 550</code> baris</td><td>Dijaga otomatis lewat <code>node --test tests/core.test.js</code> (20 tes).</td></tr>
          </tbody>
        </table></div>
        <p class="ex-caption">Sub-karakteristik <strong>ISO/IEC 25010:2023</strong> yang terbantu langsung: <em>Modularity</em>, <em>Analysability</em>, <em>Modifiability</em>, dan <em>Testability</em>.</p>
      `
    },
    perf_rps_p95: {
      title: 'Contoh Uji Performa Backend (RPS, p50, & p95) — Sebelum vs Sesudah Optimasi',
      badge: 'Slide 07 • Performa Backend',
      summary: 'Membandingkan kapasitas (Requests Per Second) dan latensi ekor (p95) pada endpoint daftar pesanan — lebih jujur daripada rata-rata semata.',
      html: `
        <div class="ex-table-wrap"><table class="ex-table">
          <thead>
            <tr><th>Skenario Uji Beban (100 Pengguna Bersamaan)</th><th><code>RPS</code></th><th><code>p50</code></th><th><code>p95</code></th><th>Error Rate</th></tr>
          </thead>
          <tbody>
            <tr><td>Sebelum (tanpa indeks DB &amp; query berulang)</td><td>42 req/dtk</td><td>185 ms</td><td>1.420 ms</td><td>3,8%</td></tr>
            <tr><td>Sesudah (indeks kolom FK + cache ringkas)</td><td>215 req/dtk</td><td>34 ms</td><td>140 ms</td><td>0,1%</td></tr>
          </tbody>
        </table></div>
        <div class="ex-c4-intro" style="margin-top:12px;">
          <p><strong>Kaitan dengan portal ini:</strong> Kelas <code>MeasuredDataAdapter</code> (<em>Decorator Pattern</em>) di <code>src/repositories/dataAdapter.js</code> merekam durasi nyata <code>performance.now()</code> setiap request untuk menghitung <strong><code>p50</code></strong>, <strong><code>p95</code></strong>, dan <strong><code>errorRate%</code></strong> di panel moderator. <em>(Tabel angka di atas adalah ilustrasi skenario optimasi backend.)</em></p>
        </div>
      `
    },
    env_security: {
      title: 'Contoh Pemisahan Rahasia (.env & PropertiesService) vs Hardcoded Key',
      badge: 'Slide 11 • Keamanan & Privasi Dasar',
      summary: 'Kunci API, kata sandi database, dan PIN moderator tidak boleh tertulis langsung di dalam kode sumber yang diunggah ke GitHub.',
      html: `
        <div class="ex-compare">
          <div class="ex-box is-bad">
            <h4>✗ Salah — Tertulis Mati (Hardcoded)</h4>
            <pre class="code-box" style="border-radius:8px;font-size:12px;margin:8px 0;">const MIDTRANS_KEY = 'SB-Mid-server-RAHASIA';
const MOD_PIN = '123456';</pre>
            <small>Bahaya: begitu di-push ke GitHub publik, kunci langsung terbaca orang lain dan dapat disalahgunakan.</small>
          </div>
          <div class="ex-box is-good">
            <h4>✓ Benar — Disimpan di <code>.env</code> / Script Properties</h4>
            <pre class="code-box" style="border-radius:8px;font-size:12px;margin:8px 0;">// File .env (masuk .gitignore):
MIDTRANS_KEY=SB-Mid-server-RAHASIA
// Di kode (Node / Apps Script):
const key = process.env.MIDTRANS_KEY;
const pin = PropertiesService.getScriptProperties()
  .getProperty('MODERATOR_PIN');</pre>
            <small>Aman: sertakan <code>.env.example</code> berisi nama variabel kosong di repo agar tim tahu formatnya.</small>
          </div>
        </div>
      `
    },
    error_friendly: {
      title: 'Contoh Pesan Error Ramah Pengguna vs Stack Trace SQL Mentah',
      badge: 'Slide 11 • Pengalaman Pengguna & Keamanan',
      summary: 'Catat detail teknis untuk developer di log server, namun tampilkan pesan jelas + solusi praktis untuk kasir, petugas, atau pelanggan.',
      html: `
        <div class="ex-compare">
          <div class="ex-box is-bad">
            <h4>✗ Buruk — Bocor &amp; Membingungkan</h4>
            <pre class="code-box" style="border-radius:8px;font-size:11.5px;margin:8px 0;">SQLSTATE[23000]: Integrity constraint violation:
1062 Duplicate entry 'BRG-001' for key 'products.sku'
at /var/www/app/OrderController.php:142</pre>
            <small>Risiko: membingungkan kasir sekaligus membocorkan nama tabel, kolom, dan path server ke penyerang.</small>
          </div>
          <div class="ex-box is-good">
            <h4>✓ Baik — Ramah &amp; Solutif</h4>
            <div style="background:var(--emerald-bg);border:1px solid var(--emerald-border);border-radius:8px;padding:12px;margin:8px 0;font-size:13.5px;color:var(--text);">
              <strong>Kode barang sudah terdaftar.</strong><br>
              Silakan gunakan kode SKU lain atau perbarui stok pada barang yang sudah ada. <em>(Ref log: ERR-1042)</em>
            </div>
            <small>Developer tetap melacak error asli melalui <code>ERR-1042</code> di log server privat.</small>
          </div>
        </div>
      `
    },
    readme_template: {
      title: 'Contoh Struktur README.md Siap Pakai (Tim & Peneliti Lain)',
      badge: 'Slide 11 & 15 • Siap Dirawat & Diuji Ulang',
      summary: 'README.md yang baik membuat dosen, reviewer jurnal, maupun anggota tim baru bisa menjalankan proyek Anda dalam 5 menit tanpa bertanya bolak-balik.',
      html: `
        <pre class="code-box" style="border-radius:9px;font-size:12px;"># Nama Aplikasi / Proyek Riset

Ringkasan 1–2 kalimat masalah mitra &amp; solusi yang dibangun.

## 1. Prasyarat &amp; Instalasi
- Node.js 20+ / PHP 8.2+ / Python 3.11+
- Salin \`.env.example\` menjadi \`.env\` lalu isi kredensial lokal.

## 2. Cara Menjalankan &amp; Pengujian Otomatis
- Jalankan aplikasi: \`npm start\` (atau \`php artisan serve\`)
- Jalankan tes otomatis: \`node --test tests/core.test.js\`

## 3. Diagram Arsitektur (Mermaid)
\`\`\`mermaid
flowchart LR
  UI[Tampilan] --> Core[Logika Inti] --> DB[(Database)]
\`\`\`

## 4. Batasan Data &amp; Privasi
- Tidak menyimpan kredensial asli maupun data pribadi mentah di repositori.</pre>
      `
    },
    domain_validation: {
      title: 'Contoh Validasi Aturan Bisnis di Lapisan Domain / Server',
      badge: 'Slide 11 • Bukan Hanya Form HTML',
      summary: 'Atribut HTML seperti min="1" atau required mudah dilewati lewat Inspect Element atau Postman — aturan bisnis wajib dijaga di dalam domain & server.',
      html: `
        <div class="ex-compare">
          <div class="ex-box is-bad">
            <h4>✗ Salah — Hanya Mengandalkan HTML</h4>
            <pre class="code-box" style="border-radius:8px;font-size:11.8px;margin:8px 0;">&lt;!-- Di browser bisa diubah lewat DevTools --&gt;
&lt;input type="number" name="qty" min="1"&gt;

// Atau dikirim langsung via Postman / curl:
POST /checkout { "qty": -5, "harga": -10000 }</pre>
            <small>Bahaya: stok bisa menjadi negatif atau tagihan berubah menjadi minus/nol.</small>
          </div>
          <div class="ex-box is-good">
            <h4>✓ Benar — Dijaga di Domain &amp; Server</h4>
            <pre class="code-box" style="border-radius:8px;font-size:11.8px;margin:8px 0;">class Produk {
  #stok = 10;
  kurangiStok(qty) {
    if (!Number.isInteger(qty) || qty &lt;= 0)
      throw new Error('Qty harus bilangan positif.');
    if (qty &gt; this.#stok)
      throw new Error('Stok tidak mencukupi.');
    this.#stok -= qty;
  }
}</pre>
            <small>Bukti nyata di portal ini: <code>validateQuestionInput()</code> di <code>src/core/pure.js</code> &amp; validasi ulang <code>VALID_POLLS</code>/<code>handleAsk_()</code> di <code>backend/Code.gs</code>.</small>
          </div>
        </div>
      `
    },
    split_controller: {
      title: 'Contoh Memecah 1 Controller Gemuk Menjadi Modul Bersih',
      badge: 'Slide 15 • Refactoring Bertahap',
      summary: 'Ubah 1 controller ratusan–ribuan baris menjadi beberapa modul kecil dengan 1 tanggung jawab jelas — tanpa harus menulis ulang seluruh aplikasi.',
      html: `
        <div class="ex-compare" style="margin-bottom:12px;">
          <div class="ex-box is-bad">
            <h4>✗ Controller Gemuk (Sebelum Dipecah)</h4>
            <pre class="code-box" style="border-radius:8px;font-size:11.5px;margin:8px 0;">OrderController.php  (1 file menumpuk semua!)
 ├── validasi form &amp; promo
 ├── hitung diskon, pajak, &amp; subtotal
 ├── query SQL INSERT/UPDATE
 ├── panggilan HTTP Midtrans
 └── kirim struk WhatsApp langsung</pre>
            <small>Dampak: ubah 1 rumus diskon bisa merusak pembayaran; sulit diuji tanpa database &amp; internet.</small>
          </div>
          <div class="ex-box is-good">
            <h4>✓ Sudah Dipecah (Modular &amp; Mudah Diuji)</h4>
            <pre class="code-box" style="border-radius:8px;font-size:11.5px;margin:8px 0;">src/checkout/
 ├── CheckoutHandler    (alur / Shell tipis)
 ├── PricingCore        (rumus murni + Unit Test)
 ├── PaymentGateway     (interface + Midtrans/Mock)
 ├── OrderRepository    (khusus query database)
 └── OrderPaidEvent     (kirim WA terpisah)</pre>
            <small>Dampak: setiap bagian kecil fokus 1 peran, bisa diuji otomatis &amp; aman dimodifikasi.</small>
          </div>
        </div>
        <div class="ex-table-wrap"><table class="ex-table">
          <thead>
            <tr><th>Bukti Nyata di Portal Ini</th><th>Sebelum (Gemuk)</th><th>Sesudah (Dipecah)</th><th>Cara Memecahnya</th></tr>
          </thead>
          <tbody>
            <tr><td><code>deckController.js</code></td><td>1.392 baris</td><td>523 baris</td><td>Dipecah ke <code>SlideRendererRegistry</code> + 4 modul slide + <code>ZoomView</code>.</td></tr>
            <tr><td><code>doPost()</code> di <code>Code.gs</code></td><td>271 baris</td><td>23 baris</td><td>Dipecah ke 5 handler aksi (<code>handleVote_</code>, <code>handleAsk_</code>, dll.).</td></tr>
          </tbody>
        </table></div>
      `
    }
  });

  /**
   * Kamus Kata Kunci, Singkatan, Pola Arsitektur, & Layanan yang muncul di 17 slide.
   * Setiap chip "Kata Kunci:" di pojok bawah slide mengarah langsung ke kartu terkait di portal.
   */
  const KEYWORDS_DICT = Object.freeze({
    uml: {
      id: 'uml',
      term: 'UML',
      full: 'Unified Modeling Language',
      category: 'Smart Research',
      slides: [3, 5, 15],
      definition: 'Bahasa visual standar untuk memetakan aktor, alur proses, interaksi antar-modul, dan struktur objek sebelum menulis kode.',
      example: 'Use Case, Activity, & Sequence Diagram untuk alur checkout di Bab III skripsi.',
      examples: [{ key: 'uml', label: 'Contoh UML (3 Diagram)' }]
    },
    c4: {
      id: 'c4',
      term: 'C4 Model',
      full: 'Context, Containers, Components, Code',
      category: 'Smart Research',
      slides: [3, 5],
      definition: 'Cara memetakan arsitektur perangkat lunak bertingkat seperti peta yang bisa di-zoom dari gambaran besar hingga ke komponen kode.',
      example: 'Context (UMKM ↔ Aplikasi) → Container (Web/API/DB) → Component (PricingCore, Adapter).',
      examples: [{ key: 'c4', label: 'Contoh C4 Model' }]
    },
    erd: {
      id: 'erd',
      term: 'ERD',
      full: 'Entity-Relationship Diagram',
      category: 'Smart Research',
      slides: [3, 5],
      definition: 'Diagram relasi antar-tabel basis data yang menunjukkan kunci utama (PK), kunci asing (FK), dan kardinalitas data.',
      example: 'Relasi 1:N antara tabel products, order_items, dan experiment_logs.',
      examples: [{ key: 'erd', label: 'Contoh ERD' }]
    },
    mermaid: {
      id: 'mermaid',
      term: 'Mermaid',
      full: 'Mermaid.js (Diagram Berbasis Teks)',
      category: 'Smart Research',
      slides: [5, 15],
      definition: 'Format penulisan diagram berbasis teks ringan yang dirender otomatis menjadi gambar vektor oleh GitHub, GitLab, dan editor Markdown.',
      example: 'Blok ```mermaid flowchart LR ... ``` di dalam README.md repositori.',
      examples: [{ key: 'mermaid', label: 'Contoh Mermaid' }]
    },
    kak: {
      id: 'kak',
      term: 'KAK',
      full: 'Kerangka Acuan Kerja',
      category: 'Smart Research',
      slides: [5],
      definition: 'Dokumen kesepakatan ruang lingkup, fitur, batas sistem, dan target keluaran proyek antara tim pengembang dan klien/mitra.',
      example: 'Lampiran spesifikasi fitur & alur bisnis sebelum proyek UMKM dikerjakan.'
    },
    crud: {
      id: 'crud',
      term: 'CRUD',
      full: 'Create, Read, Update, Delete',
      category: 'Smart Research',
      slides: [4],
      definition: 'Empat operasi dasar pengelolaan data di hampir semua aplikasi informasi (tambah, tampil, ubah, hapus).',
      example: 'Form kelola data barang, data mahasiswa, atau transaksi harian.'
    },
    umkm: {
      id: 'umkm',
      term: 'UMKM',
      full: 'Usaha Mikro, Kecil, dan Menengah',
      category: 'Smart Research',
      slides: [4],
      definition: 'Mitra usaha nyata di sekitar kampus yang sering memiliki masalah operasional konkret untuk studi kasus proyek dan riset.',
      example: 'Toko sembako, kedai kopi, atau bengkel yang mencatat stok manual.',
      examples: [{ key: 'observasi', label: 'Contoh Observasi' }, { key: 'wawancara', label: 'Contoh Wawancara' }]
    },
    imrad: {
      id: 'imrad',
      term: 'IMRaD',
      full: 'Introduction, Methods, Results, and Discussion',
      category: 'Smart Research',
      slides: [6],
      definition: 'Struktur baku penulisan artikel ilmiah nasional (SINTA) maupun internasional (Scopus) agar alur riset mudah dinilai reviewer.',
      example: 'Masalah (Intro) → Arsitektur IPredictor (Methods) → Tabel F1/Latensi (Results) → Analisis (Discussion).',
      examples: [{ key: 'modul_terukur', label: 'Contoh Modul & Log Uji' }]
    },
    'f1-score': {
      id: 'f1-score',
      term: 'F1-Score',
      full: 'Rata-rata Harmonik Precision & Recall',
      category: 'Smart Research',
      slides: [6],
      definition: 'Metrik evaluasi klasifikasi/prediksi (rentang 0–1) yang menyeimbangkan ketepatan tebakan dan kelengkapan deteksi kasus.',
      example: 'Membandingkan RuleBasedPredictor (0,69) vs RandomForestPredictor (0,84).',
      examples: [{ key: 'modul_terukur', label: 'Contoh Modul & Log Uji' }]
    },
    rmse: {
      id: 'rmse',
      term: 'RMSE',
      full: 'Root Mean Square Error',
      category: 'Smart Research',
      slides: [7],
      definition: 'Ukuran rata-rata selisih antara angka prediksi dan angka nyata (semakin kecil semakin akurat).',
      example: 'Mengukur seberapa jauh prediksi stok mingguan meleset dari penjualan aktual.',
      examples: [{ key: 'modul_terukur', label: 'Contoh Modul & Log Uji' }]
    },
    sinta: {
      id: 'sinta',
      term: 'SINTA',
      full: 'Science and Technology Index',
      category: 'Smart Research',
      slides: [7],
      definition: 'Sistem pemeringkatan jurnal dan publikasi ilmiah di Indonesia (SINTA 1 sampai SINTA 6) yang dikelola kementerian.',
      example: 'Target luaran artikel ilmiah dari pengembangan proyek & riset terukur.'
    },
    square: {
      id: 'square',
      term: 'SQuaRE',
      full: 'Systems and Software Quality Requirements and Evaluation',
      category: 'Smart Research',
      slides: [7, 16],
      definition: 'Kerangka standar seri ISO/IEC 25000 untuk mendefinisikan dan mengevaluasi mutu perangkat lunak secara objektif.',
      example: 'Standar ISO/IEC 25010:2023 untuk menguji Maintainability & Reliability.',
      examples: [{ key: 'iso_maintainability', label: 'Contoh ISO 25010' }]
    },
    'iso-25010': {
      id: 'iso-25010',
      term: 'ISO 25010',
      full: 'ISO/IEC 25010:2023 Product Quality Model',
      category: 'Smart Research',
      slides: [7, 16],
      definition: 'Standar internasional kualitas perangkat lunak yang mencakup Maintainability, Security, Performance Efficiency, dan Usability.',
      example: 'Bukti bahwa aplikasi mudah dirawat selain lolos uji tombol simpan.',
      examples: [{ key: 'iso_maintainability', label: 'Contoh ISO 25010' }]
    },
    rps: {
      id: 'rps',
      term: 'RPS',
      full: 'Requests Per Second',
      category: 'Smart Research',
      slides: [7],
      definition: 'Jumlah permintaan yang mampu dilayani server dalam 1 detik saat uji beban.',
      example: 'Endpoint checkout meningkat dari 120 RPS menjadi 340 RPS setelah optimasi query.',
      examples: [{ key: 'perf_rps_p95', label: 'Contoh RPS / p95' }]
    },
    p95: {
      id: 'p95',
      term: 'p95',
      full: '95th Percentile Latency',
      category: 'Smart Research',
      slides: [7],
      definition: 'Waktu respons yang dialami 95% permintaan pengguna; lebih jujur daripada rata-rata karena menampakkan kelambatan ekor.',
      example: 'p95 = 180 ms berarti 95 dari 100 klik pengguna selesai ≤ 180 milidetik.',
      examples: [{ key: 'perf_rps_p95', label: 'Contoh RPS / p95' }]
    },
    sus: {
      id: 'sus',
      term: 'SUS',
      full: 'System Usability Scale',
      category: 'Smart Research',
      slides: [7, 15],
      definition: 'Kuesioner kegunaan baku berisi 10 pernyataan skala 1–5 (Brooke, 1996) dengan skor akhir 0–100.',
      example: 'Skor ≥ 68 dianggap di atas rata-rata, ≥ 80 sangat baik.',
      examples: [{ key: 'sus', label: 'Contoh 10 Butir SUS' }]
    },
    doi: {
      id: 'doi',
      term: 'DOI',
      full: 'Digital Object Identifier',
      category: 'Smart Research',
      slides: [8, 16],
      definition: 'Kode pengenal permanen untuk artikel ilmiah, prosiding, atau buku digital agar tautannya tidak pernah hilang.',
      example: 'https://doi.org/10.1201/9781498710411-35 untuk rujukan SUS Brooke (1996).'
    },
    env: {
      id: 'env',
      term: '.env',
      full: 'Environment Variables File',
      category: 'Clean Software',
      slides: [3, 8, 11, 12],
      definition: 'Berkas konfigurasi rahasia (API key, password DB, token) yang disimpan di luar kode sumber dan tidak diunggah ke Git.',
      example: 'process.env.MIDTRANS_KEY menggantikan penulisan kunci langsung di controller.',
      examples: [{ key: 'env_security', label: 'Contoh .env & Keamanan' }]
    },
    sdk: {
      id: 'sdk',
      term: 'SDK',
      full: 'Software Development Kit',
      category: 'Clean Software',
      slides: [],
      definition: 'Paket alat, pustaka, dan kontrak API resmi untuk membangun aplikasi pada platform tertentu.',
      example: 'Android SDK menyediakan RecyclerView.Adapter sebagai contoh pola Adapter nyata.'
    },
    pbo: {
      id: 'pbo',
      term: 'PBO',
      full: 'Pemrograman Berorientasi Objek',
      category: 'Clean Software',
      slides: [3, 9],
      definition: 'Paradigma pemrograman yang mengelompokkan data dan perilaku ke dalam objek/kontrak yang saling bekerja sama.',
      example: 'Kelas Produk yang menjaga sendiri agar stok tidak pernah negatif.'
    },
    oop: {
      id: 'oop',
      term: 'OOP',
      full: 'Object-Oriented Programming',
      category: 'Clean Software',
      slides: [10, 13],
      definition: 'Istilah internasional untuk PBO; di industri modern dipadukan dengan fungsi murni dan komposisi antarmuka.',
      example: 'Imperative Shell berbasis OOP yang memanggil Functional Core murni.'
    },
    fp: {
      id: 'fp',
      term: 'FP',
      full: 'Functional Programming',
      category: 'Clean Software',
      slides: [10],
      definition: 'Paradigma pemrograman yang mengutamakan fungsi murni tanpa efek samping tersembunyi sehingga mudah diuji.',
      example: 'hitungDiskon(subtotal, kode) selalu menghasilkan angka sama untuk input sama.'
    },
    http: {
      id: 'http',
      term: 'HTTP',
      full: 'Hypertext Transfer Protocol',
      category: 'Clean Software',
      slides: [],
      definition: 'Protokol komunikasi utama antara browser/aplikasi dan server backend melalui request dan response.',
      example: 'POST /checkout mengirim pesanan dari frontend kasir ke API server.'
    },
    xss: {
      id: 'xss',
      term: 'XSS',
      full: 'Cross-Site Scripting',
      category: 'Clean Software',
      slides: [11],
      definition: 'Celah keamanan saat skrip berbahaya yang dimasukkan pengguna ikut dijalankan oleh browser pengguna lain.',
      example: 'Dicegah dengan escapeHtml() sebelum menampilkan pertanyaan Q&A ke layar.',
      examples: [{ key: 'domain_validation', label: 'Contoh Validasi Server' }]
    },
    dto: {
      id: 'dto',
      term: 'DTO',
      full: 'Data Transfer Object',
      category: 'Clean Code',
      slides: [11, 14],
      definition: 'Objek sederhana khusus untuk memindahkan data antar-lapisan aplikasi (mis. dari form HTTP ke handler).',
      example: 'CheckoutDTO memisahkan struktur input API dari struktur tabel database.'
    },
    sql: {
      id: 'sql',
      term: 'SQL',
      full: 'Structured Query Language',
      category: 'Clean Code',
      slides: [11, 13],
      definition: 'Bahasa standar untuk membaca, menambah, mengubah, dan mengelola data pada basis data relasional.',
      example: 'SELECT * FROM orders WHERE id = ? menggunakan parameter aman.'
    },
    'sql-injection': {
      id: 'sql-injection',
      term: 'SQL Injection',
      full: 'Serangan Injeksi Query SQL',
      category: 'Clean Software',
      slides: [12],
      definition: 'Kerentanan serius saat input pengguna digabung mentah ke teks query SQL sehingga penyerang bisa membaca/merusak database.',
      example: 'Hindari string concatenation "... VALUES (" + total + ")"; gunakan prepared statement.'
    },
    api: {
      id: 'api',
      term: 'API',
      full: 'Application Programming Interface',
      category: 'Era AI & Tools',
      slides: [5, 9, 12, 14],
      definition: 'Jembatan kontrak komunikasi yang memungkinkan dua aplikasi atau layanan berbeda saling bertukar data secara teratur.',
      example: 'Backend kasir memanggil API Midtrans untuk membuat transaksi QRIS/VA.'
    },
    'vibe-coding': {
      id: 'vibe-coding',
      term: 'Vibe Coding',
      full: 'Ngoding Mengandalkan Prompt AI Tanpa Desain',
      category: 'Era AI & Tools',
      slides: [12],
      definition: 'Kebiasaan meminta AI membuat seluruh fitur sekaligus lalu langsung menempel hasilnya tanpa batas arsitektur atau audit.',
      example: 'Cepat terlihat jalan di demo, namun rawan kunci bocor, duplikasi, dan bug tersembunyi.'
    },
    midtrans: {
      id: 'midtrans',
      term: 'Midtrans',
      full: 'Payment Gateway Indonesia (Midtrans)',
      category: 'Era AI & Tools',
      slides: [12, 14],
      definition: 'Layanan pihak ketiga untuk menerima pembayaran digital (QRIS, Virtual Account, e-wallet, kartu) di aplikasi Indonesia.',
      example: 'Dibungkus di balik interface PaymentGateway agar mudah diganti atau di-mock.'
    },
    xendit: {
      id: 'xendit',
      term: 'Xendit',
      full: 'Payment Gateway Regional (Xendit)',
      category: 'Era AI & Tools',
      slides: [12],
      definition: 'Alternatif layanan payment gateway yang sering dipakai berdampingan atau sebagai pengganti Midtrans.',
      example: 'Dengan Adapter Pattern, pindah dari Midtrans ke Xendit cukup menambah XenditAdapter.'
    },
    mock: {
      id: 'mock',
      term: 'Mock',
      full: 'Objek Tiruan untuk Pengujian Otomatis',
      category: 'Era AI & Tools',
      slides: [12],
      definition: 'Implementasi palsu dari layanan eksternal (pembayaran/WA/email) yang dipakai saat unit test tanpa memotong saldo atau internet.',
      example: 'MockPaymentGateway selalu mengembalikan "Lunas" saat menjalankan tes otomatis.'
    },
    dora: {
      id: 'dora',
      term: 'DORA',
      full: 'DevOps Research and Assessment (Google)',
      category: 'Era AI & Tools',
      slides: [12],
      definition: 'Program riset tahunan industri perangkat lunak yang mengukur kecepatan & stabilitas pengiriman software di ribuan tim.',
      example: 'Laporan DORA 2025 menegaskan AI adalah amplifier — mempercepat tim rapi sekaligus memperparah tim acak.'
    },
    ai: {
      id: 'ai',
      term: 'AI',
      full: 'Artificial Intelligence',
      category: 'Era AI & Tools',
      slides: [8, 12],
      definition: 'Teknologi kecerdasan buatan (termasuk LLM/coding assistant) yang membantu analisis dan penulisan kode jika diarahkan dengan spesifikasi jelas.',
      example: 'Gunakan AI per modul dengan batas interface, bukan satu prompt raksasa.'
    },
    'adapter-pattern': {
      id: 'adapter-pattern',
      term: 'Adapter Pattern',
      full: 'Pola Desain Pembungkus Layanan Eksternal',
      category: 'Clean Software',
      slides: [6, 9, 14],
      definition: 'Pola yang menerjemahkan antarmuka layanan luar (payment/WA/AI) ke dalam satu kontrak seragam milik aplikasi kita.',
      example: 'MidtransAdapter, XenditAdapter, & MockAdapter sama-sama mengimplementasi PaymentGateway.'
    },
    'strategy-pattern': {
      id: 'strategy-pattern',
      term: 'Strategy Pattern',
      full: 'Pola Desain Algoritma yang Bisa Ditukar',
      category: 'Clean Software',
      slides: [6, 9, 12],
      definition: 'Pola yang memisahkan variasi aturan/algoritma ke modul terpisah sehingga bisa dipilih saat aplikasi berjalan tanpa banyak if-else.',
      example: 'Memilih RuleBasedPredictor, RandomForestPredictor, atau LLM lewat kontrak IPredictor.'
    },
    'observer-pattern': {
      id: 'observer-pattern',
      term: 'Observer Pattern',
      full: 'Pola Desain Berbasis Kejadian (Event)',
      category: 'Clean Software',
      slides: [9, 14],
      definition: 'Pola agar aksi lanjutan (kirim struk WA, catat log, kirim email) bereaksi terhadap kejadian tanpa memblokir transaksi utama.',
      example: 'Setelah lunas, publish event order.paid — jika gateway WA lambat, pembayaran tetap sukses.'
    },
    'pure-function': {
      id: 'pure-function',
      term: 'Pure Function',
      full: 'Fungsi Murni (Tanpa Efek Samping)',
      category: 'Clean Code',
      slides: [6, 10, 14, 15],
      definition: 'Fungsi yang hanya bergantung pada argumen masukannya, tidak mengubah database/jaringan, dan selalu mengembalikan hasil yang konsisten.',
      example: 'hitungDiskon(100000, "HEMAT20") → 20000, dapat diuji dalam 1 milidetik.',
      examples: [{ key: 'split_controller', label: 'Contoh Pecah Controller' }]
    },
    'anemic-domain': {
      id: 'anemic-domain',
      term: 'Anemic Model',
      full: 'Anemic Domain Model (Getter/Setter Kosong)',
      category: 'Clean Code',
      slides: [13],
      definition: 'Anti-pattern ketika class hanya berisi getter/setter tanpa menjaga aturan bisnis sehingga validasi tercecer di banyak tempat.',
      example: 'produk.setStok(-5) lolos begitu saja tanpa penjagaan di dalam class Produk.',
      examples: [{ key: 'domain_validation', label: 'Contoh Validasi Domain' }]
    },
    'god-class': {
      id: 'god-class',
      term: 'God Class',
      full: 'Anti-Pattern Kelas / Controller Serba Bisa',
      category: 'Clean Code',
      slides: [13, 14],
      definition: 'Satu file/fungsi raksasa yang mencampur validasi form, rumus bisnis, SQL, payment, dan kirim WA sekaligus.',
      example: 'Ubah 1 baris rumus diskon berisiko merusak query pembayaran.',
      examples: [{ key: 'split_controller', label: 'Contoh Pecah Controller' }]
    },
    'modular-monolith': {
      id: 'modular-monolith',
      term: 'Modular Monolith',
      full: 'Monolit Terstruktur per Batas Modul',
      category: 'Clean Software',
      slides: [10],
      definition: 'Arsitektur 1 aplikasi tunggal yang dibagi rapi menjadi modul mandiri dengan batas jelas — cocok untuk tim kecil & proyek kampus.',
      example: 'Lebih praktis daripada memaksakan microservices untuk aplikasi kasir UMKM.',
      examples: [{ key: 'split_controller', label: 'Contoh Pecah Controller' }]
    },
    'unit-test': {
      id: 'unit-test',
      term: 'Unit Test',
      full: 'Pengujian Otomatis Unit Kode Terkecil',
      category: 'Clean Code',
      slides: [15],
      definition: 'Skrip otomatis yang memastikan setiap fungsi murni atau aturan kelas tetap berjalan benar setiap kali kode diubah.',
      example: 'Menguji kurangiStok(-1) harus melempar error, tanpa perlu membuka browser.'
    },
    empiris: {
      id: 'empiris',
      term: 'Empiris',
      full: 'Berbasis Data & Bukti Nyata',
      category: 'Smart Research',
      slides: [3, 4, 7],
      definition: 'Pendekatan yang membuktikan kesimpulan lewat pengukuran, eksperimen, atau observasi nyata — bukan sekadar opini atau asumsi.',
      example: 'Membandingkan latensi 38 ms vs 420 ms dari log eksekusi aktual pada 100 sampel produk.',
      examples: [{ key: 'pertanyaan_riset', label: 'Contoh Pertanyaan Riset' }]
    },
    'product-discovery': {
      id: 'product-discovery',
      term: 'Product Discovery',
      full: 'Eksplorasi Masalah & Kebutuhan Pengguna',
      category: 'Smart Research',
      slides: [4],
      definition: 'Tahap menggali masalah nyata pengguna lapangan lewat observasi dan wawancara sebelum merancang fitur aplikasi.',
      example: 'Mengamati antrean jam ramai di toko sembako sekitar kampus sebelum mendesain kasir.',
      examples: [{ key: 'observasi', label: 'Contoh Observasi' }, { key: 'wawancara', label: 'Contoh Wawancara' }]
    },
    'big-design-up-front': {
      id: 'big-design-up-front',
      term: 'Big Design Up Front',
      full: 'Merancang Berlebihan di Awal (BDUF)',
      category: 'Smart Research',
      slides: [5],
      definition: 'Kebiasaan menggambar seluruh ratusan class dan detail teknis sebelum menulis satu baris kode pun, sehingga rawan usang saat kebutuhan berubah.',
      example: 'Cukup gambar diagram konteks, alur kritis, dan kontrak interface inti terlebih dahulu.'
    },
    'diagram-as-code': {
      id: 'diagram-as-code',
      term: 'Diagram-as-Code',
      full: 'Diagram Berbasis Teks Kode (Mermaid / PlantUML)',
      category: 'Smart Research',
      slides: [5, 15],
      definition: 'Teknik membuat diagram arsitektur dari sintaks teks yang disimpan di repositori Git agar mudah diperbarui dan dilacak perubahannya.',
      example: 'Menulis flowchart atau sequence diagram Mermaid langsung di dalam berkas README.md.',
      examples: [{ key: 'mermaid', label: 'Contoh Mermaid' }]
    },
    'pluggable-core': {
      id: 'pluggable-core',
      term: 'Pluggable Research Core',
      full: 'Inti Riset Lepas-Pasang',
      category: 'Smart Research',
      slides: [6],
      definition: 'Pola arsitektur yang menaruh metode/algoritma di balik 1 kontrak interface seragam sehingga mudah ditukar tanpa membongkar UI atau database.',
      example: 'Menukar RuleBasedPredictor, RandomForestPredictor, dan LLM di balik interface IPredictor.',
      examples: [{ key: 'modul_terukur', label: 'Contoh Modul & Log Uji' }]
    },
    reproduksibilitas: {
      id: 'reproduksibilitas',
      term: 'Reproduksibilitas',
      full: 'Bisa Diuji Ulang oleh Orang Lain',
      category: 'Smart Research',
      slides: [6, 8],
      definition: 'Kemampuan penelitian atau eksperimen kode untuk dijalankan ulang oleh reviewer/tim lain dengan data dan langkah yang menghasilkan bukti konsisten.',
      example: 'Menyertakan repositori bersih, skrip tes otomatis, dan panduan instalasi lengkap di README.',
      examples: [{ key: 'readme_template', label: 'Contoh README.md' }]
    },
    'apple-to-apple': {
      id: 'apple-to-apple',
      term: 'Apple-to-Apple',
      full: 'Perbandingan Setara (Variabel Kontrol Sama)',
      category: 'Smart Research',
      slides: [6],
      definition: 'Membandingkan dua atau lebih metode pada dataset, input, lingkungan, dan metrik evaluasi yang sama agar hasilnya adil.',
      example: 'Semua algoritma prediksi stok diuji memakai 100 sampel transaksi harian yang identik.',
      examples: [{ key: 'modul_terukur', label: 'Contoh Modul & Log Uji' }]
    },
    'cyclomatic-complexity': {
      id: 'cyclomatic-complexity',
      term: 'Cyclomatic Complexity',
      full: 'Kompleksitas Cabang Logika Kode',
      category: 'Smart Research',
      slides: [7],
      definition: 'Metrik yang menghitung jumlah jalur percabangan independen (if, else, loop) dalam satu fungsi; makin tinggi nilainya, makin sulit diuji.',
      example: 'Memecah controller 120 cabang if-else menjadi fungsi kecil menurunkan skor kompleksitas.',
      examples: [{ key: 'iso_maintainability', label: 'Contoh ISO 25010' }]
    },
    coupling: {
      id: 'coupling',
      term: 'Coupling',
      full: 'Tingkat Keterikatan Antar-Modul',
      category: 'Smart Research',
      slides: [7],
      definition: 'Ukuran seberapa erat satu modul bergantung pada modul lain. Keterikatan rendah (loose coupling) membuat perubahan lebih aman.',
      example: 'CheckoutHandler hanya bergantung pada interface PaymentGateway, bukan kelas Midtrans langsung.',
      examples: [{ key: 'iso_maintainability', label: 'Contoh ISO 25010' }]
    },
    refactoring: {
      id: 'refactoring',
      term: 'Refactoring',
      full: 'Perapian Struktur Kode Tanpa Mengubah Perilaku',
      category: 'Clean Code',
      slides: [7, 12],
      definition: 'Proses memperbaiki struktur internal kode agar lebih bersih, terbaca, dan mudah dirawat sementara hasil fungsinya tetap sama.',
      example: 'Memisahkan hitung diskon dari controller ke fungsi murni tanpa mengubah total bayar.',
      examples: [{ key: 'iso_maintainability', label: 'Contoh ISO 25010' }]
    },
    throughput: {
      id: 'throughput',
      term: 'Throughput',
      full: 'Kapasitas Layanan per Satuan Waktu',
      category: 'Smart Research',
      slides: [7],
      definition: 'Jumlah transaksi atau permintaan yang mampu diproses sistem per detik/menit di bawah beban kerja tertentu.',
      example: 'Diukur dalam satuan RPS saat uji beban endpoint API sebelum dan sesudah optimasi.',
      examples: [{ key: 'perf_rps_p95', label: 'Contoh RPS / p95' }]
    },
    'fragile-base-class': {
      id: 'fragile-base-class',
      term: 'Fragile Base Class',
      full: 'Masalah Kelas Induk Rapuh',
      category: 'Clean Software',
      slides: [10],
      definition: 'Kondisi ketika perubahan kecil di kelas induk (superclass) secara tak terduga merusak banyak kelas turunan (subclass).',
      example: 'Mengutamakan composition & interface daripada silsilah extends bertingkat dalam.'
    },
    'functional-core': {
      id: 'functional-core',
      term: 'Functional Core, Imperative Shell',
      full: 'Inti Fungsi Murni & Lapisan Luar Efek Samping',
      category: 'Clean Software',
      slides: [10],
      definition: 'Pola pemisahan tegas antara inti logika bisnis murni (tanpa I/O) dan lapisan luar yang menangani database, HTTP, serta API.',
      example: 'PricingCore menghitung angka murni; CheckoutHandler memanggil DB dan payment gateway.',
      examples: [{ key: 'split_controller', label: 'Contoh Pecah Controller' }]
    },
    'over-engineering': {
      id: 'over-engineering',
      term: 'Over-Engineering',
      full: 'Arsitektur Terlalu Rumit Tanpa Kebutuhan Nyata',
      category: 'Clean Software',
      slides: [10],
      definition: 'Memasang lapisan abstraksi, microservice, atau pola desain berlebihan untuk masalah sederhana sehingga memperlambat pengembangan.',
      example: 'Memecah aplikasi kasir 1 toko menjadi 8 microservices saat Modular Monolith sudah cukup.'
    },
    'stack-trace': {
      id: 'stack-trace',
      term: 'Stack Trace',
      full: 'Jejak Error Teknis Mentah',
      category: 'Clean Software',
      slides: [11],
      definition: 'Daftar baris file dan urutan panggilan fungsi yang ditampilkan sistem saat terjadi crash; berguna bagi developer, tetapi berbahaya bila dilihat publik.',
      example: 'Catat stack trace di log server, namun tampilkan pesan ramah dan solusi ke kasir.',
      examples: [{ key: 'error_friendly', label: 'Contoh Error Ramah' }]
    },
    amplifier: {
      id: 'amplifier',
      term: 'Amplifier',
      full: 'Penguat Kondisi yang Sudah Ada',
      category: 'Era AI & Tools',
      slides: [12],
      definition: 'Istilah dalam laporan DORA 2025 yang menegaskan AI mempercepat tim berarsitektur rapi sekaligus memperbesar kekacauan tim tanpa fondasi.',
      example: 'Pada repo modular dengan tes otomatis, AI membantu cepat; pada kode acak, bug ikut berlipat.'
    },
    'invariant-encapsulation': {
      id: 'invariant-encapsulation',
      term: 'Invariant Encapsulation',
      full: 'Enkapsulasi Penjaga Aturan Bisnis',
      category: 'Clean Code',
      slides: [3, 13],
      definition: 'Teknik menyimpan data secara privat dan hanya mengizinkan perubahan melalui metode yang menjaga aturan wajib selalu benar.',
      example: 'Metode kurangiStok(qty) di class Produk memastikan stok tidak pernah bernilai negatif.',
      examples: [{ key: 'domain_validation', label: 'Contoh Validasi Domain' }]
    },
    'hardcoded-config': {
      id: 'hardcoded-config',
      term: 'Hardcoded Config',
      full: 'Konfigurasi & Rahasia Tertulis Mati di Kode',
      category: 'Clean Code',
      slides: [12, 13],
      definition: 'Anti-pattern menaruh API key, URL server, password DB, atau konstanta lingkungan langsung di dalam kode sumber.',
      example: 'Pindahkan kredensial ke .env atau PropertiesService agar tidak bocor saat di-push ke Git.',
      examples: [{ key: 'env_security', label: 'Contoh .env & Keamanan' }]
    },
    'factory-pattern': {
      id: 'factory-pattern',
      term: 'Factory Pattern',
      full: 'Pola Desain Pabrik Pembuatan Objek',
      category: 'Clean Software',
      slides: [10],
      definition: 'Pola yang memusatkan logika pemilihan dan perakitan implementasi objek agar pemanggil tidak perlu tahu detail konstruksinya.',
      example: 'createDataAdapter(config) otomatis memilih LocalDemoAdapter atau AppsScriptAdapter.'
    },
    'decorator-pattern': {
      id: 'decorator-pattern',
      term: 'Decorator Pattern',
      full: 'Pola Desain Pembungkus Fitur Tambahan',
      category: 'Clean Software',
      slides: [],
      definition: 'Pola untuk menambahkan perilaku baru ke objek secara dinamis dengan membungkusnya tanpa mengubah kode kelas asli.',
      example: 'MeasuredDataAdapter membungkus PortalDataAdapter di src/repositories/dataAdapter.js untuk merekam latensi p50/p95.'
    },
    composition: {
      id: 'composition',
      term: 'Composition',
      full: 'Komposisi Komponen (Has-A)',
      category: 'Clean Software',
      slides: [9, 10],
      definition: 'Menyusun fitur besar dengan menggabungkan objek/komponen kecil yang lepas-pasang alih-alih silsilah pewarisan kelas bertingkat dalam.',
      example: 'Karakter game merangkai komponen skill & item terpisah; Portal merangkai PollView, QaView, & ZoomView.',
      examples: [{ key: 'uml', label: 'Contoh UML (3 Diagram)' }]
    },
    'separation-of-concerns': {
      id: 'separation-of-concerns',
      term: 'Separation of Concerns',
      full: 'Pemisahan Peran Antar-Lapisan',
      category: 'Clean Software',
      slides: [10],
      definition: 'Prinsip memisahkan tampilan (UI), aturan bisnis inti, dan akses database/API agar setiap bagian fokus pada 1 tanggung jawab.',
      example: 'Mengubah warna atau pindah database tidak merusak rumus diskon di core.',
      examples: [{ key: 'split_controller', label: 'Contoh Pecah Controller' }]
    },
    p50: {
      id: 'p50',
      term: 'p50 (Median)',
      full: '50th Percentile Latency',
      category: 'Smart Research',
      slides: [7],
      definition: 'Nilai tengah waktu respons: setengah dari seluruh permintaan pengguna selesai lebih cepat atau sama dengan angka ini.',
      example: 'MeasuredDataAdapter menampilkan p50 berdampingan dengan p95 di panel moderator.',
      examples: [{ key: 'perf_rps_p95', label: 'Contoh RPS / p95' }]
    },
    'cwe-1236': {
      id: 'cwe-1236',
      term: 'CWE-1236',
      full: 'CSV / Spreadsheet Formula Injection',
      category: 'Clean Software',
      slides: [11],
      definition: 'Celah keamanan saat input teks diawali =, +, -, atau @ dieksekusi sebagai rumus berbahaya ketika diekspor ke Excel/Google Sheet.',
      example: 'Dicegah ganda oleh sanitizeCsvCell() di src/core/pure.js & sanitizeSheetCell_() di backend/Code.gs.',
      examples: [{ key: 'domain_validation', label: 'Contoh Validasi Server' }]
    },
    wireframe: {
      id: 'wireframe',
      term: 'Wireframe',
      full: 'Sketsa Kerangka Tata Letak UI',
      category: 'Smart Research',
      slides: [3, 5],
      definition: 'Rancangan kasar posisi menu, tombol, dan alur layar sebelum masuk ke pewarnaan detail atau pengkodean antarmuka.',
      example: 'Membantu menyepakati alur kerja bersama mitra UMKM sebelum membangun frontend.',
      examples: [{ key: 'c4', label: 'Contoh C4 Model' }]
    }
  });

  /**
   * Daftar kata kunci yang muncul sebagai chip klik di pojok bawah tiap slide.
   * Wajib 100% sinkron dua arah dengan KEYWORDS_DICT[id].slides (dijaga unit test v2.5).
   */
  const SLIDE_KEYWORDS = Object.freeze({
    3: ['empiris', 'uml', 'erd', 'c4', 'wireframe', 'env', 'invariant-encapsulation', 'pbo'],
    4: ['product-discovery', 'empiris', 'crud', 'umkm'],
    5: ['uml', 'c4', 'erd', 'wireframe', 'kak', 'mermaid', 'diagram-as-code', 'big-design-up-front', 'api'],
    6: ['imrad', 'pluggable-core', 'apple-to-apple', 'reproduksibilitas', 'f1-score', 'strategy-pattern', 'adapter-pattern', 'pure-function'],
    7: ['sinta', 'empiris', 'square', 'iso-25010', 'rmse', 'cyclomatic-complexity', 'coupling', 'refactoring', 'rps', 'throughput', 'p50', 'p95', 'sus'],
    8: ['reproduksibilitas', 'doi', 'env', 'ai'],
    9: ['adapter-pattern', 'strategy-pattern', 'observer-pattern', 'composition', 'api', 'pbo'],
    10: ['separation-of-concerns', 'composition', 'oop', 'fp', 'pure-function', 'functional-core', 'fragile-base-class', 'over-engineering', 'modular-monolith', 'factory-pattern'],
    11: ['env', 'xss', 'cwe-1236', 'stack-trace', 'dto', 'sql'],
    12: ['vibe-coding', 'amplifier', 'ai', 'strategy-pattern', 'hardcoded-config', 'refactoring', 'sql-injection', 'env', 'api', 'midtrans', 'xendit', 'mock', 'dora'],
    13: ['oop', 'invariant-encapsulation', 'anemic-domain', 'god-class', 'hardcoded-config', 'sql'],
    14: ['god-class', 'api', 'dto', 'pure-function', 'adapter-pattern', 'observer-pattern', 'midtrans'],
    15: ['mermaid', 'diagram-as-code', 'uml', 'pure-function', 'unit-test', 'sus'],
    16: ['doi', 'square', 'iso-25010']
  });

  /**
   * Glosarium ringkas (backward-compatible untuk test v1.7).
   */
  const SLIDE_GLOSSARY = Object.freeze({
    3: ['UML: Unified Modeling Language', 'C4: Context, Containers, Components, Code'],
    4: ['CRUD: Create, Read, Update, Delete', 'UMKM: Usaha Mikro, Kecil, & Menengah'],
    5: ['UML: Unified Modeling Language', 'C4: Context, Containers, Components, Code', 'ERD: Entity-Relationship Diagram', 'KAK: Kerangka Acuan Kerja'],
    6: ['IMRaD: Introduction, Methods, Results, & Discussion', 'F1-Score: Rata-rata Harmonik Precision & Recall'],
    7: ['SINTA: Science and Technology Index', 'RPS: Requests Per Second', 'p95: 95th Percentile Latency', 'SUS: System Usability Scale'],
    8: ['DOI: Digital Object Identifier', '.env: Environment Variables File'],
    9: ['SDK: Software Development Kit', 'PBO: Pemrograman Berorientasi Objek'],
    10: ['OOP: Object-Oriented Programming', 'FP: Functional Programming', 'HTTP: Hypertext Transfer Protocol'],
    11: ['XSS: Cross-Site Scripting', 'DTO: Data Transfer Object', 'SQL: Structured Query Language'],
    12: ['DORA: DevOps Research and Assessment', 'AI: Artificial Intelligence'],
    13: ['OOP: Object-Oriented Programming', 'SQL: Structured Query Language'],
    14: ['API: Application Programming Interface', 'DTO: Data Transfer Object'],
    16: ['DOI: Digital Object Identifier', 'SQuaRE: Systems & Software Quality Requirements and Evaluation']
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { EXAMPLES, KEYWORDS_DICT, SLIDE_KEYWORDS, SLIDE_GLOSSARY };
  }
  if (global) {
    global.LecturePortal = global.LecturePortal || {};
    global.LecturePortal.Examples = { EXAMPLES, KEYWORDS_DICT, SLIDE_KEYWORDS, SLIDE_GLOSSARY };
    global.UNUHA = global.UNUHA || {};
    global.UNUHA.Examples = { EXAMPLES, KEYWORDS_DICT, SLIDE_KEYWORDS, SLIDE_GLOSSARY };
  }
})(typeof window !== 'undefined' ? window : null);
