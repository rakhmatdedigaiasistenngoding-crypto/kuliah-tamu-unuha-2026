# Sumber Materi Kuliah Tamu: Smart Research, Clean Software

**Judul Resmi:** Smart Research, Clean Software: Mengubah Proyek Kuliah Menjadi Riset Publikasi & Produk Nyata
**Penyelenggara:** Program Studi Informatika, Fakultas Sains dan Teknologi — Universitas Nurul Huda (OKU Timur, Sumatera Selatan)
**Narasumber:** Rakhmat Dedi G, M.Kom — Program Studi Informatika, FTIK — Universitas Teknokrat Indonesia (Bandar Lampung, Lampung)
**Jadwal:** Rabu, 30 Desember 2026 | 13.30 WIB | Daring via Zoom Meet
**Struktur Materi:** 17 Slide (4 Babak Utama, Estimasi 80 Menit)

> Catatan kejujuran data: seluruh angka pada simulasi `IPredictor` (Slide 06) serta perbandingan optimasi backend merupakan **angka ilustrasi konsep** untuk menjelaskan cara merancang pengujian yang setara (*apple-to-apple*). Seluruh kutipan industri dan literatur akademik menggunakan sumber publik terverifikasi pada Daftar Pustaka di bagian akhir dokumen ini.

---

## Babak 1 — Pembuka (Slide 01–03)

### Slide 01 — Cover Resmi
Pertemuan kuliah tamu ini menjembatani kesenjangan antara kebiasaan membuat tugas pemrograman di perkuliahan dengan standar riset publikasi ilmiah sekaligus pengembangan perangkat lunak di dunia nyata.

### Slide 02 — Rekap 5 Polling Pra-Acara
Sebelum acara dimulai, peserta mengisi 5 polling untuk memetakan kondisi kelas:
1. Bahasa pemrograman yang paling sering dipakai dalam tugas maupun proyek.
2. Sumber informasi, ide, atau data utama saat membangun proyek kuliah (soal/modul dari dosen, mencari artikel/tutorial di internet, bertanya ke AI, observasi/wawancara narasumber langsung, atau modifikasi proyek lama/repositori publik).
3. Kendala terbesar saat membangun aplikasi di perkuliahan (belum benar-benar menguasai bahasa pemrograman, bingung mulai dari mana, minim informasi atau kurang memahami permasalahannya, tidak ada contoh proyek mirip, sering mentok saat memperbaiki error/bug, kode makin menumpuk & susah dibagi saat kerja tim, bingung mengubah aplikasi menjadi bahan skripsi/riset, atau lainnya).
4. Kebiasaan menggunakan kecerdasan buatan (AI) saat mengerjakan kode (belum memakai AI, minta buatkan kode penuh lalu langsung dipakai, asisten terarah per modul atau per bagian, hingga hanya untuk mencari error/memahami konsep).
5. **Tujuan utama proyek kuliah Anda** (asal selesai untuk nilai mata kuliah, jadi produk nyata/portofolio kerja, jadi skripsi/publikasi jurnal, atau keduanya — terhubung ke Slide 07 *Build Once, Harvest Thrice*).

### Slide 03 — Peta 3 Lapis: Research → Software → Code
Banyak proyek mahasiswa berhenti tepat saat nilai keluar karena dua pola lama:
1. Sulit berkembang menjadi produk nyata: perubahan kecil di satu modul memicu kerusakan berantai pada fitur lain.
2. Sulit diangkat menjadi riset ilmiah: logika bisnis, query database, dan tampilan antarmuka menyatu sehingga tidak ada variabel uji yang bersih dan terukur.

Solusinya adalah urutan berpikir **3 Lapis** (riset mendahului arsitektur, arsitektur mendahului kerapian kode):
1. **Smart Research (Tujuan & Bukti):** Merumuskan masalah nyata dari pengguna, menetapkan pertanyaan riset, serta menyiapkan instrumen pengukuran berbasis bukti (*empiris*).
   - *Tujuan:* Memastikan aplikasi menyelesaikan persoalan nyata dan dapat diuji ulang.
   - *Goal:* Satu proyek dapat menjadi bahan skripsi, prosiding, maupun artikel ilmiah terukur.
