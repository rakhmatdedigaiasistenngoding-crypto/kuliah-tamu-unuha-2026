# Bukti Nyata Penerapan *Smart Research*, *Clean Software*, & *Clean Code* pada Portal Kuliah Tamu UNUHA 2026

> **Versi Dokumen:** `v2.5` • **Diperbarui:** `2026-12-28` • **Status:** Terintegrasi dengan tab **Bedah Arsitektur (`#section-architecture`)**.

---

## 1. Validasi Kebutuhan & Instrumen Pengguna (*Smart Research — Lapis 1 & 2*)

Konsep pada **Slide 04** & **Slide 07** diterapkan langsung di dalam portal:

| Konsep di Slide | Bukti Nyata di Repositori Portal | Fungsi & Tujuan |
| :--- | :--- | :--- |
| **Pemetaan Masalah & Kebiasaan** | 5 topik polling di `src/config.js` (`POLL_TOPICS`) + `src/components/pollView.js` | Mengumpulkan profil bahasa, sumber kebutuhan proyek, kendala mahasiswa, kebiasaan AI, dan target luaran secara terstruktur sebelum acara. |
| **Antrean Diskusi Terstruktur** | Formulir Q&A & papan moderasi `src/components/qaView.js` + `backend/Code.gs` | Memisahkan input publik (`PENDING`) dari tampilan terkurasi (`APPROVED` / `ANSWERED`) dengan nomor urut operator yang tidak berubah. |
| **Validasi Pengguna (SUS — Brooke, 1996)** | `SUS_ITEMS` & `computeSusScore()` di `src/core/pure.js`, widget di `src/components/researchToolsView.js`, serta tab Google Sheet `Evaluasi_SUS` | Mengukur kemudahan pakai portal dengan skala Likert `1–5` (skor baku `0–100`, grade `A–D`) secara anonim tanpa menyimpan nama/email responden. |

---

## 2. Rancangan Sebelum Implementasi (*UML, ERD / Skema Data, & C4 Model*)

Konsep pada **Slide 05** tercermin pada struktur arsitektur portal ini:

### 2.1 Peta C4 Model Portal (Level 1 s.d. Level 4)

```text
Level 1 — Context (Siapa & Sistem Apa)
  [Mahasiswa / Peserta] ──► [Portal & 17-Slide Deck UNUHA 2026] ◄── [Panitia / Moderator]
                                        │
                                        ▼
                            [Google Apps Script Web App] ──► [MailApp Balasan per Penanya]

Level 2 — Containers (Aplikasi & Penyimpanan)
  [Static Web App (HTML/CSS/JS — GitHub Pages / HTTP Lokal)]
        │  (POST text/plain CORS-safe / Demo LocalStorage)
        ▼
  [Apps Script API (backend/Code.gs)] ──► [Google Sheet: 3 Tab]

Level 3 — Components (Modul di Dalam Frontend)
  - Core Murni        : src/core/pure.js (anti-XSS, SUS, telemetry stats, CSV CWE-1236, anonymizer)
  - Data Layer        : src/repositories/dataAdapter.js (PortalDataAdapter + MeasuredDataAdapter)
  - Slide Registry    : src/slides/slideRegistry.js + 4 modul slide murni (Open/Closed Principle)
  - UI Components     : searchToolbar.js, presentationTimer.js, keywordsView.js, zoomView.js, architectureView.js, pollView.js, qaView.js, researchToolsView.js
  - Thin Controllers  : deckController.js (<= 550 baris) & portalController.js (<= 550 baris)
  - Composition Root  : src/main.js

Level 4 — Code (Kontrak Inti)
  PortalDataAdapter (interface abstrak)
     ├── LocalDemoAdapter   (pengujian offline & demo instan)
     └── AppsScriptAdapter  (produksi Google Sheet live)
  MeasuredDataAdapter(innerAdapter)  (Decorator Pattern pengukur latensi nyata)
```

### 2.2 Skema Penyimpanan Data (Setara ERD — 3 Tab Google Sheet)

