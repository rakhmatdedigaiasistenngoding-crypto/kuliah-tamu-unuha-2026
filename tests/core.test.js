'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { APP_CONFIG } = require('../src/config.js');
const Core = require('../src/core/pure.js');
const Repo = require('../src/repositories/dataAdapter.js');
const Data = require('../src/data/slidesData.js');
const Examples = require('../src/data/examplesData.js');

test('escapeHtml menetralkan tag HTML berbahaya (anti-XSS)', () => {
  const input = `<script>alert("xss")</script><img src=x onerror='bad()'>&`;
  const out = Core.escapeHtml(input);
  assert.ok(!out.includes('<script>'));
  assert.ok(!out.includes('<img'));
  assert.ok(out.includes('&lt;script&gt;'));
  assert.ok(out.includes('&quot;xss&quot;'));
  assert.ok(out.includes('&#39;bad()&#39;'));
  assert.ok(out.includes('&amp;'));
});

test('rankPollOptions & rankOtherTexts mengurutkan suara menurun secara immutable', () => {
  const options = ['Java', 'Python', 'PHP'];
  const counts = { Java: 5, Python: 15, PHP: 10 };
  const ranked = Core.rankPollOptions(options, counts, 20);
  assert.deepEqual(ranked.map((r) => r.label), ['Python', 'PHP', 'Java']);
  assert.equal(ranked[0].rank, 1);
  assert.equal(ranked[0].percent, 75);
  assert.deepEqual(options, ['Java', 'Python', 'PHP']);

  const others = Core.rankOtherTexts({ Kotlin: 2, kotlin: 1, Dart: 2, '   ': 5 }, 5);
  assert.deepEqual(others, [
    { label: 'Kotlin', count: 3 },
    { label: 'Dart', count: 2 }
  ]);
});

