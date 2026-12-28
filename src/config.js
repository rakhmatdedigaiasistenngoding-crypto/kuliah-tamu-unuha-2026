(function (global) {
  'use strict';

  const APP_CONFIG = Object.freeze({
    // Kosongkan ("") untuk otomatis memakai LocalDemoAdapter (Mode Demo Lokal).
    // Isi dengan URL Web App Google Apps Script setelah deploy backend/Code.gs.
    APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbzxXTkpEATYN7T5G1bOv_MBNK9B4oLsi2bkdEW_bi61LRliDOWgEbiwlLnxoZpK552_lg/exec',
    // Ubah ke true setelah menaruh prompt-asal.png & prompt-pbo.png di assets/ai-compare/
    // agar tidak menimbulkan request 404 di console browser.
    HAS_AI_COMPARE_IMAGES: false,
    EVENT: Object.freeze({
      brandLeftName: 'Universitas Teknokrat Indonesia',
      brandLeftLogo: './assets/brand/logo-uti.png',
      brandRightName: 'Universitas Nurul Huda',
      brandRightLogo: './assets/brand/logo-unuha.png',
      kickerBadge: 'Kuliah Tamu • Prodi Informatika FST Universitas Nurul Huda',
      scheduleBadge: 'Rabu, 30 Desember 2026 • 13:30 WIB • Zoom Meet',
      hostShort: 'Universitas Nurul Huda',
      hostSubline: 'Prodi Informatika, FST • OKU Timur, Sumatera Selatan',
      speakerSubline: 'Prodi Informatika, FTIK — Universitas Teknokrat Indonesia • Bandar Lampung, Lampung',
      title: 'Smart Research, Clean Software',
      subtitle: 'Mengubah Proyek Kuliah Menjadi Riset Publikasi & Produk Nyata',
      organizer: 'Program Studi Informatika — Fakultas Sains dan Teknologi',
      hostUniversity: 'Universitas Nurul Huda (UNUHA)',
      hostLocation: 'OKU Timur, Sumatera Selatan',
      hostWebsite: 'https://unuha.ac.id',
      dateLabel: 'Rabu, 30 Desember 2026',
      timeLabel: '13:30 WIB s/d Selesai',
      channelLabel: 'Daring via Zoom Meet',
      durationLabel: '±100 Menit',
      speakerName: 'Rakhmat Dedi G, M.Kom',
      speakerAffiliation: 'Program Studi Informatika, FTIK — Universitas Teknokrat Indonesia',
      speakerAffiliationShort: 'Prodi Informatika, FTIK — Universitas Teknokrat Indonesia',
      speakerLocation: 'Bandar Lampung, Lampung',
      speakerPhoto: './assets/brand/narasumber-rdg.jpg',
      speakerEmail: 'rakhmatdedig@teknokrat.ac.id',
      repoUrl: 'https://github.com/rakhmatdedigaiasistenngoding-crypto/kuliah-tamu-unuha-2026',
      pagesUrl: 'https://rakhmatdedigaiasistenngoding-crypto.github.io/kuliah-tamu-unuha-2026/',
      demoPinHint: 'UNUHA2026'
    }),
    POLL_TOPICS: Object.freeze([
      Object.freeze({
        id: 'poll_lang',
        number: 1,
        title: 'Bahasa Pemrograman yang Paling Sering Dipakai',
        prompt: 'Pilih semua bahasa yang pernah atau sedang rutin Anda gunakan dalam tugas maupun proyek.',
        type: 'multi',
        allowOther: true,
        otherPlaceholder: 'Sebutkan bahasa lainnya (mis. Kotlin, Dart, Ruby)...',
        linkedSlide: 'Slide 09 & 13–14',
        options: Object.freeze([
          'Java',
          'Python',
          'PHP',
          'JavaScript / TypeScript',
          'C++',
          'C#',
          'Go / Rust',
          'Lainnya'
        ])
      }),
      Object.freeze({
        id: 'poll_source',
        number: 2,
        title: 'Sumber Informasi, Ide, & Data Proyek Kuliah',
        prompt: 'Saat mengerjakan proyek aplikasi kuliah, dari mana saja informasi dan kebutuhannya berasal?',
        type: 'multi',
        allowOther: false,
        linkedSlide: 'Slide 04–05 (Smart Research)',
        options: Object.freeze([
          'Soal / modul dari dosen',
          'Mencari artikel / tutorial di internet',
          'Bertanya ke AI (ChatGPT / Gemini / Claude)',
          'Observasi / wawancara narasumber langsung (UMKM, sekolah, klinik, instansi)',
          'Modifikasi proyek lama / repositori publik'
        ])
      }),
      Object.freeze({
        id: 'poll_pain',
        number: 3,
        title: 'Kendala terbesar saat membangun sebuah aplikasi di perkuliahan',
        prompt: 'Pilih satu atau lebih kendala nyata yang paling sering Anda alami saat membuat proyek aplikasi kuliah.',
        type: 'multi',
        allowOther: true,
        otherPlaceholder: 'Sebutkan kendala lainnya...',
        linkedSlide: 'Slide 03 & 10',
        options: Object.freeze([
          'Belum benar-benar menguasai bahasa pemrograman',
          'Bingung mulai dari mana (alur & struktur awal)',
          'Minim informasi atau kurang memahami permasalahannya',
          'Tidak ada contoh atau referensi proyek yang mirip',
          'Sering mentok saat memperbaiki error / bug',
          'Kode makin menumpuk & susah dibagi saat kerja tim',
          'Bingung mengubah aplikasi menjadi bahan skripsi / riset',
          'Lainnya'
        ])
      }),
      Object.freeze({
        id: 'poll_ai',
        number: 4,
        title: 'Kebiasaan Memakai AI Saat Ngoding',
        prompt: 'Pilih satu pola yang paling menggambarkan cara Anda memanfaatkan AI saat ini.',
        type: 'single',
        allowOther: false,
        linkedSlide: 'Slide 12 (Era AI 2026)',
        options: Object.freeze([
          'Belum memakai AI',
          'Minta buatkan kode penuh lalu langsung dipakai',
          'Asisten terarah per modul atau per bagian',
          'Hanya untuk mencari error / memahami konsep'
        ])
      }),
      Object.freeze({
        id: 'poll_goal',
        number: 5,
        title: 'Tujuan Utama Proyek Kuliah Anda',
        prompt: 'Pilih satu arah keluaran yang paling ingin Anda capai dari proyek aplikasi Anda.',
        type: 'single',
        allowOther: false,
        linkedSlide: 'Slide 07 (Build Once, Harvest Thrice)',
        options: Object.freeze([
          'Asal selesai untuk nilai mata kuliah',
          'Jadi Produk Nyata / Portofolio Kerja',
          'Jadi Skripsi / Publikasi Jurnal',
          'Keduanya (Produk sekaligus Riset)'
        ])
      })
    ]),
    QUESTION_TOPICS: Object.freeze([
      'Umum / Arah Karier IT',
      'Smart Research & Skripsi/Jurnal',
      'Perancangan Sistem & UML/C4',
      'Clean Software & Arsitektur',
      'Clean Code & PBO Modern',
      'Penggunaan AI dalam Ngoding'
    ]),
    AI_COMPARE_IMAGES: Object.freeze({
      before: './assets/ai-compare/prompt-asal.png',
      after: './assets/ai-compare/prompt-pbo.png'
    }),
    RESEARCH_BLUEPRINTS: Object.freeze([
      Object.freeze({
        id: 'rb_polling',
        badge: 'Riset Data Pendidikan',
        title: 'Analisis 5 Polling Pra-Acara & Pola Belajar Mahasiswa',
        metric: 'Frekuensi, Korelasi Silang, & Klaster Kendala',
        description: 'Data 5 polling (bahasa, sumber informasi, kendala, kebiasaan AI, dan target proyek) dapat diekspor dari Google Sheet untuk penelitian deskriptif maupun evaluasi kurikulum.'
      }),
      Object.freeze({
        id: 'rb_adapter',
        badge: 'Eksperimen Arsitektur',
        title: 'Benchmark Adapter Pattern (LocalDemo vs Apps Script)',
        metric: 'Waktu Respons (p95), Tingkat Error, & Coupling',
        description: 'Antarmuka PortalDataAdapter memungkinkan perbandingan waktu respons dan kemudahan penggantian backend (Sheet, Supabase, Firebase) tanpa mengubah kode UI.'
      }),
      Object.freeze({
        id: 'rb_iso',
        badge: 'Software Quality',
        title: 'Evaluasi Maintainability ISO/IEC 25010:2023',
        metric: 'Cyclomatic Complexity, Modularitas, & Cakupan Tes',
        description: 'Pemisahan Functional Core (src/core/pure.js) dan controller memungkinkan pengukuran kompleksitas fungsi, jumlah dependensi, dan cakupan unit test node --test.'
      }),
      Object.freeze({
        id: 'rb_sus',
        badge: 'Validasi Pengguna',
        title: 'Uji Kegunaan Portal dengan System Usability Scale (SUS)',
        metric: 'Skor SUS 0–100 (Target ≥ 68 / Sangat Baik ≥ 80)',
        description: 'Peserta kuliah tamu maupun mahasiswa mata kuliah lain dapat mengisi 10 butir kuesioner SUS untuk menguji kemudahan navigasi slide, polling, dan pencarian kamus.'
      })
    ]),
    TEMPLATE_STEPS: Object.freeze([
      Object.freeze({
        step: '1',
        title: 'Ganti Identitas & Polling di src/config.js',
        detail: 'Ubah nama kampus, tema, jadwal, email narasumber, tautan repositori, serta daftar topik polling dan Q&A dari satu berkas konfigurasi pusat.'
      }),
      Object.freeze({
        step: '2',
        title: 'Tukar Logo & Aset Visual di assets/brand/',
        detail: 'Ganti berkas logo kampus, foto narasumber, dan siluet latar tanpa menyentuh logika presentasi atau layout responsif.'
      }),
      Object.freeze({
        step: '3',
        title: 'Sesuaikan Materi Slide di src/data/slidesData.js',
        detail: 'Perbarui daftar slide, fokus riset, rujukan daftar pustaka, dan potongan kode contoh lintas bahasa sesuai mata kuliah target.'
      }),
      Object.freeze({
        step: '4',
        title: 'Perbarui Contoh & Kamus di src/data/examplesData.js',
        detail: 'Isi ulang modal contoh konkret dan kamus kata kunci — fitur pencarian berpenavigasi & tautan kembali ke slide bekerja otomatis.'
      }),
      Object.freeze({
        step: '5',
        title: 'Sesuaikan Token Warna di styles/tokens.css & UI_RULES.md',
        detail: 'Ubah variabel warna di :root dan dark mode untuk menyesuaikan identitas institusi baru, lalu deploy gratis ke GitHub Pages.'
      })
    ]),
    MEDIA: Object.freeze({
      videoTitle: 'Slide Bercerita — Smart Research, Clean Software',
      videoSubtitle: 'Ringkasan narasi visual 4 babak (9 menit 05 detik) untuk ulasan mandiri pasca-acara.',
      videoDurationLabel: '9 menit 05 detik',
      videoYoutubeUrl: 'https://youtu.be/ADDnfg6weec',
      videoLocalFallback: './assets/media/Smart_Research_Clean_Software.mp4',
      comicTitle: 'Komik Edukatif: Dari Tugas Kuliah Jadi Riset Nyata',
      comicSubtitle: '10 halaman cerita visual berstempel resmi Universitas Teknokrat Indonesia × Universitas Nurul Huda.',
      comicPdfUrl: './assets/media/komik-smart-research-clean-software-unuha-2026.pdf',
      comicPages: Object.freeze([
        Object.freeze({ page: 1, src: './assets/media/komik/halaman-01.webp', title: 'Masalah Tugas Kuliah & Peta 3 Lapis' }),
        Object.freeze({ page: 2, src: './assets/media/komik/halaman-02.webp', title: 'Observasi Lapangan & Pertanyaan Riset' }),
        Object.freeze({ page: 3, src: './assets/media/komik/halaman-03.webp', title: 'UML, ERD, C4 Model, & Mermaid' }),
        Object.freeze({ page: 4, src: './assets/media/komik/halaman-04.webp', title: 'Kontrak IPredictor & Uji Apple-to-Apple' }),
        Object.freeze({ page: 5, src: './assets/media/komik/halaman-05.webp', title: 'Build Once Harvest Thrice, 4 Metrik, & Etika AI' }),
        Object.freeze({ page: 6, src: './assets/media/komik/halaman-06.webp', title: 'Pola Clean Software di Aplikasi Populer' }),
        Object.freeze({ page: 7, src: './assets/media/komik/halaman-07.webp', title: 'Google DORA 2025 & Jebakan Vibe Coding' }),
        Object.freeze({ page: 8, src: './assets/media/komik/halaman-08.webp', title: 'Enkapsulasi vs Anemic Domain Model' }),
        Object.freeze({ page: 9, src: './assets/media/komik/halaman-09.webp', title: 'Autopsi God Controller: Before vs After' }),
        Object.freeze({ page: 10, src: './assets/media/komik/halaman-10.webp', title: '4 Langkah Awal Perubahan & Penutup UTI × UNUHA' })
      ])
    })
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { APP_CONFIG };
  }
  if (global) {
    global.LecturePortal = global.LecturePortal || {};
    global.LecturePortal.APP_CONFIG = APP_CONFIG;
    global.UNUHA = global.UNUHA || {};
    global.UNUHA.APP_CONFIG = APP_CONFIG;
  }
})(typeof window !== 'undefined' ? window : null);
