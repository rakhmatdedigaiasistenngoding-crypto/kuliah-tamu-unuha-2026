# UI_RULES.md — Portal & Dek Slide Kuliah Tamu UNUHA 2026

> **Acuan Global:** `KB-GLOBAL-UI-001` (`ui-design-system-and-art-direction-matrix.md`)  
> **Disusun Menggunakan:** `impeccable` (Mode `Persuade` & `Read` + *Craft Floor*) & `ui-ux-pro-max --design-system` (`variance: 5`, `motion: 3`, `density: 4`)  
> **Status Dokumen:** `APPROVED — DITERAPKAN DI v1.11 (2026-12-26 12:50 WIB)`

---

## 1. Identitas Proyek & Kontrak Arsitektur UI

| Atribut | Nilai |
| :--- | :--- |
| **Mode Proyek** | `greenfield` (Portal Web Statis + Dek Presentasi 17 Slide, kompatibel offline `file://` & GitHub Pages) |
| **Stack CSS Aktif** | HTML5 + CSS Variables murni *(tanpa Tailwind/Bootstrap/build step agar ramah code review mahasiswa)* |
| **Domain & Art Direction** | **Distinct Editorial — Academic Guest Lecture** *(Minimalism & Swiss Editorial Grid × identitas resmi Universitas Teknokrat Indonesia & Universitas Nurul Huda)* |
| **Mode Permukaan (`impeccable`)** | **`Persuade`:** Beranda Portal (Masthead, Editorial Hero, Action Dock) & Slide 01 Cover<br>**`Read`:** Tab `Polling`, `Tanya & Q&A`, `Daftar Pustaka`, `Kata Kunci`, `Bedah Arsitektur`, `Media Cerita`, & Slide 02–17 |
| **Acuan Dial `ui-ux-pro-max`** | `Variance: 5/10` (Balanced/Modern) • `Motion: 3/10` (Subtle) • `Density: 4/10` (Standard Editorial) |

---

## 2. Prinsip Komposisi & Hierarki Visual (`Persuade` vs `Read`)

### A. Permukaan `Persuade` (Beranda & Slide 01 Cover)
- Tawaran kuliah tamu dan aksi utama (mulai presentasi, isi polling, kirim Q&A, kontak resmi & repo GitHub) harus terbaca dan siap diklik dalam satu pandangan tanpa poster dekoratif kosong.
- Identitas kedua kampus ditampilkan setara, lengkap (**Universitas Teknokrat Indonesia** × **Universitas Nurul Huda**), dengan logo terpisah berdampingan (`38px` desktop / `28px` mobile).
- Siluet Gedung Ikonik Teknokrat diperlakukan sebagai tekstur arsitektural halus (`opacity <= 0.16`, `pointer-events: none`), **tidak boleh** mengganggu keterbacaan teks.

### B. Permukaan `Read` (Tab Konten & Slide 02–17)
- Kolom baca utama dijaga tenang: ukuran teks `15–16px`, `line-height: 1.55`, lebar baca ideal `65–75ch`, tanpa tekstur ramai atau gradasi mencolok di belakang paragraf.
- Navigasi dan penunjuk posisi (*wayfinding*: tab aktif, badge episode, nomor halaman, tombol **`← Kembali ke Slide`**) selalu jelas dan tidak menuntut pengguna menebak alur.
- Font *monospace* **khusus** untuk kode sumber, nomor baris, metrik angka, dan ID — bukan untuk teks judul/narasi umum.

### C. Kontrak Dek Presentasi `16:9` (Pelajaran `ERR-004`)
- **Desktop & Split-Pane (`> 768px`):** Wajib memakai kanvas logis tetap **`1280 × 720 px`** di dalam `#deckStageShell` dengan penskalaan otomatis `ResizeObserver` (`transform: scale(s)`). Dilarang memakai `px` kaku tanpa skala.
- **Smartphone (`<= 768px`):** Skala kanvas dinonaktifkan (`transform: none`) dan beralih ke tumpukan vertikal 1 kolom agar teks tetap nyaman dibaca tanpa *pinch-zoom*.
- **Verifikasi wajib sebelum rilis:** Matriks **18 state (17 slide + Slide 03 Step 0/1) × 6 viewport** termasuk `1024×600` dan `900×540` dengan asersi *zero clipping*, *zero collision* terhadap strip `Kata Kunci:`, dan *zero horizontal overflow*.