test('validateQuestionInput menolak honeypot, nama pendek, email salah, & teks > 500 karakter', () => {
  assert.equal(
    Core.validateQuestionInput({ nama: 'Budi', pertanyaan: 'Apa itu clean code?', honeypot: 'spam.com' }).valid,
    false
  );
  assert.equal(
    Core.validateQuestionInput({ nama: 'A', pertanyaan: 'Pertanyaan cukup panjang' }).valid,
    false
  );
  assert.equal(
    Core.validateQuestionInput({ nama: 'Budi', email: 'bukan-email', pertanyaan: 'Pertanyaan cukup panjang' }).valid,
    false
  );
  assert.equal(
    Core.validateQuestionInput({ nama: 'Budi', pertanyaan: 'a'.repeat(501) }).valid,
    false
  );
  const ok = Core.validateQuestionInput({
    nama: '  Budi Santoso  ',
    prodi: 'IF Sem 5',
    email: '',
    pertanyaan: '  Bagaimana cara mulai merancang clean software?  '
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.cleaned.nama, 'Budi Santoso');
  assert.equal(ok.cleaned.email, '');
});

test('filterPublicQuestions mengurutkan berdasarkan order_no operator & ANSWERED turun tanpa ubah nomor', () => {
  const rows = [
    { id: 'pending', nama: 'P', status: 'PENDING', order_no: 1, pertanyaan: 'P', timestamp: '2026-12-26T01:00:00Z' },
    { id: 'ans1', nama: 'A1', email_privat: 'a1@kampus.ac.id', status: 'ANSWERED', order_no: 1, pertanyaan: 'Sudah dijawab no 1', jawaban: 'Ok', timestamp: '2026-12-26T01:01:00Z' },
    { id: 'app3', nama: 'B3', status: 'APPROVED', order_no: 3, pertanyaan: 'Antre no 3', timestamp: '2026-12-26T01:02:00Z' },
    { id: 'app2', nama: 'B2', email_privat: 'b2@kampus.ac.id', status: 'APPROVED', order_no: 2, pertanyaan: 'Antre no 2', timestamp: '2026-12-26T01:03:00Z' },
    { id: 'ans4', nama: 'A4', status: 'ANSWERED', order_no: 4, pertanyaan: 'Sudah dijawab no 4', timestamp: '2026-12-26T01:04:00Z' }
  ];
  const pub = Core.filterPublicQuestions(rows, 'ALL');
  assert.deepEqual(pub.map((q) => q.id), ['app2', 'app3', 'ans1', 'ans4']);
  assert.equal(pub.find((q) => q.id === 'ans1').order_no, 1);
  pub.forEach((item) => {
    assert.equal('email' in item, false);
    assert.equal('email_privat' in item, false);
  });
  assert.equal(Core.getNextOrderNo(rows), 5);
});

test('LocalDemoAdapter: other_text Lainnya, order_no operator, & MARK_ANSWERED tanpa ubah nomor', async () => {
  assert.throws(() => new Repo.PortalDataAdapter('x'), /abstrak/);

  const adapter = Repo.createDataAdapter({ ...APP_CONFIG, APPS_SCRIPT_URL: '' });
  assert.equal(adapter.modeName, 'local-demo');

  // 1. Wajib isi other_text bila memilih "Lainnya"
  await assert.rejects(
    () => adapter.submitPollVote('poll_lang', ['Lainnya'], 'tok-other', ''),
    /Lainnya/
  );
  await adapter.submitPollVote('poll_lang', ['Lainnya', 'Python'], 'tok-other', 'Elixir');
  const pollsAfter = (await adapter.fetchPollSummary()).polls;
  assert.equal(pollsAfter.poll_lang.other_texts.Elixir, 1);

  // 2. Single-choice poll menolak > 1 pilihan
  await assert.rejects(
    () => adapter.submitPollVote('poll_ai', ['Belum memakai AI', 'Asisten terarah per modul atau per bagian'], 'tok-2'),
    /1 pilihan/
  );

  // 3. Submit pertanyaan -> default PENDING
  const submitRes = await adapter.submitQuestion({
    nama: 'Tester Urutan',
    prodi: 'IF Sem 7',
    topik: 'Clean Code & PBO Modern',
    email: 'tester@unuha.ac.id',
    pertanyaan: '<script>alert(1)</script> bagaimana refactor controller?',
    honeypot: ''
  });
  assert.equal(submitRes.status, 'PENDING');

  // 4. Operator menetapkan No. 1 (harus berada di atas Q-DEMO-102 / No. 1 lama atau sejajar timestamp)
  await assert.rejects(() => adapter.fetchModeratorQuestions('SALAH'), /PIN/);
  const approveRes = await adapter.moderateQuestion('UNUHA2026', {
    id: submitRes.id,
    op: 'APPROVE',
    order_no: 5
  });
  assert.equal(approveRes.order_no, 5);
  assert.equal(approveRes.status, 'APPROVED');

  // 5. 1-klik MARK_ANSWERED -> turun ke paling bawah dengan order_no TETAP 5
  const markRes = await adapter.moderateQuestion('UNUHA2026', {
    id: submitRes.id,
    op: 'MARK_ANSWERED'
  });
  assert.equal(markRes.status, 'ANSWERED');
  assert.equal(markRes.order_no, 5);

  const pubList = (await adapter.fetchPublicQuestions()).questions;
  const last = pubList[pubList.length - 1];
  assert.equal(last.id, submitRes.id);
  assert.equal(last.status, 'ANSWERED');
  assert.equal(last.order_no, 5);
  assert.equal('email_privat' in last, false);
});

test('Konfigurasi v1.6: nama prodi UTI resmi, Poll 3 baru, 5 polling, & 17 slide', () => {
  assert.equal(APP_CONFIG.POLL_TOPICS.length, 5);
  assert.equal(Data.SLIDES.length, 17);
  assert.ok(APP_CONFIG.EVENT.speakerAffiliation.includes('Informatika, FTIK'));
  assert.ok(!APP_CONFIG.EVENT.speakerAffiliation.includes('Teknik Informatika'));

  const poll3 = APP_CONFIG.POLL_TOPICS.find((p) => p.id === 'poll_pain');
  assert.equal(poll3.title, 'Kendala terbesar saat membangun sebuah aplikasi di perkuliahan');
  assert.equal(poll3.allowOther, true);
  assert.ok(poll3.options.includes('Belum benar-benar menguasai bahasa pemrograman'));
  assert.ok(poll3.options.includes('Lainnya'));

  const formatted = Core.formatRelativeOrWib('2026-12-26T01:10:00+07:00');
  assert.ok(formatted.includes('01:10'));
  assert.ok(formatted.endsWith('WIB'));
});

test('Konfigurasi v1.7: kumpulan contoh klik & glosarium istilah tersedia lengkap', () => {
  const requiredExamples = ['observasi', 'wawancara', 'pertanyaan_riset', 'uml', 'erd', 'c4', 'modul_terukur', 'sus'];
  requiredExamples.forEach((key) => {
    assert.ok(Examples.EXAMPLES[key], `Contoh "${key}" harus tersedia`);
    assert.ok(Examples.EXAMPLES[key].html.length > 50);
  });
  assert.ok(Examples.SLIDE_GLOSSARY[5].some((t) => t.startsWith('C4:')));
  assert.ok(Examples.SLIDE_GLOSSARY[6].some((t) => t.startsWith('IMRaD:')));
  assert.ok(Examples.SLIDE_GLOSSARY[7].some((t) => t.startsWith('SUS:')));
});

test('Konfigurasi v1.9: kamus Kata Kunci terhubung, 4 kasus Clean Software, & penjelasan di luar kode', () => {
  const dict = Examples.KEYWORDS_DICT;
  const map = Examples.SLIDE_KEYWORDS;
  assert.ok(Object.keys(dict).length >= 35, 'KEYWORDS_DICT harus memuat >= 35 kata kunci');

  Object.entries(map).forEach(([slideId, ids]) => {
    ids.forEach((id) => {
      assert.ok(dict[id], `Slide ${slideId} merujuk keyword "${id}" yang tidak ada di KEYWORDS_DICT`);
    });
  });

  ['vibe-coding', 'api', 'midtrans', 'xendit', 'mock'].forEach((k) => {
    assert.ok(map[12].includes(k), `Slide 12 wajib memuat kata kunci "${k}"`);
  });

  const cases = Object.values(Data.AI_COMPARE_CASES);
  assert.equal(cases.length, 4, 'Slide 12 wajib memiliki 4 tab contoh Clean Software');
  cases.forEach((c) => {
    assert.ok(!c.before.snippet.includes('// '), `Kasus ${c.id}.before tidak boleh berisi komentar penjelasan`);
    assert.ok(!c.after.snippet.includes('// '), `Kasus ${c.id}.after tidak boleh berisi komentar penjelasan`);
    assert.ok(c.before.issues.length >= 2);
    assert.ok(c.after.wins.length >= 2);
  });

  Object.entries(Data.CODE_SLIDE_13).forEach(([lang, item]) => {
    assert.ok(!item.bad.includes('// ') && !item.bad.includes('# '), `S13 ${lang}.bad bebas komentar`);
    assert.ok(!item.good.includes('// ') && !item.good.includes('# '), `S13 ${lang}.good bebas komentar`);
    assert.ok(item.badNotes.length >= 2 && item.goodNotes.length >= 2);
  });

  Object.entries(Data.CODE_SLIDE_14).forEach(([lang, item]) => {
    assert.ok(!item.before.includes('// ') && !item.before.includes('# '), `S14 ${lang}.before bebas komentar`);
    assert.ok(!item.after.includes('// ') && !item.after.includes('# '), `S14 ${lang}.after bebas komentar`);
    assert.ok(item.beforeNotes.length >= 2 && item.afterNotes.length >= 2);
  });
});

test('Konfigurasi v1.12: splitHighlightSegments, kamus lengkap 61 istilah, & blueprint riset/template', () => {
  // 1. Pure highlight helper aman terhadap karakter RegExp khusus & XSS
  const segsEmpty = Core.splitHighlightSegments('Contoh teks', '');
  assert.deepEqual(segsEmpty, [{ text: 'Contoh teks', match: false }]);

  const segsMatch = Core.splitHighlightSegments('Uji berbasis data (Empiris) & empiris nyata', 'empiris');
  assert.equal(segsMatch.filter((s) => s.match).length, 2);
  assert.equal(segsMatch.map((s) => s.text).join(''), 'Uji berbasis data (Empiris) & empiris nyata');

  const segsRegex = Core.splitHighlightSegments('Pakai C++ atau (.env) aman', '(.env)');
  assert.equal(segsRegex.filter((s) => s.match).length, 1);
  assert.equal(segsRegex.find((s) => s.match).text, '(.env)');

  const segsXss = Core.splitHighlightSegments('<script>alert(1)</script>', '<script>');
  assert.equal(segsXss[0].match, true);
  assert.equal(Core.escapeHtml(segsXss[0].text), '&lt;script&gt;');

  // 2. Seluruh 19+ istilah slide baru tersedia di KEYWORDS_DICT
  const dict = Examples.KEYWORDS_DICT;
  const requiredNew = [
    'empiris', 'product-discovery', 'big-design-up-front', 'diagram-as-code',
    'pluggable-core', 'reproduksibilitas', 'apple-to-apple', 'cyclomatic-complexity',
    'coupling', 'refactoring', 'throughput', 'fragile-base-class', 'functional-core',
    'over-engineering', 'stack-trace', 'amplifier', 'invariant-encapsulation',
    'hardcoded-config', 'factory-pattern', 'decorator-pattern'
  ];
  assert.ok(Object.keys(dict).length >= 58, `Harus >= 58 kata kunci, dapat ${Object.keys(dict).length}`);
  requiredNew.forEach((key) => {
    assert.ok(dict[key], `KEYWORDS_DICT wajib memuat "${key}"`);
  });

  // 3. Tidak ada referensi orphan di SLIDE_KEYWORDS
  Object.entries(Examples.SLIDE_KEYWORDS).forEach(([slideId, ids]) => {
    ids.forEach((id) => {
      assert.ok(dict[id], `Slide ${slideId} merujuk "${id}" yang hilang`);
    });
  });

  // 4. Smart Research blueprints & Reusable Template steps
  assert.ok(Array.isArray(APP_CONFIG.RESEARCH_BLUEPRINTS) && APP_CONFIG.RESEARCH_BLUEPRINTS.length >= 4);
  assert.ok(Array.isArray(APP_CONFIG.TEMPLATE_STEPS) && APP_CONFIG.TEMPLATE_STEPS.length >= 5);
  assert.ok(Data.SLIDES.filter((s) => Boolean(s.researchFocus)).length >= 5);
});

test('Konfigurasi v1.14/v3.5: SearchToolbar reusable & cache-buster ?v= sinkron di index.html', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const { SearchToolbar } = require('../src/components/searchToolbar.js');

  const tb = new SearchToolbar({ itemLabel: 'kata kunci' });
  const counter = { count: 0, cardCount: 0 };
  const hl = tb.highlightEscaped('Pakai API & <script>', 'api', counter);
  assert.equal(counter.count, 1);
  assert.equal(counter.cardCount, 1);
  assert.ok(hl.includes('<mark class="search-hit">API</mark>'));
  assert.ok(hl.includes('&lt;script&gt;'));
  assert.ok(!hl.includes('<script>'));

  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const assetRefs = [...html.matchAll(/(?:href|src)="(\.\/(?:styles\/[^"]+\.css|src\/[^"]+\.js)(\?v=[^"]+)?)"/g)];
  assert.ok(assetRefs.length >= 26, `Harus ada >= 26 referensi CSS/JS lokal modular, dapat ${assetRefs.length}`);
  const versions = new Set(assetRefs.map((m) => m[2]));
  assert.equal(versions.size, 1, `Semua CSS/JS lokal harus memakai 1 versi ?v= yang sama, dapat: ${[...versions].join(', ')}`);
  assert.equal([...versions][0], '?v=3.5');
});

