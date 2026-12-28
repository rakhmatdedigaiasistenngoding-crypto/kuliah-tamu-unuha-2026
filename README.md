# Portal Kuliah Tamu UNUHA 2026 — *Smart Research, Clean Software*

Repositori resmi media presentasi web statis untuk **Kuliah Tamu Program Studi Informatika, Fakultas Sains dan Teknologi, Universitas Nurul Huda (UNUHA)**.

- **Tema:** *“Smart Research, Clean Software: Mengubah Proyek Kuliah Menjadi Riset Publikasi & Produk Nyata”*
- **Jadwal:** Rabu, 30 Desember 2026 • 13:30 WIB • Zoom Meet
- **Narasumber:** **Rakhmat Dedi G, M.Kom** (Program Studi Informatika, FTIK — Universitas Teknokrat Indonesia — `rakhmatdedig@teknokrat.ac.id`)
- **Live GitHub Pages:** https://rakhmatdedigaiasistenngoding-crypto.github.io/kuliah-tamu-unuha-2026/

---

## 1. Struktur Arsitektur (PBO Modular & Multi-Paradigma)

Aplikasi dibangun **100% tanpa bundler & tanpa `type="module"`** sehingga tetap dapat dibuka langsung lewat klik ganda (`file://`) sebagai cadangan offline saat Zoom maupun di-deploy statis ke GitHub Pages.

```text
Kuliah_Tamu_UNUHA_2026/
├── index.html                        # Shell Portal + Deck 17 Slide (seluruh aset sinkron ?v=3.4)
├── styles/                           # CSS modular 4 lapisan (tokens, portal, search, deck)
├── UI_RULES.md                       # Kontrak desain, token warna, tipografi & standar pencarian
├── AUDIT_SMART_RESEARCH_CLEAN_SOFTWARE.md # Audit empiris sebelum/sesudah refactoring (v1.14 -> v2.5)
├── BUKTI_NYATA_PORTAL_UNUHA.md       # Portofolio bukti nyata konsep slide & hasil uji otomatis
├── RANCANGAN_PORTAL_UNUHA.md         # Rancangan lengkap portal (C4, UML, ERD, API & Wireframe Mermaid)
├── src/
│   ├── config.js                     # Pusat konfigurasi acara, foto, polling, blueprint riset & langkah template
│   ├── core/pure.js                  # Functional Core: escapeHtml, SUS Brooke 1996, latency stats, CSV CWE-1236, anonymizer
│   ├── repositories/dataAdapter.js   # PortalDataAdapter + MeasuredDataAdapter (Decorator) + AppsScript/LocalDemo
│   ├── data/                         # slidesData.js & examplesData.js (67 kata kunci + 16 modal contoh, 0 drift)
│   ├── slides/                       # SlideRendererRegistry (Open/Closed) + 4 modul slide murni
│   ├── components/                   # searchToolbar, presentationTimer, keywordsView, zoomView, architectureView, pollView, qaView, researchToolsView
│   ├── services/                     # deckController & portalController (dijaga <= 550 baris)
│   └── main.js                       # Composition Root
├── backend/Code.gs                   # Backend Apps Script modular (doPost 23 baris + Evaluasi_SUS)
├── assets/brand/                     # Logo dua kampus, foto narasumber & siluet gedung
├── assets/ai-compare/                # Slot screenshot opsional Slide 12 (prompt-asal.png & prompt-pbo.png)
└── tests/core.test.js                # 26 unit test deterministik (mock fetch, sync 2 arah Kata Kunci & Clean-Code Guard <= 550)
```

### Contoh Diagram-as-Code (Mermaid — Otomatis Dirender GitHub)

#### A. Arsitektur Komponen Utama
```mermaid
flowchart LR
  UI["Portal & 17 Slide"] --> CTRL["Thin Controllers"]
  CTRL --> CORE["Functional Core (pure.js)"]
  CTRL --> REG["SlideRendererRegistry (17 Slide)"]
  CTRL --> MEAS["MeasuredDataAdapter (p50/p95)"]
  MEAS --> DEMO["LocalDemoAdapter (Offline)"]
  MEAS --> GAS["AppsScriptAdapter (Code.gs)"]
  GAS --> SHEET["Google Sheet (3 Tab)"]
```