---

## 3. Token Warna Resmi (Solid Matte Editorial, WCAG AA)

> *Prinsip Editorial:* Utamakan permukaan warna solid *matte* dan *tonal tint* halus dengan garis batas tegas (`1px solid var(--border)`). Identitas institusi (**Teknokrat Crimson**, **Academic Gold**, **UNUHA Emerald**) menjadi karakter unik situs ini — bukan gradasi ungu/biru generik AI.

### A. Light Mode (Default — *Warm Editorial Paper*)
| Token | Nilai | Fungsi & Catatan Kontras |
| :--- | :--- | :--- |
| `--bg` | `#f6f2f2` | Latar luar portal (*warm paper*) |
| `--bg-soft` | `#efe9ea` | Area latar sekunder / zoom modal |
| `--slide-bg` | `#fffdfb` | Kanvas kertas slide |
| `--surface` | `#ffffff` | Permukaan kartu utama |
| `--surface-2` | `#faf6f6` | Area kontras lembut / hasil polling |
| `--border` | `#e2d5d7` | Garis pemisah tipis |
| `--border-strong` | `#c8b2b5` | Garis aktif / penegas |
| `--text` | `#1c1315` | Tinta utama (kontras > 14:1) |
| `--text-soft` | `#4a3a3d` | Teks sekunder bacaan (≥ 9:1) |
| `--muted` | `#6f5b5f` | Caption & sitasi (≥ 5.4:1) |
| `--crimson` / `--crimson-dark` | `#a6192e` / `#7a0e1c` | Identitas primer UTI & tombol utama |
| `--crimson-text` | `#a6192e` | Teks aksen primer di latar terang |
| `--gold` / `--gold-bright` | `#8a5a00` / `#eab308` | `--gold` untuk teks AA; `--gold-bright` khusus garis/aksen |
| `--emerald` | `#047857` | Identitas mitra UNUHA & status `success` / `CLEAN CODE` |
| `--rose` | `#be123c` | Status `danger` / `BUKAN CLEAN CODE` |
| `--sky` | `#1d4ed8` | Status `info` / aksen netral |
| `--code-bg` / `--code-bar` / `--code-text` | `#161114` / `#23191d` / `#f3ecee` | Blok kode kontras tinggi |

### B. Dark Mode (`html[data-theme="dark"]` — *Deep Editorial Ink*)
| Token | Nilai | Fungsi |
| :--- | :--- | :--- |
| `--bg` / `--bg-soft` | `#120a0c` / `#180d10` | Latar luar mode gelap |
| `--slide-bg` | `#180d11` | Kanvas slide gelap |
| `--surface` / `--surface-2` | `#1e1115` / `#28171c` | Permukaan kartu |
| `--border` / `--border-strong` | `rgba(244,196,204,0.14)` / `rgba(244,196,204,0.28)` | Garis batas halus |
| `--text` / `--text-soft` / `--muted` | `#f8f1f2` / `#dfd0d3` / `#b0989d` | Tinta terbaca WCAG AA |
| `--crimson` / `--crimson-text` | `#e11d48` / `#fb7185` | Aksen primer mode gelap |
| `--gold` / `--gold-bright` | `#fbbf24` / `#fde047` | Aksen emas mode gelap |
| `--emerald` / `--rose` / `--sky` | `#34d399` / `#fb7185` / `#60a5fa` | Status semantik mode gelap |

### C. Aturan Pemakaian Gradasi
- **Diperbolehkan terbatas:** Pita tipis penanda atas (`4–6px`) atau *tonal scrim* sangat halus pada hero/cover agar teks putih di atas Crimson tetap tinggi kontrasnya.
- **Dilarang:** Gradasi neon/ungu/biru/pelangi generik AI, *gradient text*, atau gradasi warna-warni di seluruh kartu konten.

---

## 4. Sistem Tipografi (`ui-ux-pro-max` Academic Pairing + Offline Fallback)

