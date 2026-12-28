# Panduan Upload & Produksi Media Cerita di NotebookLM

Panduan singkat ini menjelaskan cara mengubah paket materi di folder `notebooklm_handoff/` menjadi **Slide Bercerita (Video Overview / Slide Deck / Audio Overview)** dan **Komik Edukatif (6 Halaman)** untuk kemudian disematkan ke tab **Media Cerita** portal Kuliah Tamu UNUHA 2026.

---

## 1. Isi Paket (Sudah Disiapkan & Bebas Data Pribadi)

| Berkas | Fungsi |
| :--- | :--- |
| `NOTEBOOKLM_SOURCE_UNUHA_2026.md` | Sumber narasi utama 17 slide (4 babak, angka ilustrasi diberi label jelas, rujukan resmi lengkap). |
| `SERIES_CHARACTER_BIBLE.md` | Anchor Token karakter tetap (`Pak Rakhmat`, `Raka`, `Nadia`), aturan pakaian berkerah penuh, palet warna, & ruang kosong stempel logo. |
| `PROMPT_SLIDE_BERCERITA_NOTEBOOKLM.txt` | Prompt siap tempel untuk **Video Overview** (+ varian opsional **Slide Deck** & **Audio Overview**). |
| `PROMPT_KOMIK_NOTEBOOKLM.txt` | Prompt siap tempel untuk **Comic / Multi-Panel Visual** 6 halaman (`16:9`). |

---

## 2. Langkah Membuat Slide Bercerita (Video Overview) di NotebookLM

1. Buka https://notebooklm.google.com dan buat notebook baru, misalnya: **`Kuliah Tamu UNUHA 2026 — Smart Research, Clean Software`**.
2. Unggah **hanya** berkas `NOTEBOOKLM_SOURCE_UNUHA_2026.md` ke panel **Sources**. *(Pastikan `SERIES_CHARACTER_BIBLE.md` tidak dicentang saat membuat Video Overview agar narasi tidak membahas deskripsi pakaian karakter.)*
3. Pada panel **Studio**, pilih **Video Overview** (atau **Slide Deck** / **Audio Overview** bila ingin tambahan format), klik ikon **Customize / Edit**.
4. Salin seluruh isi bagian utama `PROMPT_SLIDE_BERCERITA_NOTEBOOKLM.txt` lalu tempel ke kolom fokus/arahan, kemudian klik **Generate**.
5. Unduh hasil video (`.mp4`) atau dek PDF/gambar bila sudah ditinjau dan sesuai.

---

## 3. Langkah Membuat Komik Edukatif (6 Halaman) di NotebookLM

1. Di notebook yang sama, tambahkan sumber kedua: **`SERIES_CHARACTER_BIBLE.md`**.
2. Pastikan **keduanya dicentang**: `NOTEBOOKLM_SOURCE_UNUHA_2026.md` + `SERIES_CHARACTER_BIBLE.md`.
3. Pada fitur pembuatan visual / komik / slide bergambar NotebookLM (atau *Image/Slide Studio* yang tersedia pada akun Anda), pilih mode rasio **16:9** dan tempel isi `PROMPT_KOMIK_NOTEBOOKLM.txt`.
4. Bila salah satu halaman komik perlu diperbaiki (misalnya teks balon dialog kurang tajam atau karakter berubah), **revisi halaman tersebut saja** — jangan membuat ulang seluruh 6 halaman sekaligus.

---

## 4. Opsional: Stempel Logo Resmi Kampus Secara Lokal

Karena prompt secara sengaja meminta NotebookLM **tidak menggambar ulang logo kampus**, Anda dapat menambahkan stempel logo resmi **Universitas Teknokrat Indonesia** (`assets/brand/logo-uti.png`) dan **Universitas Nurul Huda** (`assets/brand/logo-unuha.png`) di pojok kanan atas yang dikosongkan menggunakan perkakas lokal *Media Studio* (opsional, khusus pada komputer lokal penyusun — cek subperintah bantuan melalui `doctor` atau `--help` pada `media_studio_cli.py`).

---

## 5. Penyimpanan Hasil untuk Disematkan ke Portal

Setelah file selesai ditinjau dan siap ditampilkan pada tab **Media Cerita** (`#section-media`):
- Simpan video **Slide Bercerita** ke `assets/media/slide-bercerita-unuha-2026.mp4` (atau simpan tautan unlisted YouTube/Google Drive bila ukuran file terlalu besar untuk GitHub Pages).
- Simpan halaman komik ke `assets/media/komik/` (`halaman-01.png` s.d. `halaman-06.png`, atau PDF `komik-unuha-2026.pdf`).
- Opsional: simpan audio **Podcast** ke `assets/media/podcast-unuha-2026.mp3`.

Setelah aset tersedia, beri tahu asisten agar tab **Media Cerita** diaktifkan menjadi pemutar video/audio dan galeri komik interaktif.
