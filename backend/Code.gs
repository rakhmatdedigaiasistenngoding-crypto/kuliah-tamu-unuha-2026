/**
 * Google Apps Script Backend — Lecture Portal (UNUHA 2026)
 * Melayani Multi-Polling, Form Q&A Publik (order_no), Panel Moderator Ber-PIN,
 * & Evaluasi Kegunaan SUS 10 Butir (Brooke, 1996).
 *
 * SCRIPT PROPERTIES (opsional untuk template ulang):
 *   - MODERATOR_PIN     : PIN rahasia panitia (WAJIB, disarankan >= 8 karakter)
 *   - REPLY_TO_EMAIL    : email balasan narasumber
 *   - EVENT_TITLE       : judul acara pada subjek email
 *   - EVENT_DATE        : label tanggal acara pada isi email
 *   - SPEAKER_SIGNATURE : tanda tangan narasumber pada email
 */

const SHEET_POLLS = 'Polling_Votes';
const SHEET_QUESTIONS = 'Pertanyaan';
const SHEET_SUS = 'Evaluasi_SUS';
const MAX_QUESTION_LEN = 500;
const MAX_ANSWER_LEN = 2000;
const MAX_EMAIL_LEN = 120;
const MAX_OTHER_LEN = 40;
const MAX_SUS_COMMENT_LEN = 500;
const VALID_SUS_DEVICES = ['Laptop / PC', 'Smartphone', 'Tablet'];
const SUS_HEADERS = ['id', 'timestamp', 'role', 'answers_json', 'sus_score', 'client_token', 'device', 'content_rating', 'comment'];
const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

const VALID_POLLS = {
  poll_lang: { maxChoices: 8, allowOther: true, options: ['Java', 'Python', 'PHP', 'JavaScript / TypeScript', 'C++', 'C#', 'Go / Rust', 'Lainnya'] },
  poll_source: {
    maxChoices: 5,
    allowOther: false,
    options: [
      'Soal / modul dari dosen',
      'Mencari artikel / tutorial di internet',
      'Bertanya ke AI (ChatGPT / Gemini / Claude)',
      'Observasi / wawancara narasumber langsung (UMKM, sekolah, klinik, instansi)',
      'Modifikasi proyek lama / repositori publik'
    ]
  },
  poll_pain: {
    maxChoices: 8,
    allowOther: true,
    options: [
      'Belum benar-benar menguasai bahasa pemrograman',
      'Bingung mulai dari mana (alur & struktur awal)',
      'Minim informasi atau kurang memahami permasalahannya',
      'Tidak ada contoh atau referensi proyek yang mirip',
      'Sering mentok saat memperbaiki error / bug',
      'Kode makin menumpuk & susah dibagi saat kerja tim',
      'Bingung mengubah aplikasi menjadi bahan skripsi / riset',
      'Lainnya'
    ]
  },
  poll_ai: { maxChoices: 1, allowOther: false, options: ['Belum memakai AI', 'Minta buatkan kode penuh lalu langsung dipakai', 'Asisten terarah per modul atau per bagian', 'Hanya untuk mencari error / memahami konsep'] },
  poll_goal: { maxChoices: 1, allowOther: false, options: ['Asal selesai untuk nilai mata kuliah', 'Jadi Produk Nyata / Portofolio Kerja', 'Jadi Skripsi / Publikasi Jurnal', 'Keduanya (Produk sekaligus Riset)'] }
};

const VALID_TOPICS = [
  'Umum / Arah Karier IT', 'Smart Research & Skripsi/Jurnal', 'Perancangan Sistem & UML/C4',
  'Clean Software & Arsitektur', 'Clean Code & PBO Modern', 'Penggunaan AI dalam Ngoding'
];

