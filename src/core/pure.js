(function (global) {
  'use strict';

  const MAX_QUESTION_LENGTH = 500;
  const MAX_NAME_LENGTH = 80;
  const MAX_PRODI_LENGTH = 80;
  const MAX_OTHER_TEXT_LENGTH = 40;
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /**
   * Sanitasi ketat string sebelum dirender ke HTML untuk mencegah XSS.
   * @param {unknown} value
   * @returns {string}
   */
  function escapeHtml(value) {
    const str = value === null || value === undefined ? '' : String(value);
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Normalisasi input teks singkat opsi "Lainnya" (dipisah koma atau frasa tunggal).
   * @param {unknown} raw
   * @returns {string}
   */
  function sanitizeOtherText(raw) {
    return String(raw === null || raw === undefined ? '' : raw)
      .trim()
      .replace(/\s+/g, ' ')
      .slice(0, MAX_OTHER_TEXT_LENGTH);
  }

  /**
   * Menggabungkan dan mengurutkan entri teks "Lainnya" (case-insensitive) menjadi ringkasan top-N.
   * @param {Record<string, number>} otherMap
   * @param {number} [limit=5]
   * @returns {Array<{ label: string, count: number }>}
   */
  function rankOtherTexts(otherMap, limit = 5) {
    if (!otherMap || typeof otherMap !== 'object') return [];
    const grouped = new Map();
    Object.keys(otherMap).forEach((rawKey) => {
      const cleaned = sanitizeOtherText(rawKey);
      const count = Number(otherMap[rawKey] || 0);
      if (!cleaned || !Number.isFinite(count) || count <= 0) return;
      const lower = cleaned.toLowerCase();
      const prev = grouped.get(lower);
      if (prev) {
        prev.count += Math.floor(count);
      } else {
        grouped.set(lower, { label: cleaned, count: Math.floor(count) });
      }
    });
    return Array.from(grouped.values())
      .sort((a, b) => (b.count !== a.count ? b.count - a.count : a.label.localeCompare(b.label)))
      .slice(0, limit);
  }

  /**
   * Mengurutkan opsi polling secara immutable berdasarkan jumlah suara terbanyak.
   * Persentase dihitung terhadap total responden (bila > 0) atau total suara opsi.
   * @param {string[]} options
   * @param {Record<string, number>} counts
   * @param {number} [respondents]
   * @returns {Array<{ label: string, count: number, percent: number, rank: number }>}
   */
  function rankPollOptions(options, counts, respondents) {
    const safeCounts = counts && typeof counts === 'object' ? counts : {};
    const totalVotes = options.reduce((sum, label) => {
      const n = Number(safeCounts[label] || 0);
      return sum + (Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);
    }, 0);
    const denominator =
      Number.isFinite(respondents) && respondents > 0 ? respondents : totalVotes;

    const rows = options.map((label, originalIndex) => {
      const raw = Number(safeCounts[label] || 0);
      const count = Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 0;
      const percent = denominator > 0 ? Math.round((count / denominator) * 100) : 0;
      return { label, count, percent, originalIndex };
    });

    rows.sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.originalIndex - b.originalIndex;
    });

    return rows.map((row, idx) => ({
      label: row.label,
      count: row.count,
      percent: row.percent,
      rank: idx + 1
    }));
  }

  /**
   * Normalisasi nilai order_no menjadi bilangan bulat >= 0 (0 = belum diberi nomor).
   * @param {unknown} raw
   * @returns {number}
   */
  function normalizeOrderNo(raw) {
    const n = parseInt(String(raw ?? ''), 10);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  /**
   * Validasi input form Q&A mahasiswa (pure function tanpa efek samping).
   * @param {{ nama?: string, prodi?: string, topik?: string, email?: string, pertanyaan?: string, honeypot?: string }} input
   * @returns {{ valid: boolean, error?: string, cleaned?: { nama: string, prodi: string, topik: string, email: string, pertanyaan: string } }}
   */
  function validateQuestionInput(input) {
    const data = input || {};
    const honeypot = String(data.honeypot || '').trim();
    if (honeypot.length > 0) {
      return { valid: false, error: 'Permintaan tidak dapat diproses (terdeteksi spam).' };
    }

    const nama = String(data.nama || '').trim();
    const prodi = String(data.prodi || '').trim();
    const topik = String(data.topik || 'Umum / Arah Karier IT').trim();
    const email = String(data.email || '').trim();
    const pertanyaan = String(data.pertanyaan || '').trim();

    if (nama.length < 2) {
      return { valid: false, error: 'Nama minimal 2 karakter.' };
    }
    if (nama.length > MAX_NAME_LENGTH) {
      return { valid: false, error: `Nama maksimal ${MAX_NAME_LENGTH} karakter.` };
    }
    if (prodi.length > MAX_PRODI_LENGTH) {
      return { valid: false, error: `Prodi / semester maksimal ${MAX_PRODI_LENGTH} karakter.` };
    }
    if (email.length > 0 && !EMAIL_REGEX.test(email)) {
      return { valid: false, error: 'Format email opsional tidak valid.' };
    }
    if (pertanyaan.length < 8) {
      return { valid: false, error: 'Pertanyaan minimal 8 karakter agar jelas dipahami.' };
    }
    if (pertanyaan.length > MAX_QUESTION_LENGTH) {
      return { valid: false, error: `Pertanyaan maksimal ${MAX_QUESTION_LENGTH} karakter.` };
    }

    return {
      valid: true,
      cleaned: { nama, prodi, topik, email, pertanyaan }
    };
  }

  /**
   * Privacy firewall + pengurutan berbasis nomor urut operator:
   * - Hanya meloloskan status APPROVED & ANSWERED.
   * - Selalu membuang field email / email_privat dari objek publik.
   * - APPROVED tampil di atas (urut order_no naik; 0/kosong ditaruh setelah yang bernomor).
   * - ANSWERED otomatis turun ke bawah TANPA mengubah order_no aslinya (urut order_no naik).
   * @param {Array<Record<string, unknown>>} list
   * @param {'ALL'|'APPROVED'|'ANSWERED'} [statusFilter='ALL']
   */
  function filterPublicQuestions(list, statusFilter) {
    if (!Array.isArray(list)) return [];
    const allowedFilter = statusFilter || 'ALL';

    return list
      .filter((item) => {
        if (!item || typeof item !== 'object') return false;
        const st = String(item.status || '').toUpperCase();
        if (st !== 'APPROVED' && st !== 'ANSWERED') return false;
        if (allowedFilter !== 'ALL' && st !== allowedFilter) return false;
        return true;
      })
      .map((item) => ({
        id: String(item.id || ''),
        timestamp: String(item.timestamp || ''),
        nama: String(item.nama || 'Anonim'),
        prodi: String(item.prodi || item.prodi_semester || ''),
        topik: String(item.topik || 'Umum'),
        pertanyaan: String(item.pertanyaan || ''),
        status: String(item.status || '').toUpperCase(),
        jawaban: String(item.jawaban || ''),
        order_no: normalizeOrderNo(item.order_no)
      }))
      .sort((a, b) => {
        // Grup atas: APPROVED (belum dijawab), Grup bawah: ANSWERED (turun tanpa ubah order_no)
        if (a.status !== b.status) {
          return a.status === 'APPROVED' ? -1 : 1;
        }
        const aKey = a.order_no > 0 ? a.order_no : Number.MAX_SAFE_INTEGER;
        const bKey = b.order_no > 0 ? b.order_no : Number.MAX_SAFE_INTEGER;
        if (aKey !== bKey) return aKey - bKey;
        return String(a.timestamp).localeCompare(String(b.timestamp));
      });
  }

  /**
   * Menghitung saran nomor urut berikutnya untuk operator (max order_no + 1).
   * @param {Array<Record<string, unknown>>} list
   * @returns {number}
   */
  function getNextOrderNo(list) {
    if (!Array.isArray(list)) return 1;
    let maxNo = 0;
    list.forEach((q) => {
      const n = normalizeOrderNo(q && q.order_no);
      if (n > maxNo) maxNo = n;
    });
    return maxNo + 1;
  }

  /**
   * Format waktu ISO ke tampilan WIB yang ringkas dan stabil.
   * @param {string} iso
   * @returns {string}
   */
  function formatRelativeOrWib(iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    try {
      const formatter = new Intl.DateTimeFormat('id-ID', {
        timeZone: 'Asia/Jakarta',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
      return `${formatter.format(d).replace(/(\d{2})\.(\d{2})/, '$1:$2')} WIB`;
    } catch {
      const pad = (n) => String(n).padStart(2, '0');
      const wib = new Date(d.getTime() + 7 * 60 * 60 * 1000);
      return `${pad(wib.getUTCDate())}/${pad(wib.getUTCMonth() + 1)}/${wib.getUTCFullYear()} ${pad(wib.getUTCHours())}:${pad(wib.getUTCMinutes())} WIB`;
    }
  }

  /**
   * Memecah teks menjadi segmen cocok / tidak cocok secara aman (tanpa RegExp)
   * untuk sorotan pencarian <mark class="search-hit"> anti-XSS.
   * @param {unknown} text
   * @param {unknown} query
   * @returns {Array<{ text: string, match: boolean }>}
   */
  function splitHighlightSegments(text, query) {
    const str = text === null || text === undefined ? '' : String(text);
    const q = query === null || query === undefined ? '' : String(query).trim();
    if (!q || !str) {
      return [{ text: str, match: false }];
    }
    const lowerStr = str.toLowerCase();
    const lowerQ = q.toLowerCase();
    const segments = [];
    let pos = 0;
    let idx = lowerStr.indexOf(lowerQ, pos);
    while (idx !== -1) {
      if (idx > pos) {
        segments.push({ text: str.slice(pos, idx), match: false });
      }
      segments.push({ text: str.slice(idx, idx + q.length), match: true });
      pos = idx + q.length;
      idx = lowerStr.indexOf(lowerQ, pos);
    }
    if (pos < str.length) {
      segments.push({ text: str.slice(pos), match: false });
    }
    return segments;
  }

  const SUS_DEVICES = Object.freeze(['Laptop / PC', 'Smartphone', 'Tablet']);

  const SUS_ITEMS = Object.freeze([
    Object.freeze({ id: 1, text: 'Saya rasa saya akan sering menggunakan portal ini.', positive: true }),
    Object.freeze({ id: 2, text: 'Saya merasa portal ini sederhana dan tidak berbelit-belit.', positive: true }),
    Object.freeze({ id: 3, text: 'Saya merasa portal ini mudah digunakan.', positive: true }),
    Object.freeze({ id: 4, text: 'Saya dapat memakai portal ini secara mandiri tanpa bantuan orang teknis.', positive: true }),
    Object.freeze({ id: 5, text: 'Berbagai fungsi dalam portal ini terintegrasi dengan baik.', positive: true }),
    Object.freeze({ id: 6, text: 'Saya merasa tampilan dan alur di dalam portal ini konsisten.', positive: true }),
    Object.freeze({ id: 7, text: 'Saya membayangkan kebanyakan orang akan cepat belajar memakai portal ini.', positive: true }),
    Object.freeze({ id: 8, text: 'Saya merasa portal ini sangat intuitif dan mudah dipahami saat digunakan.', positive: true }),
    Object.freeze({ id: 9, text: 'Saya merasa sangat percaya diri saat menggunakan portal ini.', positive: true }),
    Object.freeze({ id: 10, text: 'Saya dapat langsung memakai portal ini tanpa perlu belajar banyak hal baru terlebih dahulu.', positive: true })
  ]);

  function gradeSusScore(score) {
    if (score >= 80.3) return { grade: 'A', label: 'Sangat Baik' };
    if (score >= 68) return { grade: 'B', label: 'Di Atas Rata-Rata' };
    if (score >= 51) return { grade: 'C', label: 'Cukup' };
    return { grade: 'D', label: 'Perlu Perbaikan' };
  }

  /**
   * Menghitung skor SUS (default: All-Positive SUS — Sauro & Lewis, CHI 2011; opsional: mode 'standard' Brooke, 1996).
   * @param {number[]} answers
   * @param {{ mode?: 'all-positive'|'standard' }} [opts]
   * @returns {{ score: number, grade: string, label: string }}
   */
  function computeSusScore(answers, opts) {
    if (!Array.isArray(answers) || answers.length !== 10) {
      throw new Error('Kuesioner SUS wajib berisi tepat 10 jawaban (skala 1–5).');
    }
    const isStandard = Boolean(opts && opts.mode === 'standard');
    let sum = 0;
    for (let i = 0; i < 10; i++) {
      const n = Number(answers[i]);
      if (!Number.isInteger(n) || n < 1 || n > 5) {
        throw new Error(`Jawaban butir SUS #${i + 1} harus bilangan bulat 1–5.`);
      }
      sum += isStandard && i % 2 === 1 ? 5 - n : n - 1;
    }
    const score = Math.round(sum * 2.5 * 10) / 10;
    const g = gradeSusScore(score);
    return { score, grade: g.grade, label: g.label };
  }

  /**
   * Ringkasan statistik kumpulan skor SUS (immutable).
   * @param {Array<{ score?: number } | number>} entries
   */
  function summarizeSusScores(entries) {
    if (!Array.isArray(entries) || entries.length === 0) {
      return { count: 0, avgScore: 0, minScore: 0, maxScore: 0, grade: '-', label: 'Belum Ada Data' };
    }
    const scores = entries
      .map((item) => (typeof item === 'number' ? item : Number(item && item.score)))
      .filter((n) => Number.isFinite(n) && n >= 0 && n <= 100);
    if (!scores.length) {
      return { count: 0, avgScore: 0, minScore: 0, maxScore: 0, grade: '-', label: 'Belum Ada Data' };
    }
    const total = scores.reduce((acc, s) => acc + s, 0);
    const avgScore = Math.round((total / scores.length) * 10) / 10;
    const minScore = Math.min(...scores);
    const maxScore = Math.max(...scores);
    const g = gradeSusScore(avgScore);
    return { count: scores.length, avgScore, minScore, maxScore, grade: g.grade, label: g.label };
  }

  /**
   * Menghitung statistik latensi (min, avg, p50, p95, max, errorRate) dari sampel telemetri adapter.
   * @param {Array<{ durationMs: number, ok?: boolean }>} samples
   */
  function computeLatencyStats(samples) {
    if (!Array.isArray(samples) || samples.length === 0) {
      return { count: 0, errorCount: 0, errorRatePct: 0, minMs: 0, avgMs: 0, p50Ms: 0, p95Ms: 0, maxMs: 0 };
    }
    const valid = samples.filter((s) => s && Number.isFinite(Number(s.durationMs)) && Number(s.durationMs) >= 0);
    if (!valid.length) {
      return { count: 0, errorCount: 0, errorRatePct: 0, minMs: 0, avgMs: 0, p50Ms: 0, p95Ms: 0, maxMs: 0 };
    }
    const sorted = valid.map((s) => Number(s.durationMs)).sort((a, b) => a - b);
    const errorCount = valid.filter((s) => s.ok === false).length;
    const sum = sorted.reduce((acc, n) => acc + n, 0);
    const pct = (p) => {
      const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
      return Math.round(sorted[idx] * 10) / 10;
    };
    return {
      count: valid.length,
      errorCount,
      errorRatePct: Math.round((errorCount / valid.length) * 1000) / 10,
      minMs: Math.round(sorted[0] * 10) / 10,
      avgMs: Math.round((sum / sorted.length) * 10) / 10,
      p50Ms: pct(50),
      p95Ms: pct(95),
      maxMs: Math.round(sorted[sorted.length - 1] * 10) / 10
    };
  }

  /**
   * Sanitasi sel CSV (mitigasi Formula Injection CWE-1236 + escaping RFC 4180).
   * @param {unknown} value
   * @returns {string}
   */
  function sanitizeCsvCell(value) {
    let s = value === null || value === undefined ? '' : String(value);
    if (/^[=+\-@\t\r]/.test(s)) {
      s = `'${s}`;
    }
    if (/[",\r\n]/.test(s)) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  }

  /**
   * Menyusun string CSV lengkap dengan UTF-8 BOM opsional agar rapi dibuka di Excel/SPSS.
   * @param {string[]} headers
   * @param {Array<Array<unknown>>} rows
   * @returns {string}
   */
  function buildCsvString(headers, rows) {
    const headLine = (headers || []).map(sanitizeCsvCell).join(',');
    const bodyLines = (rows || []).map((row) => row.map(sanitizeCsvCell).join(','));
    return [headLine, ...bodyLines].join('\r\n');
  }

  /**
   * Anonimisasi data Q&A untuk ekspor riset: menghapus nama, email, email_privat, & email_masked.
   * @param {Array<Record<string, unknown>>} questions
   */
  function anonymizeQuestionsForExport(questions) {
    if (!Array.isArray(questions)) return [];
    return questions.map((q, idx) => ({
      respondent_id: `R-${String(idx + 1).padStart(3, '0')}`,
      timestamp: String((q && q.timestamp) || ''),
      prodi: String((q && (q.prodi || q.prodi_semester)) || ''),
      topik: String((q && q.topik) || ''),
      status: String((q && q.status) || ''),
      order_no: normalizeOrderNo(q && q.order_no),
      pertanyaan: String((q && q.pertanyaan) || ''),
      sudah_dijawab: Boolean(q && q.jawaban && String(q.jawaban).trim().length > 0),
      panjang_pertanyaan_karakter: String((q && q.pertanyaan) || '').length
    }));
  }

  /**
   * Deteksi lingkungan pratinjau lokal (offline / localhost / 127.0.0.1 / ::1 / file:).
   * Fail-closed: mengembalikan false untuk domain publik atau objek tidak valid.
   * @param {{ protocol?: string, hostname?: string } | null | undefined} loc
   * @returns {boolean}
   */
  function isLocalPreviewEnvironment(loc) {
    if (!loc || typeof loc !== 'object') return false;
    const proto = String(loc.protocol || '').toLowerCase();
    const host = String(loc.hostname || '').toLowerCase().trim();
    if (proto === 'file:') return true;
    if (host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]') return true;
    return proto === 'http:' && host === '';
  }

  /**
   * Ekstrak ID video YouTube 11 karakter dari ID mentah maupun URL standar.
   * Mengembalikan string kosong bila tidak valid (mencegah injeksi iframe).
   * @param {string} input
   * @returns {string}
   */
  function extractYouTubeVideoId(input) {
    const raw = String(input || '').trim();
    if (!raw) return '';
    if (/^[A-Za-z0-9_-]{11}$/.test(raw)) return raw;
    try {
      const u = new URL(raw);
      if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
      const host = u.hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '');
      if (host === 'youtu.be') {
        const seg = u.pathname.replace(/^\/+/, '').split('/')[0] || '';
        return /^[A-Za-z0-9_-]{11}$/.test(seg) ? seg : '';
      }
      if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
        const v = u.searchParams.get('v') || '';
        if (/^[A-Za-z0-9_-]{11}$/.test(v)) return v;
        const m = u.pathname.match(/^\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{11})(?:[/?#]|$)/);
        if (m) return m[1];
      }
    } catch {
      return '';
    }
    return '';
  }

  /**
   * Deteksi gestur swipe horizontal sentuh (mencegah konflik dengan scroll vertikal).
   * @param {number} startX
   * @param {number} startY
   * @param {number} endX
   * @param {number} endY
   * @param {{ minDistance?: number, maxVerticalRatio?: number, maxDurationMs?: number, elapsedMs?: number }} [opts]
   * @returns {'left'|'right'|''}
   */
  function detectHorizontalSwipe(startX, startY, endX, endY, opts = {}) {
    if (![startX, startY, endX, endY].every((v) => typeof v === 'number' && Number.isFinite(v))) return '';
    const minDist = typeof opts.minDistance === 'number' ? opts.minDistance : 50;
    const maxVRatio = typeof opts.maxVerticalRatio === 'number' ? opts.maxVerticalRatio : 0.7;
    const maxDur = typeof opts.maxDurationMs === 'number' ? opts.maxDurationMs : 700;
    if (typeof opts.elapsedMs === 'number' && opts.elapsedMs > maxDur) return '';
    const dx = endX - startX;
    const dy = endY - startY;
    if (Math.abs(dx) < minDist || Math.abs(dy) > Math.abs(dx) * maxVRatio) return '';
    return dx < 0 ? 'left' : 'right';
  }

  /**
   * Sanitasi metadata perangkat dan masukan tambahan di luar skor SUS.
   * @param {{ device?: unknown, contentRating?: unknown, comment?: unknown }} input
   * @returns {{ device: string, contentRating: number|null, comment: string }}
   */
  function sanitizeSusFeedback(input) {
    const rawDev = String((input && input.device) || '').trim();
    const device = SUS_DEVICES.includes(rawDev) ? rawDev : SUS_DEVICES[0];
    const n = Number(input && input.contentRating);
    const contentRating = input && input.contentRating !== '' && input.contentRating !== null && Number.isInteger(n) && n >= 1 && n <= 5 ? n : null;
    const comment = String((input && input.comment) || '').trim().replace(/\s+/g, ' ').slice(0, 500);
    return { device, contentRating, comment };
  }

  const Core = Object.freeze({
    MAX_QUESTION_LENGTH,
    MAX_OTHER_TEXT_LENGTH,
    SUS_DEVICES,
    SUS_ITEMS,
    escapeHtml,
    splitHighlightSegments,
    sanitizeOtherText,
    rankOtherTexts,
    rankPollOptions,
    normalizeOrderNo,
    getNextOrderNo,
    validateQuestionInput,
    filterPublicQuestions,
    formatRelativeOrWib,
    computeSusScore,
    gradeSusScore,
    summarizeSusScores,
    sanitizeSusFeedback,
    computeLatencyStats,
    sanitizeCsvCell,
    buildCsvString,
    anonymizeQuestionsForExport,
    isLocalPreviewEnvironment,
    extractYouTubeVideoId,
    detectHorizontalSwipe
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Core;
  }
  if (global) {
    global.LecturePortal = global.LecturePortal || {};
    global.LecturePortal.Core = Core;
    global.UNUHA = global.UNUHA || {};
    global.UNUHA.Core = Core;
  }
})(typeof window !== 'undefined' ? window : null);