#### B. Alur Interaksi Polling, Q&A, & SUS
```mermaid
sequenceDiagram
  participant M as Browser Peserta
  participant P as PortalController
  participant A as AppsScript / LocalDemo
  participant S as Google Sheet (3 Tab)
  M->>P: Kirim Polling / Q&A / SUS
  P->>A: Validasi pure.js -> POST JSON
  A->>S: Simpan ke tab terpisah + sanitasi CWE-1236
  S-->>A: OK
  A-->>P: Update peringkat / skor SUS (email privat terlindungi)
```

> Seluruh rancangan lengkap (**C4 C1–C4, UML Use Case, Sequence, Class Diagram, ERD 3 Tab, & Kontrak API**) tersedia di **`RANCANGAN_PORTAL_UNUHA.md`**.

---

## 2. Mode Demo Lokal (Langsung Coba Tanpa Setup)

Klik ganda `index.html` di browser Chrome/Edge. Selama `APPS_SCRIPT_URL` di `src/config.js` masih kosong (`""`), sistem otomatis memakai **`LocalDemoAdapter`**:
- Data polling & Q&A tersimpan lokal di `localStorage`.
- **PIN Demo Panel Moderator:** `UNUHA2026` (khusus pengujian lokal; di produksi wajib disimpan di *Script Properties* Google Apps Script).
- Untuk mengembalikan data demo, klik tombol **Reset Data Demo** pada tab **Polling Pra-Acara**.

---

## 3. Panduan Menghubungkan ke Google Sheet & Google Apps Script (Produksi)

1. Masuk ke akun Google **`rakhmatdedig.ai.asistenngoding@gmail.com`**, buat **Google Sheet** baru.
2. Buka menu **Extensions → Apps Script**, hapus kode bawaan, lalu salin seluruh isi **`backend/Code.gs`**.
3. Pilih fungsi **`setupSheets`** di toolbar editor lalu klik **Run** (berikan izin akses yang diminta). Ini membuat 3 tab otomatis: `Polling_Votes` (termasuk kolom `other_text`), `Pertanyaan` (termasuk kolom `order_no`), dan `Evaluasi_SUS` (respon kuesioner SUS 10 butir).
4. Buka **Project Settings → Script Properties → Add script property**:
   - `MODERATOR_PIN`: PIN rahasia khusus panitia/narasumber (mis. `6–8` karakter unik).
   - `REPLY_TO_EMAIL`: `rakhmatdedig@teknokrat.ac.id`
   - *(Opsional untuk template ulang)*: `EVENT_TITLE`, `EVENT_DATE`, dan `SPEAKER_SIGNATURE` untuk menyesuaikan judul/tanggal/tanda tangan email balasan otomatis.
5. Klik **Deploy → New deployment**:
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Salin URL `/exec` hasil deploy, lalu tempelkan ke `src/config.js`:
   ```js
   APPS_SCRIPT_URL: 'https://script.google.com/macros/s/XXXX/exec',
   ```

> **Catatan Teknis CORS:** `AppsScriptAdapter` sengaja mengirim POST dengan `Content-Type: text/plain;charset=utf-8` dan diparsing via `JSON.parse(e.postData.contents)` di `Code.gs` agar tidak terblokir *CORS preflight* dari domain GitHub Pages.

> **Privasi Email:** Kolom `email_privat` pada Google Sheet **tidak pernah** dikembalikan ke endpoint publik (`action=questions_public`). Pengiriman notifikasi email dilakukan **sadar per pertanyaan** hanya ketika moderator menekan tombol **`Simpan & Kirim Balasan`** dengan centang aktif.

---

## 4. Deploy ke GitHub Pages

1. Buat repositori publik baru di akun **`rakhmatdedigaiasistenngoding-crypto`** bernama **`kuliah-tamu-unuha-2026`**.
2. Push isi folder proyek ini ke branch `main`.
3. Buka **Settings → Pages → Source: Deploy from a branch → Branch: `main` / `/ (root)` → Save**.
4. Tunggu ±1–2 menit, portal aktif di:  
   https://rakhmatdedigaiasistenngoding-crypto.github.io/kuliah-tamu-unuha-2026/

---

## 5. Menjalankan Pengujian Lokal

```bash
node --test tests/core.test.js
```

*(Opsional untuk Slide 12)*: Bila Anda memiliki screenshot perbandingan AI asli, simpan sebagai `assets/ai-compare/prompt-asal.png` dan `assets/ai-compare/prompt-pbo.png`, lalu ubah `HAS_AI_COMPARE_IMAGES: true` di `src/config.js` — slide akan menampilkannya lengkap dengan fitur klik perbesar + zoom tanpa error 404 di console.