function sanitizeSheetCell_(val) {
  const s = val === null || val === undefined ? '' : String(val);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

function normalizeOrderNo_(raw) {
  const n = parseInt(String(raw === null || raw === undefined ? '' : raw), 10);
  return (!isNaN(n) && n > 0) ? n : 0;
}

function getSheetOrThrow_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) throw new Error('Sheet "' + name + '" belum disiapkan. Jalankan setupSheets() terlebih dahulu.');
  return sheet;
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function getProp_(key, fallback) {
  const val = PropertiesService.getScriptProperties().getProperty(key);
  return val ? String(val).trim() : fallback;
}

function verifyPin_(pin) {
  const expected = getProp_('MODERATOR_PIN', '');
  if (!expected) throw new Error('MODERATOR_PIN belum dikonfigurasi di Script Properties.');
  if (String(pin || '').trim() !== expected) throw new Error('PIN moderator tidak sesuai.');
}

function maskEmail_(email) {
  const e = String(email || '').trim();
  if (!e || e.indexOf('@') === -1) return '';
  const parts = e.split('@');
  return parts[0].slice(0, Math.min(2, parts[0].length)) + '***@' + parts[1];
}

function getNextOrderNo_(rows) {
  let maxNo = 0;
  for (let i = 0; i < rows.length; i++) {
    const n = normalizeOrderNo_(rows[i][10]);
    if (n > maxNo) maxNo = n;
  }
  return maxNo + 1;
}

function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureSheet_(ss, SHEET_POLLS, ['timestamp', 'poll_id', 'pilihan_json', 'client_token', 'other_text']);
  ensureSheet_(ss, SHEET_QUESTIONS, ['id', 'timestamp', 'nama', 'prodi', 'email_privat', 'topik', 'pertanyaan', 'status', 'jawaban', 'email_sent_at', 'order_no']);
  ensureSheet_(ss, SHEET_SUS, SUS_HEADERS);
}

function ensureSheet_(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  } else if (sheet.getLastColumn() < headers.length) {
    for (let c = sheet.getLastColumn() + 1; c <= headers.length; c++) {
      sheet.getRange(1, c).setValue(headers[c - 1]).setFontWeight('bold');
    }
  }
}

function getPollSummary_() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_POLLS);
  const result = {};
  Object.keys(VALID_POLLS).forEach(function (pollId) {
    const counts = {};
    VALID_POLLS[pollId].options.forEach(function (opt) { counts[opt] = 0; });
    result[pollId] = { respondents: 0, counts: counts, other_texts: {} };
  });
  if (!sheet || sheet.getLastRow() < 2) return result;

  const colCount = Math.max(4, Math.min(5, sheet.getLastColumn()));
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, colCount).getValues();
  rows.forEach(function (row) {
    const pollId = String(row[1] || '').trim();
    if (!result[pollId]) return;
    let choices = [];
    try { choices = JSON.parse(String(row[2] || '[]')); } catch (err) { choices = []; }
    if (!Array.isArray(choices) || choices.length === 0) return;
    result[pollId].respondents += 1;
    const seen = {};
    choices.forEach(function (c) {
      const label = String(c || '').trim();
      if (Object.prototype.hasOwnProperty.call(result[pollId].counts, label) && !seen[label]) {
        result[pollId].counts[label] += 1;
        seen[label] = true;
      }
    });
    const otherText = colCount >= 5 ? String(row[4] || '').trim().slice(0, MAX_OTHER_LEN) : '';
    if (seen['Lainnya'] && otherText) {
      const cleanKey = otherText.replace(/^'/, '');
      result[pollId].other_texts[cleanKey] = (result[pollId].other_texts[cleanKey] || 0) + 1;
    }
  });
  return result;
}