test('v2.0/v3.5 Smart Research: All-Positive SUS (Sauro & Lewis, 2011) & mode standard Brooke (1996)', () => {
  assert.equal(Core.SUS_ITEMS.length, 10);
  assert.ok(Core.SUS_ITEMS.every((it) => it.positive === true), 'Seluruh 10 butir SUS wajib positive: true');
  const perfect = Core.computeSusScore([5, 5, 5, 5, 5, 5, 5, 5, 5, 5]);
  assert.equal(perfect.score, 100);
  assert.equal(perfect.grade, 'A');

  const high = Core.computeSusScore([4, 4, 4, 4, 4, 4, 4, 4, 4, 4]);
  assert.equal(high.score, 75);
  assert.equal(high.grade, 'B');

  const worst = Core.computeSusScore([1, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
  assert.equal(worst.score, 0);
  assert.equal(worst.grade, 'D');

  const neutral = Core.computeSusScore([3, 3, 3, 3, 3, 3, 3, 3, 3, 3]);
  assert.equal(neutral.score, 50);

  // Opsional mode standard Brooke (1996) tetap tersedia untuk perbandingan akademik
  assert.equal(Core.computeSusScore([5, 1, 5, 1, 5, 1, 5, 1, 5, 1], { mode: 'standard' }).score, 100);
  assert.equal(Core.computeSusScore([1, 5, 1, 5, 1, 5, 1, 5, 1, 5], { mode: 'standard' }).score, 0);

  assert.throws(() => Core.computeSusScore([5, 5, 5]), /10 jawaban/);
  assert.throws(() => Core.computeSusScore([6, 1, 5, 1, 5, 1, 5, 1, 5, 1]), /1–5/);

  const summary = Core.summarizeSusScores([perfect, neutral, { score: 75 }]);
  assert.equal(summary.count, 3);
  assert.equal(summary.avgScore, 75);
  assert.equal(summary.minScore, 50);
  assert.equal(summary.maxScore, 100);
  assert.equal(summary.grade, 'B');
  assert.equal(Core.summarizeSusScores([]).count, 0);
});

test('v2.0 Smart Research: telemetry p50/p95, CSV CWE-1236, & anonymizer tanpa PII', () => {
  const stats = Core.computeLatencyStats([
    { durationMs: 10, ok: true },
    { durationMs: 20, ok: true },
    { durationMs: 30, ok: true },
    { durationMs: 40, ok: true },
    { durationMs: 100, ok: false }
  ]);
  assert.equal(stats.count, 5);
  assert.equal(stats.errorCount, 1);
  assert.equal(stats.errorRatePct, 20);
  assert.equal(stats.p50Ms, 30);
  assert.equal(stats.p95Ms, 100);
  assert.equal(stats.avgMs, 40);

  const csv = Core.buildCsvString(['id', 'formula', 'quoted'], [['1', '=SUM(A1)', 'Halo, "Dunia"']]);
  assert.ok(csv.includes("'=SUM(A1)"));
  assert.ok(csv.includes('"Halo, ""Dunia"""'));

  const anon = Core.anonymizeQuestionsForExport([
    { id: 'Q1', nama: 'Budi Rahasia', email_privat: 'budi@x.id', email_masked: 'bu***@x.id', prodi: 'IF', topik: 'PBO', status: 'APPROVED', order_no: 1, pertanyaan: 'Apa itu adapter?', jawaban: 'Pola desain' }
  ]);
  assert.equal(anon.length, 1);
  assert.equal(anon[0].respondent_id, 'R-001');
  assert.equal('nama' in anon[0], false);
  assert.equal('email_privat' in anon[0], false);
  assert.equal('email_masked' in anon[0], false);
  assert.equal(anon[0].sudah_dijawab, true);
});

test('v2.0 MeasuredDataAdapter Decorator & config-driven LocalDemoAdapter SUS', async () => {
  const adapter = Repo.createDataAdapter({ ...APP_CONFIG, APPS_SCRIPT_URL: '' });
  assert.ok(adapter instanceof Repo.MeasuredDataAdapter);
  assert.equal(adapter.modeName, 'local-demo');

  await adapter.fetchPollSummary();
  await adapter.submitSusResponse({ role: 'Mahasiswa', answers: [5, 5, 4, 5, 5, 5, 4, 5, 5, 4] });
  const susRes = await adapter.fetchSusSummary();
  assert.equal(susRes.summary.count, 1);
  assert.ok(susRes.summary.avgScore >= 80);

  const tel = adapter.getTelemetrySummary();
  assert.equal(tel.count, 3);
  assert.equal(tel.errorCount, 0);
  assert.ok(tel.p95Ms >= tel.p50Ms);

  // Config-driven single-choice check: poll_ai bertipe single
  await assert.rejects(
    () => adapter.submitPollVote('poll_ai', ['Belum memakai AI', 'Hanya untuk mencari error / memahami konsep'], 'tok-cfg'),
    /1 pilihan/
  );
});

test('v2.0 AppsScriptAdapter (mock fetch): CORS text/plain, privacy filter, & error handling', async () => {
  const origFetch = global.fetch;
  const calls = [];
  global.fetch = async (url, init) => {
    calls.push({ url: String(url), init });
    if (String(url).includes('action=questions_public')) {
      return {
        ok: true,
        json: async () => ({
          ok: true,
          questions: [
            { id: 'Q1', nama: 'A', email_privat: 'rahasia@x.id', status: 'PENDING', pertanyaan: 'Sembunyi' },
            { id: 'Q2', nama: 'B', email_privat: 'rahasia2@x.id', status: 'APPROVED', order_no: 1, pertanyaan: 'Tampil' }
          ]
        })
      };
    }
    if (String(url).includes('action=sus_summary')) {
      return { ok: true, json: async () => ({ ok: true, summary: { count: 2, avgScore: 82.5, grade: 'A', label: 'Sangat Baik' } }) };
    }
    return { ok: true, json: async () => ({ ok: true, id: 'SUS-1', score: 85, grade: 'A', label: 'Sangat Baik' }) };
  };
  try {
    const adapter = new Repo.AppsScriptAdapter('https://script.example.com/exec');
    const pub = await adapter.fetchPublicQuestions();
    assert.equal(pub.questions.length, 1);
    assert.equal('email_privat' in pub.questions[0], false);

    const susRes = await adapter.submitSusResponse({ role: 'Dosen', answers: [5, 1, 4, 2, 5, 1, 5, 2, 4, 1] });
    assert.equal(susRes.grade, 'A');
    assert.equal(susRes.label, 'Sangat Baik');
    const postCall = calls.find((c) => c.init && c.init.method === 'POST');
    assert.equal(postCall.init.headers['Content-Type'], 'text/plain;charset=utf-8');
    const parsedBody = JSON.parse(postCall.init.body);
    assert.equal(parsedBody.action, 'sus_submit');
    assert.equal(parsedBody.sus_variant, 'all-positive');
    assert.equal(typeof parsedBody.score, 'number');

    const sus = await adapter.fetchSusSummary();
    assert.equal(sus.summary.count, 2);

    global.fetch = async () => ({ ok: false, status: 500, json: async () => ({ ok: false, error: 'Server error' }) });
    await assert.rejects(() => adapter.fetchSusSummary());

    const fs = require('node:fs');
    const path = require('node:path');
    const gsSource = fs.readFileSync(path.join(__dirname, '..', 'backend', 'Code.gs'), 'utf8');
    assert.match(gsSource, /function gradeSusScore_/);
    assert.match(gsSource, /grade:\s*g\.grade,\s*label:\s*g\.label/);
  } finally {
    global.fetch = origFetch;
  }
});

test('v2.0 SlideRendererRegistry (Open/Closed): 17 slide terdaftar & ekstensi Slide 18 tanpa ubah controller', () => {
  const { SlideRendererRegistry, helpers } = require('../src/slides/slideRegistry.js');
  const { registerOpeningSlides } = require('../src/slides/openingSlides.js');
  const { registerResearchSlides } = require('../src/slides/researchSlides.js');
  const { registerSoftwareSlides } = require('../src/slides/softwareSlides.js');
  const { registerCodeAndClosingSlides } = require('../src/slides/codeAndClosingSlides.js');

  const reg = new SlideRendererRegistry();
  registerOpeningSlides(reg, helpers);
  registerResearchSlides(reg, helpers);
  registerSoftwareSlides(reg, helpers);
  registerCodeAndClosingSlides(reg, helpers);

  assert.equal(reg.listIds().length, 17);
  const baseCtx = {
    esc: Core.escapeHtml,
    config: APP_CONFIG,
    core: Core,
    data: Data,
    state: { s3Step: 1, pollSlideTopicId: 'poll_lang', researchEngineId: 'rule', s9Tab: 'so2025', s12Case: 'config', s13Lang: 'ts', s14Lang: 'ts', pollData: {}, publicQuestions: [], aiImageStatus: {} }
  };
  for (let i = 1; i <= 17; i++) {
    const html = reg.render(i, { ...baseCtx, meta: Data.SLIDES[i - 1] });
    assert.ok(html.length > 100, `Slide ${i} harus menghasilkan HTML valid`);
  }

  // Bukti Open/Closed: tambah Slide 18 baru cukup via register()
  reg.register(18, ({ esc }) => `<section>${esc('Slide Tambahan')}</section>`);
  assert.equal(reg.has(18), true);
  assert.ok(reg.render(18, baseCtx).includes('Slide Tambahan'));
});

test('v2.1 PresentationTimer, durasi 17 slide (60-90 menit), UML 3-tab, C4 4-level, & Slide 02', () => {
  const { formatDuration, evaluateSlideTimerState, PresentationTimer } = require('../src/components/presentationTimer.js');

  assert.equal(formatDuration(0), '00:00');
  assert.equal(formatDuration(125), '02:05');
  assert.equal(formatDuration(3665), '1:01:05');

  assert.equal(evaluateSlideTimerState(240, 4).status, 'normal');
  assert.equal(evaluateSlideTimerState(241, 4).status, 'warning');
  assert.equal(evaluateSlideTimerState(540, 4).status, 'warning');
  assert.equal(evaluateSlideTimerState(541, 4).status, 'danger');

  let fakeNow = 10000;
  const mockTimer = new PresentationTimer({ slides: Data.SLIDES, nowFn: () => fakeNow });
  mockTimer.start(1); // Slide 02 (4 min)
  fakeNow += 300000; // +5 min -> lewat 1 min (warning)
  assert.equal(mockTimer.getState().status, 'warning');
  assert.equal(mockTimer.getState().totalSec, 300);

  fakeNow += 300000; // +10 min total -> lewat 6 min (danger)
  assert.equal(mockTimer.getState().status, 'danger');

  mockTimer.setSlide(2); // Pindah Slide 03 -> kotak warning hilang, total tetap jalan!
  assert.equal(mockTimer.getState().status, 'normal');
  assert.equal(mockTimer.getState().slideSec, 0);
  assert.equal(mockTimer.getState().totalSec, 600);

  mockTimer.stop();
  assert.equal(mockTimer.getState().running, false);

  const totalMin = Data.SLIDES.reduce((sum, s) => sum + (Number(s.durationMin) || 0), 0);
  assert.ok(totalMin >= 60 && totalMin <= 90, `Total durasi 17 slide harus 60-90 menit, dapat ${totalMin}`);
  assert.equal(Data.SLIDES[1].title, 'Rekap 5 Polling Pra-Acara');

  const umlHtml = Examples.EXAMPLES.uml.html;
  assert.ok(umlHtml.includes('data-ex-panel="usecase"') && umlHtml.includes('data-ex-panel="sequence"') && umlHtml.includes('data-ex-panel="class"'));
  assert.ok(umlHtml.includes('Use Case Diagram') && umlHtml.includes('Sequence Diagram') && umlHtml.includes('Class Diagram'));

  const c4Html = Examples.EXAMPLES.c4.html;
  assert.ok(c4Html.includes('C1 — Context') && c4Html.includes('C2 — Container') && c4Html.includes('C3 — Component') && c4Html.includes('C4 — Code'));
  assert.ok(c4Html.includes('bukan C3') && c4Html.includes('Simon Brown'));
});

test('v2.2 Mermaid, keyword examples, SLIDE_KEYWORDS sinkron, Slide 13/14 zoom & side-by-side, Slide 15', () => {
  assert.ok(Examples.EXAMPLES.mermaid && Examples.EXAMPLES.mermaid.html.includes('flowchart LR'));
  assert.ok(Examples.KEYWORDS_DICT.mermaid, 'KEYWORDS_DICT wajib memuat mermaid');
  assert.ok(Examples.EXAMPLES.modul_terukur.html.includes('RuleBasedPredictor') && Examples.EXAMPLES.modul_terukur.html.includes('RandomForestPredictor') && Examples.EXAMPLES.modul_terukur.html.includes('LocalLLMHybridPredictor'));

  // Semua ex.key pada KEYWORDS_DICT[id].examples wajib valid ada di EXAMPLES
  let linkedCount = 0;
  Object.values(Examples.KEYWORDS_DICT).forEach((kw) => {
    if (Array.isArray(kw.examples)) {
      kw.examples.forEach((ex) => {
        assert.ok(Examples.EXAMPLES[ex.key], `Keyword ${kw.id} merujuk example hilang: ${ex.key}`);
        linkedCount += 1;
      });
    }
  });
  assert.ok(linkedCount >= 10, `Minimal 10 tautan contoh di Kata Kunci, dapat ${linkedCount}`);

  // Zero orphan SLIDE_KEYWORDS
  Object.entries(Examples.SLIDE_KEYWORDS).forEach(([sid, ids]) => {
    ids.forEach((id) => assert.ok(Examples.KEYWORDS_DICT[id], `Slide ${sid} orphan keyword: ${id}`));
  });

  // Slide 15 title
  assert.equal(Data.SLIDES[14].title, '4 Langkah Awal Perubahan');

  // Render Slide 13, 14, 15 via SlideRendererRegistry
  const { SlideRendererRegistry, helpers } = require('../src/slides/slideRegistry.js');
  const { registerCodeAndClosingSlides } = require('../src/slides/codeAndClosingSlides.js');
  const reg = new SlideRendererRegistry();
  registerCodeAndClosingSlides(reg, helpers);
  const ctx = { esc: Core.escapeHtml, config: APP_CONFIG, core: Core, data: Data, state: { s13Lang: 'ts', s14Lang: 'ts', publicQuestions: [] } };

  const s13 = reg.render(13, { ...ctx, meta: Data.SLIDES[12] });
  assert.ok(s13.includes('data-action="s13-zoom" data-value="bad"') && s13.includes('data-action="s13-zoom" data-value="good"'));

  const s14 = reg.render(14, { ...ctx, meta: Data.SLIDES[13] });
  assert.ok(s14.includes('data-action="s14-zoom" data-value="before"') && s14.includes('data-action="s14-zoom" data-value="after"'));
  assert.ok(s14.includes('s-node is-role') && !s14.includes('s-node is-accent'));
  assert.ok(s14.includes('God Controller') && !s14.includes('1.500 Baris'));

  const s15 = reg.render(15, { ...ctx, meta: Data.SLIDES[14] });
  assert.ok(s15.includes('4 Langkah Awal Perubahan'));
});

test('v2.3 Blueprints, 5 contoh baru, Slide 07/09/10/11/13-15, ZoomView Berdampingan', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');

  // 1. RANCANGAN_PORTAL_UNUHA.md lengkap dengan Mermaid
  const bp = fs.readFileSync(path.join(root, 'RANCANGAN_PORTAL_UNUHA.md'), 'utf8');
  ['flowchart', 'sequenceDiagram', 'classDiagram', 'erDiagram'].forEach((k) => {
    assert.ok(bp.includes(k), `RANCANGAN_PORTAL_UNUHA.md wajib memuat ${k}`);
  });

  // 2. 7 modal contoh baru (v2.3 + v2.4) & semua tautan contoh di KEYWORDS_DICT valid
  ['iso_maintainability', 'perf_rps_p95', 'env_security', 'error_friendly', 'readme_template', 'domain_validation', 'split_controller'].forEach((k) => {
    assert.ok(Examples.EXAMPLES[k], `EXAMPLES wajib memuat ${k}`);
  });
  Object.values(Examples.KEYWORDS_DICT).forEach((kw) => {
    if (Array.isArray(kw.examples)) {
      kw.examples.forEach((ex) => assert.ok(Examples.EXAMPLES[ex.key], `Missing example ${ex.key} on ${kw.id}`));
    }
  });

  // 3. Slide 07, 09, 10, 11, 13, 14, 15
  const { SlideRendererRegistry, helpers } = require('../src/slides/slideRegistry.js');
  const { registerResearchSlides } = require('../src/slides/researchSlides.js');
  const { registerSoftwareSlides } = require('../src/slides/softwareSlides.js');
  const { registerCodeAndClosingSlides } = require('../src/slides/codeAndClosingSlides.js');
  const reg = new SlideRendererRegistry();
  registerResearchSlides(reg, helpers);
  registerSoftwareSlides(reg, helpers);
  registerCodeAndClosingSlides(reg, helpers);
  const ctx = { esc: Core.escapeHtml, config: APP_CONFIG, core: Core, data: Data, state: { s9Tab: 'so2025', s12Case: 'config', s13Lang: 'ts', s14Lang: 'ts', publicQuestions: [] } };

  const s07 = reg.render(7, { ...ctx, meta: Data.SLIDES[6] });
  assert.ok(s07.includes('modul_terukur') && s07.includes('iso_maintainability') && s07.includes('perf_rps_p95') && s07.includes('sus'));

  const s09 = reg.render(9, { ...ctx, meta: Data.SLIDES[8] });
  assert.ok(s09.includes('WhatsApp') && s09.includes('Gojek') && s09.includes('Spotify') && s09.includes('Mobile Legends'));
  assert.ok(s09.includes('Tren Bahasa Pemrograman di Industri'));

  const s10 = reg.render(10, { ...ctx, meta: Data.SLIDES[9] });
  assert.ok(s10.includes('3 Lapisan Bersih:'));

  const s11 = reg.render(11, { ...ctx, meta: Data.SLIDES[10] });
  assert.ok(s11.includes('env_security') && s11.includes('domain_validation') && !s11.includes('data-value="uml"') && s11.includes('error_friendly') && s11.includes('readme_template'));

  const s13 = reg.render(13, { ...ctx, meta: Data.SLIDES[12] });
  const s14 = reg.render(14, { ...ctx, meta: Data.SLIDES[13] });
  assert.ok(s13.includes('BEFORE • BUKAN CLEAN CODE') && s13.includes('AFTER • CLEAN CODE'));
  assert.ok(s14.includes('BEFORE • BUKAN CLEAN CODE') && s14.includes('AFTER • CLEAN CODE'));
  assert.ok(s14.includes('s-diagram-stack') && s14.includes('BEFORE:') && s14.includes('AFTER:') && s14.includes('is-danger'));

  const s15 = reg.render(15, { ...ctx, meta: Data.SLIDES[14] });
  assert.ok(s15.includes('mermaid') && s15.includes('split_controller') && s15.includes('iso_maintainability') && s15.includes('sus'));

  // 4. ZoomView mendukung mode both (berdampingan), bad, & good
  const { buildZoomContent } = require('../src/components/zoomView.js');
  const zBoth = buildZoomContent({ scope: 's14', mode: 'both', data: Data, config: APP_CONFIG, state: ctx.state, esc: Core.escapeHtml, renderCodeLines: helpers.renderCodeLines });
  assert.equal(zBoth.isBoth, true);
  assert.ok(zBoth.html.includes('zoom-compare-grid') && zBoth.html.includes('BEFORE • BUKAN CLEAN CODE') && zBoth.html.includes('AFTER • CLEAN CODE'));
});

test('v2.5 Kata Kunci sync 2 arah, ArchitectureView, & akurasi kontrak dokumen', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');

  // 1. 0 bidirectional drift antara KEYWORDS_DICT[id].slides dan SLIDE_KEYWORDS[n]
  const dict = Examples.KEYWORDS_DICT;
  const map = Examples.SLIDE_KEYWORDS;
  assert.equal(Object.keys(dict).length, 67, `KEYWORDS_DICT harus memuat 67 kata kunci, dapat ${Object.keys(dict).length}`);
  assert.equal(Object.keys(Examples.EXAMPLES).length, 16, `EXAMPLES harus memuat 16 contoh, dapat ${Object.keys(Examples.EXAMPLES).length}`);

  const inDictNotInSlide = [];
  Object.entries(dict).forEach(([id, kw]) => {
    (kw.slides || []).forEach((s) => {
      if (!Array.isArray(map[s]) || !map[s].includes(id)) inDictNotInSlide.push(`${id}->S${s}`);
    });
  });
  const inSlideNotInDict = [];
  Object.entries(map).forEach(([sStr, ids]) => {
    const sNum = Number(sStr);
    ids.forEach((id) => {
      assert.ok(dict[id], `SLIDE_KEYWORDS[${sStr}] merujuk keyword hilang: ${id}`);
      if (!Array.isArray(dict[id].slides) || !dict[id].slides.includes(sNum)) {
        inSlideNotInDict.push(`S${sStr}->${id}`);
      }
    });
  });
  assert.deepEqual(inDictNotInSlide, [], `Drift KEYWORDS_DICT.slides -> SLIDE_KEYWORDS: ${inDictNotInSlide.join(', ')}`);
  assert.deepEqual(inSlideNotInDict, [], `Drift SLIDE_KEYWORDS -> KEYWORDS_DICT.slides: ${inSlideNotInDict.join(', ')}`);

  // 2. 5 istilah baru & 0 tautan contoh putus
  ['composition', 'separation-of-concerns', 'p50', 'cwe-1236', 'wireframe'].forEach((k) => {
    assert.ok(dict[k], `KEYWORDS_DICT wajib memuat istilah v2.5 "${k}"`);
  });
  Object.values(dict).forEach((kw) => {
    (kw.examples || []).forEach((ex) => {
      assert.ok(Examples.EXAMPLES[ex.key], `Keyword ${kw.id} merujuk example hilang: ${ex.key}`);
    });
  });

  // 3. ArchitectureView memakai kontrak aktual kode (tanpa choices_json / SET_ORDER)
  const Arch = require('../src/components/architectureView.js');
  assert.ok(Arch.SCORECARD.length >= 5);
  const allBpHtml = Arch.BP_TABS.map((t) => Arch.buildBpPanelHtml(t.id, Core.escapeHtml)).join('\n');
  ['pilihan_json', 'submitPollVote', 'moderateQuestion(pin, actionPayload)', 'MARK_ANSWERED'].forEach((tok) => {
    assert.ok(allBpHtml.includes(tok), `ArchitectureView wajib memuat "${tok}"`);
  });
  assert.ok(!allBpHtml.includes('choices_json'), 'ArchitectureView tidak boleh memuat choices_json');
  assert.ok(!allBpHtml.includes('SET_ORDER'), 'ArchitectureView tidak boleh memuat SET_ORDER');

  // 4. Sinkronisasi kontrak pada dokumen Markdown utama
  const rancangan = fs.readFileSync(path.join(root, 'RANCANGAN_PORTAL_UNUHA.md'), 'utf8');
  const bukti = fs.readFileSync(path.join(root, 'BUKTI_NYATA_PORTAL_UNUHA.md'), 'utf8');
  assert.ok(rancangan.includes('pilihan_json') && !rancangan.includes('choices_json'));
  assert.ok(bukti.includes('pilihan_json') && !bukti.includes('choices_json'));
  assert.ok(rancangan.includes('submitPollVote') && rancangan.includes('MARK_ANSWERED'));
  assert.ok(!rancangan.includes('SET_ORDER') && !/\bREPLY\b/.test(rancangan));
});