2. **Clean Software (Arsitektur & Batas Sistem):** Memisahkan tanggung jawab antar-lapisan agar sistem aman, mudah dirawat, dan siap dipakai masyarakat.
   - *Tujuan:* Mencegah perubahan satu layanan merusak keseluruhan aplikasi.
   - *Goal:* Aplikasi siap diserahkan ke mitra atau dikembangkan lintas tim.
3. **Clean Code (Kualitas Implementasi):** Menulis kelas, fungsi, dan validasi yang jelas, terjaga aturannya, serta mudah diuji otomatis.
   - *Tujuan:* Mengurangi bug tersembunyi dan mempercepat perbaikan kode.
   - *Goal:* Setiap aturan bisnis utama dapat diuji secara terpisah tanpa harus menyalakan server penuh.

---

## Babak 2 — Smart Research (Slide 04–08)

### Slide 04 — Riset Dimulai dari Masalah Nyata (Product Discovery 2 Lapis)
Proyek riset yang kuat tidak dimulai dari menebak fitur atau langsung membuka editor kode. Ada dua lapis pencarian fakta (*Product Discovery*):
- **Lapis 1 (Observasi & Wawancara):** Mengamati alur kerja mitra secara langsung (misalnya UMKM, sekolah, atau klinik) dan mewawancarai pelaku lapangan untuk menemukan hambatan berulang.
- **Lapis 2 (Rumusan Masalah & Pertanyaan Riset):** Mengubah temuan lapangan menjadi pertanyaan riset spesifik yang punya target ukur jelas, bukan sekadar kalimat "membuat sistem berbasis web".

### Slide 05 — Merancang Sebelum Ngoding: UML, ERD, C4 Model, & Mermaid
Merancang bukan berarti membuat dokumen tebal yang tidak pernah dibaca (*Big Design Up Front*). Fokusnya adalah menggambar batas sistem dan alur kritis secukupnya sebelum menulis kode:
- **UML (Unified Modeling Language):** Memetakan peran aktor (*Use Case Diagram*), urutan pesan antar-komponen (*Sequence Diagram*), dan kontrak kelas (*Class Diagram*).
- **ERD (Entity-Relationship Diagram):** Memastikan relasi tabel, kunci utama (*PK*), kunci asing (*FK*), dan pemisahan data privasi jelas sejak awal.
- **C4 Model (Simon Brown):** Peta arsitektur bertingkat seperti zoom kamera — mulai dari **C1 Context** (pengguna & sistem luar), **C2 Container** (web, API, database), **C3 Component** (modul layanan internal), hingga **C4 Code** (kelas dan kontrak antarmuka penting).
- **Mermaid (*Diagram-as-Code*):** Menulis diagram berbasis teks langsung di `README.md` agar selalu ikut terversi di Git dan mudah diperbarui saat rancangan berubah.

### Slide 06 — IMRaD & Simulasi Pluggable Research Core
Agar bagian eksperimen dan hasil (*IMRaD: Introduction, Methods, Results, and Discussion*) mudah diuji secara adil, pisahkan mesin algoritma ke balik satu kontrak antarmuka (*interface*) yang seragam.

Contoh ilustrasi kontrak `IPredictor`:
- Tiga implementasi dapat bertukar tempat tanpa mengubah kode antarmuka maupun database:
  1. `RuleBasedPredictor` (aturan manual sebagai *baseline*): **ilustrasi** akurasi `71,4%`, F1-Score `0,69`, latensi `4 ms`, RAM `12 MB`.
  2. `RandomForestPredictor` (*machine learning* klasik): **ilustrasi** akurasi `86,2%`, F1-Score `0,84`, latensi `38 ms`, RAM `145 MB`.
  3. `LocalLLMHybridPredictor` (AI hybrid dengan *fallback*): **ilustrasi** akurasi `89,7%`, F1-Score `0,88`, latensi `420 ms`, RAM `1.800 MB`.