function getPublicQuestions_() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_QUESTIONS);
  if (!sheet || sheet.getLastRow() < 2) return [];
  const colCount = Math.max(10, Math.min(11, sheet.getLastColumn()));
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, colCount).getValues();
  const out = [];
  rows.forEach(function (r) {
    const status = String(r[7] || '').toUpperCase();
    if (status !== 'APPROVED' && status !== 'ANSWERED') return;
    out.push({
      id: String(r[0] || ''), timestamp: r[1] instanceof Date ? r[1].toISOString() : String(r[1] || ''),
      nama: String(r[2] || 'Anonim'), prodi: String(r[3] || ''), topik: String(r[5] || 'Umum'),
      pertanyaan: String(r[6] || ''), status: status, jawaban: String(r[8] || ''),
      order_no: colCount >= 11 ? normalizeOrderNo_(r[10]) : 0
    });
  });
  return out;
}

function computeSusScore_(answers, variant) {
  if (!Array.isArray(answers) || answers.length !== 10) throw new Error('Kuesioner SUS wajib 10 jawaban.');
  const isStandard = String(variant || 'all-positive').trim().toLowerCase() === 'standard';
  let sum = 0;
  for (let i = 0; i < 10; i++) {
    const n = Number(answers[i]);
    if (isNaN(n) || n < 1 || n > 5 || Math.floor(n) !== n) throw new Error('Jawaban SUS #' + (i + 1) + ' tidak valid.');
    sum += (isStandard && i % 2 === 1) ? (5 - n) : (n - 1);
  }
  return Math.round(sum * 2.5 * 10) / 10;
}

function gradeSusScore_(score) {
  if (score >= 80.3) return { grade: 'A', label: 'Sangat Baik' };
  if (score >= 68) return { grade: 'B', label: 'Di Atas Rata-Rata' };
  if (score >= 51) return { grade: 'C', label: 'Cukup' };
  return { grade: 'D', label: 'Perlu Perbaikan' };
}

function getSusSummary_() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_SUS);
  if (!sheet || sheet.getLastRow() < 2) {
    return { count: 0, avgScore: 0, minScore: 0, maxScore: 0, grade: '-', label: 'Belum Ada Data' };
  }
  const rows = sheet.getRange(2, 5, sheet.getLastRow() - 1, 1).getValues();
  const scores = [];
  rows.forEach(function (r) {
    const s = Number(r[0]);
    if (!isNaN(s) && s >= 0 && s <= 100) scores.push(s);
  });
  if (!scores.length) return { count: 0, avgScore: 0, minScore: 0, maxScore: 0, grade: '-', label: 'Belum Ada Data' };
  const total = scores.reduce(function (a, b) { return a + b; }, 0);
  const avg = Math.round((total / scores.length) * 10) / 10;
  const g = gradeSusScore_(avg);
  return { count: scores.length, avgScore: avg, minScore: Math.min.apply(null, scores), maxScore: Math.max.apply(null, scores), grade: g.grade, label: g.label };
}

function handleModList_(body) {
  verifyPin_(body.pin);
  const sheet = getSheetOrThrow_(SpreadsheetApp.getActiveSpreadsheet(), SHEET_QUESTIONS);
  const list = [];
  if (sheet.getLastRow() >= 2) {
    const colCount = Math.max(10, Math.min(11, sheet.getLastColumn()));
    const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, colCount).getValues();
    for (let i = rows.length - 1; i >= 0; i--) {
      const r = rows[i];
      const email = String(r[4] || '').trim();
      list.push({
        id: String(r[0] || ''), timestamp: r[1] instanceof Date ? r[1].toISOString() : String(r[1] || ''),
        nama: String(r[2] || ''), prodi: String(r[3] || ''), topik: String(r[5] || ''),
        pertanyaan: String(r[6] || ''), status: String(r[7] || 'PENDING').toUpperCase(),
        jawaban: String(r[8] || ''), order_no: colCount >= 11 ? normalizeOrderNo_(r[10]) : 0,
        has_email: email.length > 0, email_masked: maskEmail_(email),
        email_sent_at: r[9] instanceof Date ? r[9].toISOString() : String(r[9] || '')
      });
    }
  }
  return { ok: true, questions: list };
}