test('v2.7 Clean-Code Guard: seluruh 20 berkas JS logika (non-data) <= 550 baris', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');
  const logicFiles = [
    'src/config.js',
    'src/core/pure.js',
    'src/repositories/dataAdapter.js',
    'src/slides/slideRegistry.js',
    'src/slides/openingSlides.js',
    'src/slides/researchSlides.js',
    'src/slides/softwareSlides.js',
    'src/slides/codeAndClosingSlides.js',
    'src/components/searchToolbar.js',
    'src/components/presentationTimer.js',
    'src/components/keywordsView.js',
    'src/components/zoomView.js',
    'src/components/architectureView.js',
    'src/components/mediaView.js',
    'src/components/pollView.js',
    'src/components/qaView.js',
    'src/components/researchToolsView.js',
    'src/services/deckController.js',
    'src/services/portalController.js',
    'src/main.js'
  ];
  assert.equal(logicFiles.length, 20);
  logicFiles.forEach((rel) => {
    const lines = fs.readFileSync(path.join(root, rel), 'utf8').split(/\r?\n/).length;
    assert.ok(lines <= 550, `${rel} terlalu panjang (${lines} baris > 550)`);
  });
});

test('v2.6 Guard Bedah Arsitektur lokal-only & paket handoff NotebookLM', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');

  // 1. Deteksi lingkungan lokal (fail-closed untuk domain publik)
  assert.equal(Core.isLocalPreviewEnvironment({ protocol: 'file:', hostname: '' }), true);
  assert.equal(Core.isLocalPreviewEnvironment({ protocol: 'http:', hostname: 'localhost' }), true);
  assert.equal(Core.isLocalPreviewEnvironment({ protocol: 'http:', hostname: '127.0.0.1' }), true);
  assert.equal(Core.isLocalPreviewEnvironment({ protocol: 'http:', hostname: '::1' }), true);
  assert.equal(Core.isLocalPreviewEnvironment({ protocol: 'http:', hostname: '[::1]' }), true);
  assert.equal(Core.isLocalPreviewEnvironment({ protocol: 'http:', hostname: '' }), true);
  assert.equal(Core.isLocalPreviewEnvironment({ protocol: 'https:', hostname: 'rakhmatdedigaiasistenngoding-crypto.github.io' }), false);
  assert.equal(Core.isLocalPreviewEnvironment({ protocol: 'https:', hostname: 'unuha.ac.id' }), false);
  assert.equal(Core.isLocalPreviewEnvironment(null), false);
  assert.equal(Core.isLocalPreviewEnvironment({}), false);

  // 2. index.html fail-closed: tombol nav & section Bedah Arsitektur berstatus hidden sejak HTML awal
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.ok(html.includes('data-portal-tab="architecture" hidden'), 'Tombol nav Bedah Arsitektur wajib default hidden');
  assert.ok(html.includes('id="section-architecture" class="portal-section" hidden'), 'Section Bedah Arsitektur wajib default hidden');
  const portalCss = fs.readFileSync(path.join(root, 'styles', 'portal.css'), 'utf8');
  assert.ok(portalCss.includes('.nav-tab[hidden], .portal-section[hidden]'), 'CSS wajib memaksa display:none pada [hidden]');

  // 3. Paket handoff NotebookLM lengkap, bebas PIN/PII email/meta-instruksi
  const handoffFiles = [
    'NOTEBOOKLM_SOURCE_UNUHA_2026.md',
    'SERIES_CHARACTER_BIBLE.md',
    'PROMPT_SLIDE_BERCERITA_NOTEBOOKLM.txt',
    'PROMPT_KOMIK_NOTEBOOKLM.txt',
    'PANDUAN_UPLOAD_NOTEBOOKLM.md'
  ];
  handoffFiles.forEach((name) => {
    const p = path.join(root, 'notebooklm_handoff', name);
    assert.ok(fs.existsSync(p), `Berkas handoff wajib ada: ${name}`);
    const content = fs.readFileSync(p, 'utf8');
    assert.ok(content.trim().length > 200, `Berkas handoff tidak boleh kosong: ${name}`);
    assert.ok(!content.includes('UNUHA2026'), `${name} tidak boleh memuat PIN demo`);
    assert.ok(!/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(content), `${name} tidak boleh memuat email PII mentah`);
    assert.ok(!/\bgaptek\b/i.test(content), `${name} tidak boleh memuat meta-instruksi "gaptek"`);
  });
});

