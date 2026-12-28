# Audit Jujur: *Smart Research*, *Clean Software*, & *Clean Code* — Portal Kuliah Tamu UNUHA 2026

> **Status:** **`v2.5` — SELESAI & DITERAPKAN KE MENU BEDAH ARSITEKTUR (`#section-architecture`)**  
> **Waktu Audit Awal (`v1.14`):** `2026-12-28 00:30 WIB`  
> **Waktu Audit Terkini (`v2.5`):** `2026-12-28 05:25 WIB`  
> **Metode:** Pengukuran statis deterministik seluruh berkas proyek + `node --test` (`20/20`) + `vm.Script` (`Code.gs`) + headless Chrome CDP + audit independen `global-living-auditor`.

---

## 1. Perbandingan Skor Jujur: Sebelum (`v1.14`) vs Saat Ini (`v2.5`)

| Dimensi | Skor `v1.14` | Skor `v2.5` | Bukti Faktual Utama |
| :--- | :---: | :---: | :--- |
| **Clean Software** *(Arsitektur & Keamanan)* | `8,0 / 10` | **9,4 / 10** | `Adapter`, `Decorator` (`MeasuredDataAdapter`), `Factory`, `Open/Closed Registry`, anti-XSS (`0` `eval`/`document.write`), CWE-1236 ganda (klien & server), PII firewall, PIN di `PropertiesService`, & kontrak API/ERD 100% sinkron. |
| **Clean Code** *(Kualitas Baris & Fungsi)* | `7,2 / 10` | **9,4 / 10** | **19** berkas JS logika non-data seluruhnya **`<= 550` baris** (dijaga tes otomatis **#20**); `doPost()` **23 baris**; 0 *dead code* (`escPrompt`, `#activeTab`, `s14Mode` dibersihkan); **0 drift dua arah** Kata Kunci ↔ Slide. |
| **Smart Research** *(Instrumentasi Riset Nyata)* | `6,8 / 10` | **9,2 / 10** | 5 polling + `other_text`, Q&A bernomor urut, **SUS 10 Butir (Brooke, 1996)** aktif + tab `Evaluasi_SUS`, **`MeasuredDataAdapter`** (`p50`/`p95`/`errorRate`), & 3 ekspor anonim CSV/JSON anti-CWE-1236. |
| **Learnability & UX Presentasi** | `9,0 / 10` | **9,6 / 10** | Timer presentasi 80 menit lintas halaman (kuning/merah/stop kotak merah), laser panah merah di slide & modal, **16 modal contoh**, **67 Kata Kunci** (Pola Kasir v4 + `Kembali ke Slide`), Zoom **Berdampingan**, & jalan offline `file://`. |
| **Template Reusability** | `6,5 / 10` | **9,1 / 10** | `[data-cfg]` + `speakerPhoto`, `styles/tokens.css`, `SlideRendererRegistry`, & *Script Properties* email backend. *(Catatan jujur: `VALID_POLLS`/`VALID_TOPICS` di `Code.gs` wajib disamakan manual.)* |

---

## 2. Perbandingan Metrik Kode Aktual (`v1.14` → `v2.5`)

| Indikator Terukur | `v1.14` (Sebelum) | `v2.5` (Terkini) | Dampak |
| :--- | :---: | :---: | :--- |
| Berkas `src/services/deckController.js` | `1.392` baris | **`524` baris** | **−62,4%** *(dipecah ke 4 modul slide + `ZoomView`)* |
| Berkas `src/services/portalController.js` | `870` baris | **`522` baris** | **−40,0%** *(dipecah ke 5 view komponen)* |
| Fungsi `doPost()` di `backend/Code.gs` | `271` baris | **`23` baris** | **−91,5%** *(handler per aksi + `Evaluasi_SUS`)* |
| Berkas `styles.css` monolitik | `1.764` baris | **4 modul CSS** | `tokens` (`170`), `portal` (`~434`), `search` (`231`), `deck` (`1.277`) |
| Berkas JS logika (non-data) | Monolitik | **19 modul `<= 550` baris** | Dijaga otomatis oleh Unit Test #20 |
| Unit test otomatis (`node --test`) | `10` tes | **`20` tes** | Termasuk mock `fetch`, *Open/Closed*, & sync 2 arah Kata Kunci |
| Kata Kunci / Modal Contoh | `61` / `8` modal | **`67` / `16` modal** | **`0` orphan, `0` tautan putus, `0` drift 2 arah** |

---

## 3. Batas Kejujuran Ilmiah & Arsitektur (*No Fake Metrics*)

1. **Angka Ilustrasi Materi:** Angka perbandingan `IPredictor` pada Slide 06 dan tabel optimasi `perf_rps_p95` adalah ilustrasi konsep, bukan hasil uji lapangan toko tertentu.
2. **Latensi Mode Demo:** Pada `LocalDemoAdapter`, `p50`/`p95` mengukur kecepatan `localStorage` browser (sub-ms), bukan latensi jaringan server produksi.
3. **Allowlist Server Manual:** `VALID_POLLS` dan `VALID_TOPICS` di `backend/Code.gs` sengaja ditulis eksplisit sebagai pagar keamanan server — wajib diselaraskan manual saat topik polling diubah.
4. **Deduplikasi `client_token`:** Token dicatat pada `Polling_Votes` dan `Evaluasi_SUS` untuk pembersihan pasca-survei (penolakan duplikat otomatis belum diaktifkan di server).
5. **Granularitas Ekspor SUS:** `JSON Paket Riset` berisi ringkasan agregat (`sus_summary`); data mentah 10 nilai Likert per responden tersedia langsung di tab `Evaluasi_SUS` Google Sheet.