function handleVote_(body, lock) {
  const pollId = String(body.poll_id || '').trim();
  const spec = VALID_POLLS[pollId];
  if (!spec) return { ok: false, error: 'Poll ID tidak valid.' };

  const seen = {};
  const cleanChoices = [];
  (Array.isArray(body.choices) ? body.choices : []).forEach(function (c) {
    const label = String(c || '').trim();
    if (spec.options.indexOf(label) !== -1 && !seen[label]) { seen[label] = true; cleanChoices.push(label); }
  });
  if (cleanChoices.length === 0) return { ok: false, error: 'Pilih minimal 1 opsi yang valid.' };
  if (cleanChoices.length > spec.maxChoices) return { ok: false, error: 'Maksimal ' + spec.maxChoices + ' pilihan.' };

  const otherText = String(body.other_text || '').trim().replace(/\s+/g, ' ').slice(0, MAX_OTHER_LEN);
  if (seen['Lainnya'] && !otherText) return { ok: false, error: 'Mohon tuliskan isi pilihan "Lainnya".' };

  lock.waitLock(10000);
  const sheet = getSheetOrThrow_(SpreadsheetApp.getActiveSpreadsheet(), SHEET_POLLS);
  const token = String(body.client_token || '').trim().slice(0, 64);
  sheet.appendRow([new Date(), pollId, JSON.stringify(cleanChoices), sanitizeSheetCell_(token), seen['Lainnya'] ? sanitizeSheetCell_(otherText) : '']);
  return { ok: true, poll_id: pollId, saved: cleanChoices.length };
}

function handleAsk_(body, lock) {
  if (String(body.honeypot || '').trim().length > 0) return { ok: false, error: 'Terdeteksi spam.' };
  const nama = String(body.nama || '').trim();
  const prodi = String(body.prodi || '').trim().slice(0, 80);
  const rawTopik = String(body.topik || '').trim();
  const topik = VALID_TOPICS.indexOf(rawTopik) !== -1 ? rawTopik : VALID_TOPICS[0];
  const email = String(body.email || '').trim().slice(0, MAX_EMAIL_LEN);
  const pertanyaan = String(body.pertanyaan || '').trim();

  if (nama.length < 2 || nama.length > 80) return { ok: false, error: 'Nama wajib diisi (2–80 karakter).' };
  if (email.length > 0 && !EMAIL_REGEX.test(email)) return { ok: false, error: 'Format email tidak valid.' };
  if (pertanyaan.length < 8 || pertanyaan.length > MAX_QUESTION_LEN) return { ok: false, error: 'Pertanyaan harus 8–500 karakter.' };

  lock.waitLock(10000);
  const sheet = getSheetOrThrow_(SpreadsheetApp.getActiveSpreadsheet(), SHEET_QUESTIONS);
  const id = 'Q-' + new Date().getTime().toString(36).toUpperCase();
  sheet.appendRow([id, new Date(), sanitizeSheetCell_(nama), sanitizeSheetCell_(prodi), sanitizeSheetCell_(email), sanitizeSheetCell_(topik), sanitizeSheetCell_(pertanyaan), 'PENDING', '', '', 0]);
  return { ok: true, id: id, status: 'PENDING', message: 'Pertanyaan diterima & menunggu moderasi panitia.' };
}

function handleSusSubmit_(body, lock) {
  const score = computeSusScore_(body.answers, body.sus_variant || 'all-positive');
  const role = String(body.role || 'Mahasiswa').trim().slice(0, 60);
  const token = String(body.client_token || '').trim().slice(0, 64);
  const rawDev = String(body.device || '').trim();
  const device = VALID_SUS_DEVICES.indexOf(rawDev) !== -1 ? rawDev : VALID_SUS_DEVICES[0];
  const rawRating = body.content_rating;
  const ratingNum = Number(rawRating);
  const contentRating = (rawRating !== '' && rawRating !== null && rawRating !== undefined && !isNaN(ratingNum) && Math.floor(ratingNum) === ratingNum && ratingNum >= 1 && ratingNum <= 5) ? ratingNum : '';
  const comment = String(body.comment || '').trim().replace(/\s+/g, ' ').slice(0, MAX_SUS_COMMENT_LEN);

  lock.waitLock(10000);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureSheet_(ss, SHEET_SUS, SUS_HEADERS);
  const sheet = getSheetOrThrow_(ss, SHEET_SUS);
  const id = 'SUS-' + new Date().getTime().toString(36).toUpperCase();
  sheet.appendRow([id, new Date(), sanitizeSheetCell_(role), JSON.stringify(body.answers.map(Number)), score, sanitizeSheetCell_(token), sanitizeSheetCell_(device), contentRating, sanitizeSheetCell_(comment)]);
  const g = gradeSusScore_(score);
  return { ok: true, id: id, score: score, grade: g.grade, label: g.label, summary: getSusSummary_() };
}