| Nama Tabel / Tab | Kolom Utama | Tujuan Pemisahan |
| :--- | :--- | :--- |
| `Polling_Votes` | `timestamp`, `poll_id`, `pilihan_json`, `client_token`, `other_text` | Data survei agregat pra-acara. |
| `Pertanyaan` | `id`, `timestamp`, `nama`, `prodi`, `email_privat`, `topik`, `pertanyaan`, `status`, `jawaban`, `email_sent_at`, `order_no` | Data operasional Q&A (`email_privat` **diblokir** pada endpoint publik). |
| `Evaluasi_SUS` | `id`, `timestamp`, `role`, `answers_json`, `sus_score`, `client_token` | Tabel evaluasi riset kegunaan **terpisah** dari data polling & Q&A (tidak mencemari operasional). |

---

## 3. Variabel Uji, Kontrol, & Metrik Evaluasi (*Slide 06 & Slide 07*)

| Jenis Variabel / Metrik | Bukti Implementasi Nyata | Rumus / Mekanisme Ukur |
| :--- | :--- | :--- |
| **Variabel Kontrol (*Socket Interface*)** | `PortalDataAdapter` di `src/repositories/dataAdapter.js` | Antarmuka Portal & Dek tetap sama; hanya adapter data yang ditukar (`LocalDemoAdapter` vs `AppsScriptAdapter`). |
| **Metrik Performa (Latensi & Error Rate)** | `MeasuredDataAdapter` (*Decorator*) + `computeLatencyStats()` di `src/core/pure.js` | Mengukur durasi nyata `performance.now()` (hingga 200 sampel terakhir) untuk menampilkan **`p50`**, **`p95`**, total request, dan **`errorRate%`** di panel moderator. |
| **Metrik Kegunaan (*Usability*)** | `computeSusScore()` & `summarizeSusScores()` | Rumus baku Brooke (1996): ganjil `(v-1)`, genap `(5-v)`, jumlah × `2,5` → `0–100` (`>= 80,3` Grade A, `>= 68` Grade B). |
| **Metrik *Maintainability* (ISO/IEC 25010)** | Clean-Code Guard (Unit Test #20 di `tests/core.test.js`) | Batas otomatis **`<= 550` baris** per berkas JS logika non-data (19 modul); mencegah kemunculan ulang *God File*. |
| **Ekspor Data Siap Olah (Bab IV / Jurnal)** | `sanitizeCsvCell()`, `buildCsvString()`, `anonymizeQuestionsForExport()` | 3 tombol ekspor anonim di panel moderator: **CSV Polling**, **CSV Q&A** (tanpa `nama`/`email`), dan **JSON Paket Riset** dengan sanitasi *formula injection* (`CWE-1236`). |

---

## 4. Pemisahan Logika Bisnis (*Functional Core*) vs Lapisan Luar (*Imperative Shell*)

Konsep pada **Slide 10** & **Slide 14** terbukti langsung pada pemisahan file berikut:

- **Functional Core (100% Murni, Tanpa DOM & Tanpa Jaringan):**
  - `src/core/pure.js`: `escapeHtml`, `splitHighlightSegments`, `rankPollOptions`, `rankOtherTexts`, `validateQuestionInput`, `filterPublicQuestions`, `computeSusScore`, `gradeSusScore`, `summarizeSusScores`, `computeLatencyStats`, `sanitizeCsvCell`, `buildCsvString`, `anonymizeQuestionsForExport`.
  - `src/components/presentationTimer.js`: `formatDuration` dan `evaluateSlideTimerState` dapat diuji langsung di Node.js tanpa browser.
- **Imperative Shell (DOM, Event, Fetch, Storage):**
  - `src/repositories/dataAdapter.js`: seluruh panggilan `fetch()` dan `localStorage` terisolasi di sini.
  - `src/services/deckController.js` & `src/services/portalController.js`: orkestrasi UI dengan *private fields* ES2022 (`#currentIndex`, `#moderatorPin`).
  - `src/slides/slideRegistry.js` + 4 modul slide: menerapkan *Open/Closed Principle* (menambah slide baru cukup lewat `registry.register(id, fn)`).

---

## 5. Bukti Pengujian Otomatis & Keamanan (*Zero-Trust QA*)

Cara menjalankan ulang seluruh verifikasi deterministik (reproduksibilitas):

```bash
node --test tests/core.test.js
```

| Lapisan Pengujian | Alat / Berkas | Yang Dibuktikan Secara Otomatis |
| :--- | :--- | :--- |
| **Unit Test Logika Murni** | `tests/core.test.js` (`node:test`) | Anti-XSS (`escapeHtml`), ranking polling immutable, validasi Q&A + honeypot, urutan operator `order_no`, SUS Brooke (1996), telemetri `p50`/`p95`, sanitasi CSV `CWE-1236`, anonimizer PII, `MeasuredDataAdapter`, dan timer durasi slide (normal/kuning/merah). |
| **Kontrak Integrasi Mock Fetch** | `tests/core.test.js` (`AppsScriptAdapter`) | Header CORS-safe `text/plain;charset=utf-8`, penyaringan `email_privat`, paritas payload `grade`/`label` SUS antara mock & `backend/Code.gs`, serta penolakan HTTP `500`. |
| **Ekstensibilitas (*Open/Closed*)** | `tests/core.test.js` (`SlideRendererRegistry`) | Merender seluruh 17 slide valid & membuktikan penambahan **Slide 18** tanpa mengubah `DeckController`. |
| **Pagar Arsitektur (*Clean-Code Guard*)** | `tests/core.test.js` | Seluruh berkas JS logika (termasuk `presentationTimer.js`) otomatis gagal uji bila melebihi `550` baris. |
| **Sintaks & Sinkronisasi Cache** | `node --check`, `vm.Script`, & tes `?v=` | Seluruh file JS & `backend/Code.gs` bebas error sintaks, serta seluruh tautan CSS/JS di `index.html` memakai query *cache-buster* sinkron. |
| **Uji Browser Nyata (E2E Visual)** | Headless Chrome CDP + server `no-store` | Memastikan nol error konsol/HTTP, tata letak desktop & smartphone rapi, modal UML 3-tab/C4 berfungsi, timer berjalan lintas halaman, dan tombol kembali dari kamus Kata Kunci akurat. |
| **Kontrol Keamanan Backend** | `backend/Code.gs` | Verifikasi PIN dari `PropertiesService` sebelum `LockService`, sanitasi formula sheet, *allowlist* `VALID_POLLS` & `VALID_TOPICS`, dan email balasan hanya dikirim sadar per penanya. |

---

## 6. Keterbatasan Jujur (Batas Klaim Ilmiah)

1. Angka perbandingan `RuleBasedPredictor` vs `RandomForestPredictor` vs `LocalLLMHybridPredictor` pada **Slide 06** serta tabel skenario **`perf_rps_p95`** merupakan **angka ilustrasi** untuk menjelaskan prinsip perbandingan setara (*apple-to-apple*), bukan hasil eksperimen toko tertentu.
2. Pada **Mode Demo Lokal**, latensi `p50`/`p95` merekam kecepatan `localStorage` di browser pengguna (sub-milidetik). Untuk benchmark jaringan nyata, portal harus dihubungkan ke URL Google Apps Script `/exec` produksi terlebih dahulu.
3. Daftar `VALID_POLLS` dan `VALID_TOPICS` di `backend/Code.gs` sengaja dikunci sebagai *allowlist* keamanan server (perlu sinkronisasi manual bila topik di `src/config.js` diubah).
4. `client_token` dicatat untuk pembersihan duplikasi pasca-survei; penolakan submit ganda keras belum diberlakukan otomatis di server.
5. `JSON Paket Riset` memuat ringkasan agregat `sus_summary`; data mentah 10 nilai Likert per responden dapat diekspor langsung dari tab `Evaluasi_SUS` Google Sheet.