- Pesan inti: karena kontrak dan sampel ujinya sama (*apple-to-apple*), seluruh model dapat dibandingkan secara objektif dan hasilnya siap menjadi tabel evaluasi pada Bab IV skripsi atau jurnal.

### Slide 07 — Build Once, Harvest Thrice & 4 Metrik Valid
Dengan arsitektur bersih, satu kali membangun sistem menghasilkan tiga luaran sekaligus (**Build Once, Harvest Thrice**):
1. **Produk / Portofolio:** Repositori rapi, demo berjalan, siap dipakai mitra.
2. **Skripsi / Tugas Akhir:** Eksperimen lanjutan tanpa membangun ulang dari nol.
3. **Artikel SINTA / Prosiding:** Kontribusi terfokus dengan data bukti nyata (*empiris*).

Naik kelas dari pengujian sekadar "tombol simpan berhasil" menuju 4 metrik evaluasi yang diakui dunia ilmiah:
1. **AI & Machine Learning:** Akurasi, *F1-Score*, *RMSE*, latensi (`ms`), dan kebutuhan sumber daya antar-model.
2. **Software Quality (ISO/IEC 25010:2023):** *Maintainability* — kompleksitas percabangan (*cyclomatic complexity*), keterikatan modul (*coupling*), serta cakupan tes pasca-perapian kode (*refactoring*).
3. **Performa Backend:** Kapasitas (*throughput* / `RPS`) dan waktu respons persentil (`p50` median & `p95` beban puncak) sebelum serta sesudah optimasi.
4. **Validasi Pengguna (SUS — Brooke, 1996):** *System Usability Scale*, kuesioner standar 10 butir berskala skor `0–100` pada pengguna nyata.

### Slide 08 — 3 Pagar Emas Etika Riset di Era AI
1. **01 — No Fake Metrics:** Semua angka akurasi, latensi, maupun skor kuesioner wajib berasal dari eksekusi nyata lengkap dengan log mentah yang tersimpan.
2. **02 — No Hallucinated Citations:** Verifikasi langsung judul, penulis, tahun, dan DOI setiap referensi. Jangan menyalin daftar pustaka buatan AI tanpa membuka sumber aslinya.
3. **03 — Reproducible Repository:** Pisahkan rahasia ke `.env`, ganti data sensitif masyarakat dengan data anonim/sintetis, dan sediakan panduan menjalankan ulang eksperimen.

---

## Babak 3 — Clean Software (Slide 09–12)

### Slide 09 — Bukti Aplikasi Populer & Tren Bahasa 2025–2026
Prinsip desain modular dan pola PBO tidak hanya hidup di buku kuliah, melainkan dipakai di aplikasi sehari-hari berskala besar:
- **WhatsApp:** Memisahkan mesin enkripsi dan antrean pengiriman pesan (*Observer / Event*) dari layar obrolan.
- **Gojek:** Menggunakan kontrak *Strategy* & *Adapter* untuk banyak layanan (transportasi, makanan, pembayaran) dengan alur inti serupa.
- **Spotify / YouTube:** Memisahkan pemutar media dari mesin rekomendasi sehingga algoritma dapat diganti tanpa mengganggu pemutaran.
- **Mobile Legends / Unity Game:** Memakai komposisi *Entity-Component* daripada pewarisan kelas dalam (*Fragile Base Class* — Mikhajlov & Sekerinski, 1998).

Tren bahasa pemrograman (Stack Overflow Developer Survey 2025):
- JavaScript (`66,0%`), Python (`57,9%`), TypeScript (`43,6%`), Java (`29,4%`), C# (`27,8%`), PHP (`18,9%`), Go (`16,4%`), dan Rust (`14,8%`, sekitar `72%` *admired*).
- GitHub Octoverse 2025–2026 mencatat pergeseran kuat ke TypeScript dan bahasa bertipe statis di era AI karena kontrak tipe membantu mencegah bug lebih dini.