function sendReplyEmail_(rowData, jawaban) {
  const targetEmail = String(rowData[4] || '').trim();
  if (!targetEmail || !EMAIL_REGEX.test(targetEmail)) return { sent: false, note: '' };
  try {
    if (MailApp.getRemainingDailyQuota() <= 0) return { sent: false, note: 'Kuota email harian habis.' };
    const eventTitle = getProp_('EVENT_TITLE', 'Kuliah Tamu UNUHA — Smart Research, Clean Software');
    const eventDate = getProp_('EVENT_DATE', '30 Des 2026');
    const replyTo = getProp_('REPLY_TO_EMAIL', 'rakhmatdedig@teknokrat.ac.id');
    const signature = getProp_('SPEAKER_SIGNATURE', 'Rakhmat Dedi G, M.Kom\nProdi Informatika, FTIK — Universitas Teknokrat Indonesia');
    MailApp.sendEmail({
      to: targetEmail,
      replyTo: replyTo,
      subject: '[' + eventTitle + '] Jawaban Pertanyaan Anda',
      body: 'Halo ' + String(rowData[2] || 'Penanya') + ',\n\nTerima kasih telah berpartisipasi pada ' + eventTitle + ' (' + eventDate + ').\n\nPertanyaan Anda:\n"' + String(rowData[6] || '') + '"\n\nJawaban Narasumber:\n' + jawaban + '\n\nSalam hangat,\n' + signature
    });
    return { sent: true, note: 'Email berhasil dikirim ke penanya.' };
  } catch (mailErr) {
    return { sent: false, note: 'Email gagal dikirim: ' + mailErr.message };
  }
}