| Peran | Font Stack | Aturan Penggunaan |
| :--- | :--- | :--- |
| **Display & Judul Editorial** | `'Crimson Pro', Georgia, 'Times New Roman', serif` | Masthead, judul hero `h1`, judul slide `h2`, & tajuk seksi editorial. Bobot `600–700`, *tracking* `>= -0.025em`. |
| **Body, UI & Bacaan** | `'Atkinson Hyperlegible', 'Segoe UI', system-ui, sans-serif` | Paragraf bacaan, tombol, label form, navigasi, penjelasan di bawah kode, & kartu kamus kata kunci. Dirancang khusus keterbacaan tinggi lintas Zoom & proyektor. |
| **Kode, Metrik & ID** | `'JetBrains Mono', 'Cascadia Code', Consolas, monospace` | Blok kode bernomor baris, URL/DOI, tag nama file, `order_no`, serta metrik. Wajib **`font-variant-numeric: tabular-nums`** pada seluruh angka polling, skor, tabel metrik, & counter slide. |

- **Ritme Vertikal:** Selalu berikan ruang atas heading lebih besar daripada ruang bawahnya agar kelompok informasi terbaca jelas.
- **Catatan Offline (`file://`):** Karena dek harus tetap jalan 100% offline tanpa internet, sertakan Google Fonts non-blocking (atau *fallback* sistem rapi `Georgia` & `Segoe UI`) sehingga tampilan tetap berkarakter baik saat online maupun offline.

---

## 5. Spasi, Radius, Elevasi, & Gerak (*Motion*)

- **Skala Spasi (`Density 4/10`):** Kelipatan dasar `4px` — jarak dalam grup ketat (`6–10px`), padding kartu (`16–22px`), jarak antar-seksi lega (`24–36px`).
- **Radius Tegas Editorial:** `--radius: 12px` (kartu & modal), `--radius-sm: 8px` (tombol, input, badge persegi), `999px` (pill status & chip kata kunci).
- **Elevasi Terkendali:** Gunakan bayangan ber-offset lembut (`--shadow-sm`, `--shadow-md`) + garis batas `1px`. Hindari *zero-offset colored glow* sebagai hiasan.
- **Motion (`3/10` — Subtle):** Transisi interaksi `150–240ms ease-out`; pergantian slide mobile memakai *fade-in* (`slideFadeIn`) agar tidak menimbulkan *flash* scrollbar horizontal. Wajib patuhi:
  ```css
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
  ```

---

## 6. Anti-Pola Dilarang (*Hard Bans*)

- **Dilarang** gradasi neon/ungu/biru generik AI, *gradient text*, atau *glassmorphism* buram sebagai hiasan murni.
- **Dilarang** *hardcoded hex* warna baru di luar blok token `:root` dan `html[data-theme="dark"]` (kecuali kode warna SVG diagram terkontrol yang seirama token).
- **Dilarang** memakai emoji Unicode (`🌙`, `☀️`, `✉`, `❌`, `✅`) sebagai ikon UI permanen — ganti bertahap dengan ikon SVG inline `1` *stroke* konsisten.
- **Dilarang** *nested cards* berlapis-lapis atau grid 3–4 kartu identik tanpa hierarki fokus.
- **Dilarang** membocorkan meta-instruksi gaya bahasa ke antarmuka, laporan, atau slide.
- **Dilarang** menaruh sakelar *Mode Belajar ON/OFF* di dalam layar slide presentasi.
- **Dilarang** menempelkan komentar penjelasan panjang di dalam blok kode contoh (penjelasan selalu diletakkan di kartu terpisah di bawah kode lengkap dengan nomor baris & tautan sumber klik-able).

---

## 7. State, Aksesibilitas, & Standar UX Wajib

- **4 State Data Wajib** pada komponen/form relevan (Polling, Q&A, Panel Moderator):
  - `loading` (indikator muat jelas),
  - `empty` (pesan ramah + arahan langkah lanjut),
  - `error` (pesan masalah spesifik + opsi coba lagi, tanpa *stack trace* SQL mentah),
  - `submitting/disabled` (cegah *double submit*).