---

## 6. Pakai Ulang Sebagai Template Mata Kuliah / Kuliah Tamu Lain

Portal ini dirancang sebagai template pembelajaran yang bersih dan mudah diadaptasi tanpa bundler maupun proses build:

1. **Ganti Identitas & Polling di `src/config.js`** — ubah nama kampus, tema, jadwal, email, URL repo, `POLL_TOPICS`, `QUESTION_TOPICS`, `RESEARCH_BLUEPRINTS`, dan `TEMPLATE_STEPS` dari satu berkas pusat (otomatis disinkronkan ke elemen `[data-cfg]` di portal).
2. **Tukar Logo & Aset Visual di `assets/brand/`** — ganti logo institusi, foto pengampu/narasumber, dan siluet latar tanpa mengubah logika dek slide.
3. **Sesuaikan Materi Slide di `src/data/slidesData.js`** — perbarui judul, tag `researchFocus`, rujukan pustaka, dan potongan kode contoh.
4. **Perbarui Contoh & Kamus di `src/data/examplesData.js`** — isi ulang modal contoh konkret serta `KEYWORDS_DICT` / `SLIDE_KEYWORDS`; fitur pencarian berpenavigasi (Pola Kasir v4) dan tautan kembali ke slide bekerja otomatis.
5. **Sesuaikan Token Warna di `styles/tokens.css` & `UI_RULES.md`** — sesuaikan variabel warna `:root` dan mode gelap untuk identitas institusi baru (gaya terpisah rapi di `styles/tokens.css`, `portal.css`, `search.css`, dan `deck.css`), lalu deploy ke GitHub Pages.

> **Fokus Riset Terbuka (*Smart Research*) & Hasil Audit `v2.5`:** Portal ini memetakan 4 peluang penelitian langsung, *scorecard* audit jujur, rancangan interaktif (`C4`, `Sequence`, `Class`, `ERD 3 Tab`, `Kontrak API`), snapshot telemetri live (`p50`/`p95`) & SUS, serta daftar batas kejujuran di menu **Bedah Arsitektur**.

| Dimensi Audit (`v2.5`) | Skor | Catatan Jujur |
| :--- | :---: | :--- |
| **Clean Software** | **9,4 / 10** | `Adapter`, `Decorator`, `Factory`, `Open/Closed Registry`, anti-XSS, CWE-1236 ganda, PII firewall. |
| **Clean Code** | **9,4 / 10** | 20 berkas JS logika `<= 550` baris, 0 *dead code*, 26 unit test otomatis, 0 drift Kata Kunci. |
| **Smart Research** | **9,2 / 10** | 5 polling, Q&A, SUS Brooke (1996), telemetri `p50`/`p95`, 3 ekspor anonim CSV/JSON. |
| **Learnability & UX** | **9,6 / 10** | Timer 80 mnt lintas halaman, laser merah di slide/modal, 16 contoh, 67 Kata Kunci Kasir v4, Zoom Berdampingan. |
| **Template Reusability** | **9,1 / 10** | Config-driven DOM, `tokens.css`, Registry; perlu sinkronisasi manual `VALID_POLLS`/`VALID_TOPICS` di `Code.gs`. |

### Batas Kejujuran & Sinkronisasi Manual (Wajib Diperhatikan)
1. **Sinkronisasi Manual Server:** Jika Anda mengubah `POLL_TOPICS` atau `QUESTION_TOPICS` di `src/config.js`, perbarui juga `VALID_POLLS` dan `VALID_TOPICS` di `backend/Code.gs` (*allowlist* keamanan server).
2. **Angka Ilustrasi Materi:** Angka perbandingan pada Slide 06 (`IPredictor`) dan contoh optimasi `perf_rps_p95` adalah ilustrasi konsep, bukan hasil eksperimen toko tertentu.
3. **Latensi Mode Demo:** Pada `LocalDemoAdapter`, `p50`/`p95` mengukur kecepatan `localStorage` lokal (sub-ms); gunakan URL `/exec` produksi untuk benchmark jaringan nyata.
4. **Deduplikasi & Ekspor Raw SUS:** `client_token` dicatat untuk pembersihan duplikasi pasca-survei; data mentah 10 butir per responden tersedia langsung di tab `Evaluasi_SUS` Google Sheet.