test('v2.7 Media Cerita: extractYouTubeVideoId, 10 halaman komik Opsi 2A, PDF ringan, & .gitignore', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');

  // 1. Validasi extractYouTubeVideoId (anti-injeksi iframe)
  assert.equal(Core.extractYouTubeVideoId('dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(Core.extractYouTubeVideoId('https://youtu.be/dQw4w9WgXcQ?t=12'), 'dQw4w9WgXcQ');
  assert.equal(Core.extractYouTubeVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&ab=1'), 'dQw4w9WgXcQ');
  assert.equal(Core.extractYouTubeVideoId('https://www.youtube.com/embed/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(Core.extractYouTubeVideoId('https://youtube.com/shorts/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(Core.extractYouTubeVideoId('javascript:alert(1)'), '');
  assert.equal(Core.extractYouTubeVideoId('ftp://youtube.com/watch?v=dQw4w9WgXcQ'), '');
  assert.equal(Core.extractYouTubeVideoId('https://evil.example/watch?v=dQw4w9WgXcQ'), '');
  assert.equal(Core.extractYouTubeVideoId('pendek'), '');
  assert.equal(Core.extractYouTubeVideoId(APP_CONFIG.MEDIA.videoYoutubeUrl), 'ADDnfg6weec');
  assert.equal(Core.extractYouTubeVideoId(''), '');

  // 2. 10 halaman WebP ringan & PDF unduhan berstempel resmi
  const pages = APP_CONFIG.MEDIA.comicPages;
  assert.equal(pages.length, 10);
  let totalWebp = 0;
  pages.forEach((p, idx) => {
    assert.equal(p.page, idx + 1);
    const full = path.join(root, p.src.replace(/^\.\//, ''));
    assert.ok(fs.existsSync(full), `File komik hilang: ${p.src}`);
    totalWebp += fs.statSync(full).size;
  });
  assert.ok(totalWebp < 6 * 1024 * 1024, `Total 10 WebP harus < 6 MB, dapat ${(totalWebp / 1048576).toFixed(2)} MB`);

  const pdfPath = path.join(root, APP_CONFIG.MEDIA.comicPdfUrl.replace(/^\.\//, ''));
  assert.ok(fs.existsSync(pdfPath), 'PDF komik ringan wajib ada');
  assert.ok(fs.statSync(pdfPath).size < 10 * 1024 * 1024, 'PDF komik ringan harus < 10 MB');

  // 3. .gitignore melindungi repo dari 2 file master besar
  const gi = fs.readFileSync(path.join(root, '.gitignore'), 'utf8');
  assert.ok(gi.includes('assets/media/Smart_Research_Clean_Software.mp4'));
  assert.ok(gi.includes('assets/media/Komik - Dari_Tugas_Kuliah_Jadi_Riset_Nyata.pdf'));

  // 4. Placeholder lama Tahap 3 sudah diganti komponen MediaView
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.ok(!html.includes('Tahap 3 (Pasca-Finalisasi Materi)'));
  assert.ok(html.includes('id="mediaLiveShowcase"'));
});

test('v3.0 Live AppsScriptAdapter wiring: APPS_SCRIPT_URL valid & mode apps-script aktif', () => {
  assert.ok(APP_CONFIG.APPS_SCRIPT_URL.startsWith('https://script.google.com/macros/s/'));
  assert.ok(APP_CONFIG.APPS_SCRIPT_URL.endsWith('/exec'));
  const liveAdapter = Repo.createDataAdapter(APP_CONFIG);
  assert.ok(liveAdapter instanceof Repo.MeasuredDataAdapter);
  assert.equal(liveAdapter.modeName, 'apps-script');
});

test('v3.1 Evaluasi SUS tab, modResearchTools fail-closed, Beranda Media Cerita, & tombol Setujui nonaktif', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');

  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.ok(html.includes('data-portal-tab="sus"'), 'Nav tab Evaluasi SUS wajib ada');
  assert.ok(html.includes('id="section-sus" class="portal-section"'), 'Section Evaluasi SUS wajib ada');
  assert.ok(html.includes('id="modResearchTools" class="research-tools-wrap" hidden'), 'modResearchTools wajib default hidden');
  const homeMatch = html.match(/class="home-cards-grid"[\s\S]*?<\/div>\s*<\/section>/);
  assert.ok(homeMatch && homeMatch[0].includes('data-portal-tab="media"'), 'Beranda Card 3 wajib memuat CTA Buka Media Cerita');
  const pollMatch = html.match(/id="section-polling"[\s\S]*?<\/section>/);
  assert.ok(pollMatch && !pollMatch[0].includes('id="susWidgetContainer"'), 'susWidgetContainer harus pindah ke tab Evaluasi SUS sendiri');
  const susMatch = html.match(/id="section-sus"[\s\S]*?<\/section>/);
  assert.ok(susMatch && susMatch[0].includes('id="susWidgetContainer"'), 'susWidgetContainer wajib ada di #section-sus');

  const QaView = require('../src/components/qaView.js');
  const mockList = {
    innerHTML: '',
    querySelectorAll: () => [],
    querySelector: () => null
  };
  QaView.renderModeratorQueue({
    listEl: mockList,
    questions: [
      { id: 'Q-APP', status: 'APPROVED', order_no: 1, nama: 'A', pertanyaan: 'Tanya 1' },
      { id: 'Q-PEN', status: 'PENDING', order_no: 0, nama: 'B', pertanyaan: 'Tanya 2' },
      { id: 'Q-ANS', status: 'ANSWERED', order_no: 2, nama: 'C', pertanyaan: 'Tanya 3' }
    ],
    activeReplyId: '',
    core: Core,
    onToggleReply: () => {},
    onAction: () => {},
    onSubmitReply: () => {}
  });
  assert.match(mockList.innerHTML, /data-mod-op="APPROVE" data-mod-id="Q-APP"[^>]*disabled>Sudah Disetujui<\/button>/);
  assert.match(mockList.innerHTML, /data-mod-op="APPROVE" data-mod-id="Q-PEN"[^>]*>Setujui \/ Simpan No\.<\/button>/);
  assert.doesNotMatch(mockList.innerHTML, /data-mod-op="APPROVE" data-mod-id="Q-PEN"[^>]*disabled/);
  assert.match(mockList.innerHTML, /data-mod-op="MARK_ANSWERED" data-mod-id="Q-ANS"[^>]*disabled>Sudah Dijawab<\/button>/);

  // Slide 07 bebas tombol duplikat "Contoh 10 Butir SUS" di header, tetap menyimpan tombol kartu bawah
  const { SlideRendererRegistry, helpers } = require('../src/slides/slideRegistry.js');
  const { registerResearchSlides } = require('../src/slides/researchSlides.js');
  const reg = new SlideRendererRegistry();
  registerResearchSlides(reg, helpers);
  const s07 = reg.render(7, { esc: Core.escapeHtml, config: APP_CONFIG, core: Core, data: Data, meta: Data.SLIDES[6], state: {} });
  assert.ok(!s07.includes('Contoh 10 Butir SUS'), 'Slide 07 tidak boleh memiliki tombol duplikat Contoh 10 Butir SUS di header');
  assert.ok(s07.includes('data-value="sus"'), 'Tombol Lihat Contoh SUS di kartu KPI bawah tetap harus ada');
});

test('v3.2 Mobile touch swipe: detectHorizontalSwipe & wiring di Deck + Comic', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');

  assert.equal(Core.detectHorizontalSwipe(300, 200, 120, 210, { elapsedMs: 180 }), 'left');
  assert.equal(Core.detectHorizontalSwipe(100, 200, 280, 215, { elapsedMs: 220 }), 'right');
  assert.equal(Core.detectHorizontalSwipe(200, 200, 165, 205, { elapsedMs: 150 }), '');
  assert.equal(Core.detectHorizontalSwipe(200, 400, 140, 200, { elapsedMs: 180 }), '');
  assert.equal(Core.detectHorizontalSwipe(300, 200, 100, 200, { elapsedMs: 900 }), '');
  assert.equal(Core.detectHorizontalSwipe(NaN, 200, 100, 200), '');

  const deckSrc = fs.readFileSync(path.join(root, 'src', 'services', 'deckController.js'), 'utf8');
  const mediaSrc = fs.readFileSync(path.join(root, 'src', 'components', 'mediaView.js'), 'utf8');
  assert.ok(deckSrc.includes('detectHorizontalSwipe') && deckSrc.includes("'touchstart'") && deckSrc.includes("'touchend'"));
  assert.ok(mediaSrc.includes('detectHorizontalSwipe') && mediaSrc.includes("'touchstart'") && mediaSrc.includes("'touchend'"));
});

test('v3.3 SUS + masukan di luar SUS: diksi seragam, sanitasi, sitasi ID, device, komentar, & Code.gs 9 kolom', async () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');

  // 1. Diksi seragam butir #1 & daftar perangkat
  assert.equal(Core.SUS_ITEMS[0].text, 'Saya rasa saya akan sering menggunakan portal ini.');
  assert.deepEqual([...Core.SUS_DEVICES], ['Laptop / PC', 'Smartphone', 'Tablet']);

  // 2. sanitizeSusFeedback
  const cleanFb = Core.sanitizeSusFeedback({ device: 'Smartphone', contentRating: 5, comment: '  Materi   sangat jelas!  ' });
  assert.deepEqual(cleanFb, { device: 'Smartphone', contentRating: 5, comment: 'Materi sangat jelas!' });
  const badFb = Core.sanitizeSusFeedback({ device: 'Smartwatch', contentRating: 9, comment: 'x'.repeat(600) });
  assert.equal(badFb.device, 'Laptop / PC');
  assert.equal(badFb.contentRating, null);
  assert.equal(badFb.comment.length, 500);

  // 3. LocalDemoAdapter menyimpan metadata di luar skor SUS tanpa mengubah skor baku
  const adapter = new Repo.LocalDemoAdapter({ storageKey: 'test_v33_sus', demoPin: 'PIN', pollTopics: APP_CONFIG.POLL_TOPICS });
  const res = await adapter.submitSusResponse({
    role: 'Mahasiswa',
    device: 'Smartphone',
    answers: [5, 5, 5, 5, 4, 4, 5, 5, 4, 4],
    contentRating: 5,
    comment: 'Swipe di HP lancar, mantap!'
  });
  assert.equal(res.score, 90);
  const saved = adapter.state.susResponses[0];
  assert.equal(saved.device, 'Smartphone');
  assert.equal(saved.contentRating, 5);
  assert.equal(saved.comment, 'Swipe di HP lancar, mantap!');

  // 4. Markup widget ResearchToolsView (All-Positive SUS + hanging indent)
  const ResearchToolsView = require('../src/components/researchToolsView.js');
  const mockContainer = { innerHTML: '', querySelector: () => null };
  ResearchToolsView.renderSusWidget({ container: mockContainer, core: Core, susSummary: res.summary, onSubmit: () => {}, onNotify: () => {} });
  assert.ok(mockContainer.innerHTML.includes('Sauro &amp; Lewis'));
  assert.ok(mockContainer.innerHTML.includes('id="susDeviceInput"'));
  assert.ok(mockContainer.innerHTML.includes('class="sus-pos-note"'));
  assert.ok(!mockContainer.innerHTML.includes('class="sus-neg-alert"'));
  assert.ok(mockContainer.innerHTML.includes('Di Luar Perhitungan Skor SUS'));
  assert.ok(mockContainer.innerHTML.includes('name="sus_content_rating"'));
  assert.ok(mockContainer.innerHTML.includes('id="susCommentInput"'));
  assert.ok(mockContainer.innerHTML.includes('class="sus-qline"') && mockContainer.innerHTML.includes('class="sus-qtext"'));

  // 5. backend/Code.gs mendukung 9 kolom Evaluasi_SUS, All-Positive default, & sanitasi CWE-1236
  const gs = fs.readFileSync(path.join(root, 'backend', 'Code.gs'), 'utf8');
  assert.ok(gs.includes("'device', 'content_rating', 'comment'"));
  assert.ok(gs.includes('body.sus_variant || \'all-positive\''));
  assert.ok(gs.includes('sanitizeSheetCell_(device)'));
  assert.ok(gs.includes('sanitizeSheetCell_(comment)'));
});