function handleModAction_(body, lock) {
  const id = String(body.id || '').trim();
  const op = String(body.op || '').toUpperCase();
  if (['APPROVE', 'HIDE', 'ANSWER', 'MARK_ANSWERED'].indexOf(op) === -1) return { ok: false, error: 'Operasi moderasi tidak dikenali.' };
  const jawaban = op === 'ANSWER' ? String(body.jawaban || '').trim() : '';
  if (op === 'ANSWER' && (jawaban.length < 3 || jawaban.length > MAX_ANSWER_LEN)) return { ok: false, error: 'Jawaban harus 3–2000 karakter.' };

  lock.waitLock(10000);
  const sheet = getSheetOrThrow_(SpreadsheetApp.getActiveSpreadsheet(), SHEET_QUESTIONS);
  if (sheet.getLastRow() < 2) return { ok: false, error: 'Data pertanyaan kosong.' };
  ensureSheet_(SpreadsheetApp.getActiveSpreadsheet(), SHEET_QUESTIONS, ['id', 'timestamp', 'nama', 'prodi', 'email_privat', 'topik', 'pertanyaan', 'status', 'jawaban', 'email_sent_at', 'order_no']);

  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 11).getValues();
  let foundIdx = -1;
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][0]) === id) { foundIdx = i; break; }
  }
  if (foundIdx === -1) return { ok: false, error: 'Pertanyaan tidak ditemukan.' };

  const sheetRow = foundIdx + 2;
  const rowData = rows[foundIdx];
  let nextStatus = String(rowData[7] || 'PENDING').toUpperCase();
  let nextOrderNo = normalizeOrderNo_(rowData[10]);
  const providedOrder = (body.order_no !== undefined && body.order_no !== null && body.order_no !== '') ? normalizeOrderNo_(body.order_no) : 0;
  let emailSent = false;
  let msg = '';

  if (op === 'APPROVE') {
    nextStatus = 'APPROVED';
    nextOrderNo = providedOrder > 0 ? providedOrder : (nextOrderNo || getNextOrderNo_(rows));
    sheet.getRange(sheetRow, 8).setValue(nextStatus);
    sheet.getRange(sheetRow, 11).setValue(nextOrderNo);
    msg = 'Pertanyaan disetujui (No. ' + nextOrderNo + ') dan tampil di papan publik.';
  } else if (op === 'MARK_ANSWERED') {
    nextStatus = 'ANSWERED';
    if (nextOrderNo === 0 && providedOrder > 0) { nextOrderNo = providedOrder; sheet.getRange(sheetRow, 11).setValue(nextOrderNo); }
    sheet.getRange(sheetRow, 8).setValue(nextStatus);
    msg = 'Ditandai sudah dijawab (No. ' + (nextOrderNo || '-') + ' turun ke bawah).';
  } else if (op === 'HIDE') {
    nextStatus = 'HIDDEN';
    sheet.getRange(sheetRow, 8).setValue(nextStatus);
    msg = 'Pertanyaan disembunyikan dari publik.';
  } else if (op === 'ANSWER') {
    nextStatus = 'ANSWERED';
    nextOrderNo = providedOrder > 0 ? providedOrder : (nextOrderNo || getNextOrderNo_(rows));
    sheet.getRange(sheetRow, 8).setValue(nextStatus);
    sheet.getRange(sheetRow, 9).setValue(sanitizeSheetCell_(jawaban));
    sheet.getRange(sheetRow, 11).setValue(nextOrderNo);
    msg = 'Jawaban disimpan (No. ' + nextOrderNo + ') & tampil di website.';
    if (body.send_email) {
      const mailRes = sendReplyEmail_(rowData, jawaban);
      emailSent = mailRes.sent;
      if (mailRes.sent) sheet.getRange(sheetRow, 10).setValue(new Date());
      if (mailRes.note) msg = 'Jawaban tampil di website. ' + mailRes.note;
    }
  }
  return { ok: true, id: id, status: nextStatus, order_no: nextOrderNo, email_sent: emailSent, message: msg };
}

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) ? String(e.parameter.action) : 'polls';
    if (action === 'polls') return jsonOut({ ok: true, polls: getPollSummary_(), updated_at: new Date().toISOString() });
    if (action === 'questions_public') return jsonOut({ ok: true, questions: getPublicQuestions_() });
    if (action === 'sus_summary') return jsonOut({ ok: true, summary: getSusSummary_() });
    return jsonOut({ ok: false, error: 'Action GET tidak dikenali.' });
  } catch (err) {
    return jsonOut({ ok: false, error: err.message });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const body = JSON.parse(raw);
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return jsonOut({ ok: false, error: 'Payload JSON tidak valid.' });
    }
    const action = String(body.action || '');
    if (action === 'mod_list') return jsonOut(handleModList_(body));
    if (action === 'mod_action') { verifyPin_(body.pin); return jsonOut(handleModAction_(body, lock)); }
    if (action === 'vote') return jsonOut(handleVote_(body, lock));
    if (action === 'ask') return jsonOut(handleAsk_(body, lock));
    if (action === 'sus_submit') return jsonOut(handleSusSubmit_(body, lock));
    return jsonOut({ ok: false, error: 'Action POST tidak dikenali.' });
  } catch (err) {
    return jsonOut({ ok: false, error: err.message });
  } finally {
    if (lock.hasLock()) {
      try { lock.releaseLock(); } catch (ignore) {}
    }
  }
}