### Slide 10 — Arsitektur Clean Software & Multi-Paradigma
Perangkat lunak industri modern jarang murni satu paradigma. Tiga pilar utamanya adalah:
1. **Pisahkan Peran (*Separation of Concerns*):** Bagi sistem ke **3 Lapisan Bersih** — *Antarmuka/UI* (hanya menampilkan & menerima input), *Logika Bisnis* (aturan dan perhitungan murni), serta *Akses Data/Layanan* (database, payment gateway, notifikasi).
2. **Utamakan Komposisi dibanding Pewarisan Dalam (*Composition over Inheritance*):** Rakit kemampuan lewat kontrak *interface* kecil agar mudah ditukar saat kebutuhan berubah.
3. **Gabungkan Paradigma (*Functional Core, Imperative Shell* — Bernhardt, 2012):** Letakkan perhitungan kritis pada fungsi murni yang deterministik, sementara urusan HTTP, SQL, dan API eksternal berada di cangkang luar (*shell*).

### Slide 11 — Syarat Produk Benar-Benar Dipakai Masyarakat
Kode rapi saja belum cukup untuk dipakai di UMKM, sekolah, klinik, maupun desa. Empat syarat lapangan wajib dipenuhi:
1. **Keamanan & Privasi Dasar:** Kredensial API disimpan di `.env` (bukan di dalam kode), input dibersihkan terhadap *XSS* dan injeksi formula spreadsheet (*CWE-1236*), serta data pribadi (NIK, rekam medis, email) dilindungi.
2. **Validasi Aturan Bisnis Ketat:** Cegah data mustahil (stok minus, nominal negatif, jadwal bentrok) di lapisan domain/server — bukan hanya mengandalkan atribut form HTML.
3. **Pesan Error Ramah Pengguna:** Jangan menampilkan jejak error teknis mentah (*stack trace* SQL) kepada kasir atau petugas. Tampilkan penjelasan jelas dan langkah solusi.
4. **Siap Dirawat Tim Lain:** Pisahkan domain, skema tabel DB, dan *DTO*, sertakan `README.md` instalasi lengkap, serta sediakan pencatatan log untuk melacak gangguan.

### Slide 12 — Clean Software di Era AI & Pembanding Prompt
Temuan riset industri mengenai AI dalam pengembangan perangkat lunak:
- **GitClear (2025)** menganalisis lebih dari 211 juta baris kode dan menemukan lonjakan kode salin-tempel (*copy-paste*) dari **`8,3%` menjadi `12,3%`** dibandingkan perapian (*refactoring*).
- **Google DORA (2025)** menegaskan prinsip utama: **"AI is an Amplifier, Not a Fix."** AI mempercepat tim yang disiplin arsitektur, tetapi memperbesar kekacauan pada proyek yang sejak awal tidak memiliki batas modul.

Perbandingan *Vibe Coding* (prompt asal) vs prompt berpola *Clean Software* pada 4 kasus nyata:
1. **Konfigurasi & Keamanan:** Mengambil API key dari `.env` bukan hardcoded di kode.
2. **Rumus Diskon Kasir:** Memisahkan perhitungan menjadi *pure function* tanpa query database concatenation (mencegah SQL Injection & bisa dites dalam milidetik).
3. **Notifikasi WhatsApp (Adapter Pattern):** Membungkus vendor WA di balik *interface* `Notifier` agar vendor mudah diganti dan pengujian otomatis cukup memakai `MockNotifier`.
4. **Checkout Pembayaran (Strategy Pattern):** Kontrak `PaymentGateway` memisahkan Midtrans/Xendit dari alur transaksi serta memisahkan fungsi hitung total.

---

## Babak 4 — Clean Code & Penutup (Slide 13–17)

### Slide 13 — Prinsip Clean Code, Enkapsulasi, & Anti-Pattern
Salah satu kesalahan paling umum adalah *Anemic Domain Model* (Fowler, 2003): kelas hanya berisi `getStok()` dan `setStok()` tanpa perlindungan sehingga `produk.setStok(-5)` lolos tanpa penolakan.
- **Before (Bukan Clean Code):** Setter pasif memaksa aturan validasi disalin ulang ke banyak controller.
- **After (Clean Code):** Enkapsulasi penjaga aturan — ubah setter bebas menjadi metode bermakna seperti `kurangiStok(jumlah)` yang langsung menolak jumlah tidak valid atau stok tidak mencukupi.