- **Kontrol & Fokus:** `cursor: pointer` pada seluruh elemen interaktif, cincin fokus `:focus-visible` kontras tinggi (untuk navigasi keyboard & Zoom), dan seluruh area tautan URL polos/klik-able.
- **Responsif:** Nol overflow horizontal mulai **`360px` / `375px`** sampai **`1440px+`**, plus pemeriksaan wajib `1024×600` dan `900×540`.
- **Tombol Melayang `#btnBackToTop`:** Posisi `fixed` kanan bawah, muncul saat scroll `> 160px`, disembunyikan saat `body.deck-active` dan saat cetak (`.no-print`).
- **Cetak / PDF:** Sertakan `@page { @bottom-right { content: "Halaman " counter(page) " / " counter(pages); } }` dan sembunyikan chrome navigasi via `.no-print`.
- **Standar Fitur Pencarian (Pola Kasir v4 — diterapkan di `#section-keywords`):** Kotak pencarian real-time (`Enter` = berikutnya, `Shift+Enter` = sebelumnya, `Esc` = reset) + filter kategori + lencana hasil (`X / Y kata kunci`) + bilah navigasi kecocokan dinamis (`#kwSearchNavBar`: `M / N kecocokan`, `▲ Sebelumnya`, `▼ Berikutnya`, `Reset`) + pil kecocokan per kartu (`.card-match-pill`) + sorotan inline anti-XSS (`mark.search-hit` kuning `#fde047` / tinta `#1c1315`, dan `mark.search-hit.is-current` crimson `#a6192e` / teks `#fef9c3` / outline `#eab308`; dark mode `#e11d48` / teks `#ffffff` / outline `#fde047`).

---

## 8. Audit Kesenjangan (*Gap List*) terhadap Implementasi `v1.10` Saat Ini

> **Catatan:** Bagian ini adalah daftar kerja terukur untuk iterasi pemolesan **setelah Anda menyetujui `UI_RULES.md` ini**. Belum ada berkas web (`index.html`, `styles.css`, `src/*.js`) yang diubah pada tahap penyusunan aturan ini.

### Sudah Patuh di `v1.10`
- Struktur stack CSS Variables murni tanpa framework berat (`greenfield`, offline-ready).
- Palet khas institusi (Crimson + Gold + Emerald) dengan Light & Dark mode WCAG AA.
- Kanvas skala proporsional `1280×720` (`ResizeObserver`) + mode gulir vertikal mobile `<= 768px`.
- Header dual-logo terpisah berdampingan (`38px`) tanpa teks ganda; `.home-action-dock` mandiri di bawah hero; `#btnBackToTop` & `.no-print`.
- Blok kode bernomor baris, label verdict tegas, penjelasan di bawah kode, seluruh `.s-cite` klik-able, serta halaman **`Kata Kunci`** terhubung.

### Backlog Pemolesan Editorial (`v1.11` — Selesai Diterapkan)
1. [x] **Tipografi Akademik (`ui-ux-pro-max`):** Pasang pasangan **`Crimson Pro`** (display/judul) + **`Atkinson Hyperlegible`** (body/UI) dengan fallback offline `Georgia` / `Segoe UI`, serta terapkan `tabular-nums` pada angka polling, counter slide, nomor urut Q&A, dan metrik Slide 06/07.
2. [x] **Ikonografi SVG Konsisten:** Ganti emoji Unicode UI (`🌙`, `☀️`, `✉`, `❌`, `✅`) pada header, dock aksi, dan modal contoh riset menjadi ikon SVG inline monoline konsisten.
3. [x] **Penyederhanaan Permukaan *Matte* Editorial:** Kurangi ketergantungan pada gradasi latar hero/pilar menjadi warna solid *matte* berwibawa dengan batas tegas tipis (`1px`) dan aksen garis emas terukur, serta hapus *glass* dekoratif yang tidak perlu.
4. [x] **Higiene CSS & Aksesibilitas Gerak:** Tambahkan blok `@media (prefers-reduced-motion: reduce)`, perjelas `:focus-visible` global dari token, dan bersihkan dead CSS `.hero-actions` / `.hero .btn-*` serta selaraskan `speakerAffiliationShort` di `src/config.js` agar memuat kata `Prodi`.
5. [x] **Polish Header Mobile `360px`:** Rapikan karakter pemisah `×` yang menggantung di ujung baris pertama mobile (`display: none` & *stack* rapi di `<= 600px`) dan pangkas tinggi *sticky* header mobile (`position: static` + nav 1 baris scroll horizontal).