### Slide 14 — Bedah Kasus: Autopsi Controller Kasir Gemuk (God Controller)
Studi kasus satu fungsi *God Controller* yang mencampurkan seluruh tanggung jawab dalam ratusan hingga ribuan baris kode:
- **Before (Gaya Tugas Kuliah — 1 Controller Gemuk):** Menghitung diskon langsung dari HTTP request, menjalankan query SQL, memanggil API Midtrans dengan kunci tertulis di kode, dan mengirim pesan WhatsApp secara sinkron (jika gateway WA mati, checkout ikut gagal).
- **After (Arsitektur Bersih — 4 Peran Terpisah):**
  1. `CheckoutHandler` (*Shell*): Menerima perintah transaksi dan mengatur alur.
  2. `PricingCore` (*Pure Function*): Menghitung subtotal dan promo secara murni — mudah diuji tanpa DB/internet.
  3. `PaymentGateway` (*Adapter*): Membungkus Midtrans/Xendit dan akses repository database di balik kontrak.
  4. `OrderPaidEvent` (*Observer / Event*): Memicu pengiriman struk WhatsApp secara terpisah agar gangguan WA tidak menggagalkan pembayaran.

### Slide 15 — 4 Langkah Awal Perubahan
Mahasiswa dan tim kecil dapat mulai memperbaiki proyek lama maupun baru tanpa harus membongkar seluruh sistem sekaligus:
1. **Validasi Masalah Nyata:** Datangi 1 mitra sekitar (UMKM/sekolah/klinik) dan lakukan observasi serta wawancara sebelum membuka editor kode.
2. **Gambar 2 Diagram Inti:** Buat 1 diagram konteks/alur dan 1 diagram *Class/Sequence* ringkas dengan Mermaid di `README.md`.
3. **Pecah 1 Controller Gemuk:** Pisahkan 1 fungsi perhitungan murni dari akses DB/UI dan bungkus layanan eksternal di balik `interface`.
4. **Siapkan 1 Metrik Uji:** Gunakan standar kualitas (`ISO/IEC 25010:2023`, latensi/`RPS`, atau `SUS`) agar proyek siap menjadi portofolio dan riset.

### Slide 16 — Daftar Pustaka & Rujukan Terverifikasi
**Rujukan Modern (2023–2026):**
- Stack Overflow. (2025). *2025 Stack Overflow Developer Survey*. https://survey.stackoverflow.co/2025
- GitHub. (2025–2026). *Octoverse Report: AI leads TypeScript to #1*. https://octoverse.github.com
- GitClear. (2025). *AI Copilot Code Quality Research (211M+ Lines Analyzed)*. https://www.gitclear.com/ai_code_quality_research
- Google DORA. (2025). *State of AI-Assisted Software Development*. https://dora.dev/research/2025
- ISO/IEC 25010:2023. *Systems and software Quality Requirements and Evaluation (SQuaRE)*. https://www.iso.org/standard/81611.html

**Fondasi Ilmiah & Rekayasa Perangkat Lunak:**
- Fowler, M. (2003). *Anemic Domain Model*. https://martinfowler.com/bliki/AnemicDomainModel.html
- Bernhardt, G. (2012). *Boundaries (Destroy All Software)*. https://www.destroyallsoftware.com/talks/boundaries
- Mikhajlov, L., & Sekerinski, E. (1998). *A Study of the Fragile Base Class Problem* (ECOOP, LNCS 1445). DOI: `10.1007/bfb0054099`
- Brooke, J. (1996). *SUS: A quick and dirty usability scale*. Taylor & Francis. DOI: `10.1201/9781498710411-35`
- Gamma, E. et al. (1994). *Design Patterns*. Addison-Wesley; Bloch, J. (2018). *Effective Java* (3rd ed.); Martin, R. C. (2017). *Clean Architecture*. Prentice Hall.

### Slide 17 — Diskusi & Q&A
Sesi tanya jawab langsung melalui panel antrean moderator pada portal kuliah tamu.
