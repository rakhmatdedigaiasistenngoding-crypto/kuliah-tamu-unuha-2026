(function (global) {
  'use strict';

  const REFERENCES = Object.freeze({
    modern: Object.freeze([
      {
        topic: 'Tren Bahasa Global',
        citation: 'Stack Overflow. (2025). 2025 Stack Overflow Developer Survey.',
        relevance: 'Data adopsi industri JS, Python, TS, Java, C#, PHP, Go, & Rust.',
        links: [
          { label: 'survey.stackoverflow.co/2025', url: 'https://survey.stackoverflow.co/2025' }
        ]
      },
      {
        topic: 'Dominasi TypeScript & AI',
        citation: 'GitHub. (2025–2026). Octoverse Report: AI leads TypeScript to #1.',
        relevance: 'Bukti pergeseran ekosistem ke bahasa bertipe statis di era AI.',
        links: [
          { label: 'octoverse.github.com', url: 'https://octoverse.github.com' },
          {
            label: 'GitHub Blog Octoverse 2025',
            url: 'https://github.blog/news-insights/octoverse/octoverse-2025-a-new-developer-joins-github-every-second-as-ai-leads-typescript-to-1/'
          }
        ]
      },
      {
        topic: 'Kualitas Kode Era AI',
        citation: 'GitClear. (2025). AI Copilot Code Quality Research (211M+ Lines Analyzed).',
        relevance: 'Data perubahan rasio copy-paste vs refactoring pada kode nyata.',
        links: [
          { label: 'gitclear.com/ai_code_quality_research', url: 'https://www.gitclear.com/ai_code_quality_research' }
        ]
      },
      {
        topic: 'Stabilitas Delivery AI',
        citation: 'Google DORA. (2025). State of AI-Assisted Software Development.',
        relevance: 'Survei ~5.000 praktisi: "AI is an Amplifier, Not a Fix".',
        links: [
          { label: 'dora.dev/research/2025', url: 'https://www.dora.dev/research/2025' }
        ]
      },
      {
        topic: 'Standar Kualitas Software',
        citation: 'ISO/IEC 25010:2023. Systems and software Quality Requirements and Evaluation (SQuaRE).',
        relevance: 'Acuan standar terbaru metrik Maintainability & kualitas produk.',
        links: [
          { label: 'iso.org/standard/81611.html', url: 'https://www.iso.org/standard/81611.html' }
        ]
      }
    ]),
    foundational: Object.freeze([
      {
        topic: 'Anemic Getter/Setter',
        citation: 'Fowler, M. (2003). Anemic Domain Model.',
        relevance: 'Acuan utama membedakan objek data pasif vs objek penjaga aturan bisnis.',
        links: [
          { label: 'martinfowler.com/bliki/AnemicDomainModel.html', url: 'https://martinfowler.com/bliki/AnemicDomainModel.html' }
        ]
      },
      {
        topic: 'Functional Core, Imperative Shell',
        citation: 'Bernhardt, G. (2012). Boundaries (Destroy All Software).',
        relevance: 'Fondasi arsitektur multi-paradigma OOP + fungsi murni modern.',
        links: [
          { label: 'destroyallsoftware.com/talks/boundaries', url: 'https://www.destroyallsoftware.com/talks/boundaries' }
        ]
      },
      {
        topic: 'Fragile Base Class',
        citation: 'Mikhajlov, L., & Sekerinski, E. (1998). A Study of the Fragile Base Class Problem (ECOOP, LNCS 1445).',
        relevance: 'Bukti formal alasan industri membatasi pewarisan kelas bertingkat dalam.',
        links: [
          { label: 'DOI: 10.1007/bfb0054099', url: 'https://doi.org/10.1007/bfb0054099' }
        ]
      },
      {
        topic: 'System Usability Scale (SUS)',
        citation: 'Brooke, J. (1996). SUS: A quick and dirty usability scale. Taylor & Francis.',
        relevance: 'Instrumen evaluasi kegunaan 10 butir yang luas dipakai di skripsi & jurnal.',
        links: [
          { label: 'DOI: 10.1201/9781498710411-35', url: 'https://doi.org/10.1201/9781498710411-35' }
        ]
      },
      {
        topic: 'Buku Fondasi PBO & Arsitektur',
        citation: 'Gamma et al. (1994) Design Patterns (Addison-Wesley); Bloch, J. (2018) Effective Java (3rd ed.); Martin, R. C. (2017) Clean Architecture (Prentice Hall).',
        relevance: 'Pustaka cetak utama pola Strategy/Adapter/Observer, Composition, & batas arsitektur.',
        links: []
      }
    ])
  });

  const LANGUAGE_STATS_2025 = Object.freeze([
    { label: 'JavaScript', pct: 66.0, group: 'Web', highlight: false },
    { label: 'Python', pct: 57.9, group: 'AI & Backend', highlight: true },
    { label: 'TypeScript', pct: 43.6, group: 'Web & App', highlight: true },
    { label: 'Java', pct: 29.4, group: 'Enterprise', highlight: false },
    { label: 'C#', pct: 27.8, group: 'Enterprise & Game', highlight: false },
    { label: 'PHP', pct: 18.9, group: 'Web Bisnis', highlight: false },
    { label: 'Go', pct: 16.4, group: 'Cloud & Infra', highlight: false },
    { label: 'Rust', pct: 14.8, group: 'Sistem (~72% Admired)', highlight: false }
  ]);

  const RESEARCH_SIM_ENGINES = Object.freeze({
    rule: {
      id: 'rule',
      name: 'RuleBasedPredictor',
      label: 'Aturan Manual (Rule-Based)',
      badge: 'Baseline',
      color: 'amber',
      accuracy: '71.4%',
      f1Score: '0.69',
      latencyMs: '4 ms',
      ramMb: '12 MB',
      pros: 'Cepat, mudah dijelaskan ke mitra UMKM/dosen, tanpa dataset besar.',
      codeNote: 'if (rataPenjualan > stok * 1.4) return "RESTOCK_PRIORITAS";'
    },
    ml: {
      id: 'ml',
      name: 'RandomForestPredictor',
      label: 'Machine Learning Klasik',
      badge: 'Eksperimen A',
      color: 'sky',
      accuracy: '86.2%',
      f1Score: '0.84',
      latencyMs: '38 ms',
      ramMb: '145 MB',
      pros: 'Menangkap pola musiman & interaksi banyak fitur dengan biaya ringan.',
      codeNote: 'const probs = await this.mlClient.predict(featureVector);'
    },
    llm: {
      id: 'llm',
      name: 'LocalLLMHybridPredictor',
      label: 'Model AI / Hybrid Adapter',
      badge: 'Eksperimen B',
      color: 'emerald',
      accuracy: '89.7%',
      f1Score: '0.88',
      latencyMs: '420 ms',
      ramMb: '1.800 MB',
      pros: 'Mampu membaca catatan teks bebas (keluhan/tren), butuh guardrail latensi.',
      codeNote: 'return this.aiAdapter.scoreWithFallback(ctx, this.baseline);'
    }
  });

  const CODE_SLIDE_13 = Object.freeze({
    ts: {
      label: 'TypeScript',
      bad: `class Produk {
  private stok: number = 10;
  getStok() { return this.stok; }
  setStok(nilai: number) { this.stok = nilai; }
}
produk.setStok(-5);`,
      badNotes: [
        'Baris 4: setStok() menerima nilai apa saja tanpa pemeriksaan aturan bisnis.',
        'Baris 6: setStok(-5) lolos tanpa error sehingga data stok menjadi negatif.',
        'Validasi akhirnya terpaksa disalin ulang di banyak controller lain.'
      ],
      good: `class Produk {
  #stok: number = 10;
  kurangiStok(qty: number): void {
    if (qty <= 0) throw new Error('Qty harus positif');
    if (qty > this.#stok) throw new Error('Stok kurang');
    this.#stok -= qty;
  }
}`,
      goodNotes: [
        'Baris 2: Field #stok diproteksi privat sehingga tidak bisa diubah dari luar.',
        'Baris 4–5: Guard otomatis menolak jumlah ≤ 0 atau melebihi sisa stok.',
        'Baris 6: Perubahan stok terjamin sah dan dijaga di satu tempat (Produk).'
      ]
    },
    java: {
      label: 'Java',
      bad: `public class Produk {
  private int stok = 10;
  public int getStok() { return stok; }
  public void setStok(int nilai) { this.stok = nilai; }
}
produk.setStok(-5);`,
      badNotes: [
        'Baris 4: Setter terbuka membolehkan modul luar mengisi stok tidak masuk akal.',
        'Baris 6: Angka negatif (-5) tersimpan langsung tanpa exception.',
        'Sulit memastikan konsistensi data saat aplikasi dikerjakan banyak orang.'
      ],
      good: `public class Produk {
  private int stok = 10;
  public void kurangiStok(int qty) {
    if (qty <= 0) throw new IllegalArgumentException("Qty > 0");
    if (qty > stok) throw new IllegalStateException("Stok kurang");
    this.stok -= qty;
  }
}`,
      goodNotes: [
        'Baris 2: Field stok tersembunyi tanpa setter bebas.',
        'Baris 4–5: Validasi langsung melempar exception spesifik saat input tidak sah.',
        'Baris 6: Operasi pengurangan stok aman dipakai di mana saja.'
      ]
    },
    php: {
      label: 'PHP 8.x',
      bad: `class Produk {
  private int $stok = 10;
  public function getStok(): int { return $this->stok; }
  public function setStok(int $n): void { $this->stok = $n; }
}
$produk->setStok(-5);`,
      badNotes: [
        'Baris 4: setStok() hanya menimpa nilai tanpa menjaga batas domain.',
        'Baris 6: Nilai negatif lolos langsung dan merusak laporan stok.',
        'Aturan bisnis bocor ke berbagai file controller & view.'
      ],
      good: `final class Produk {
  private int $stok = 10;
  public function kurangiStok(int $qty): void {
    if ($qty <= 0) throw new InvalidArgumentException('Qty > 0');
    if ($qty > $this->stok) throw new DomainException('Stok kurang');
    $this->stok -= $qty;
  }
}`,
      goodNotes: [
        'Baris 2: Properti $stok privat dan class ditandai final.',
        'Baris 4–5: Exception memblokir transaksi tidak valid sejak awal.',
        'Baris 6: Status stok selalu konsisten di seluruh aplikasi.'
      ]
    },
    python: {
      label: 'Python',
      bad: `class Produk:
  def __init__(self):
    self._stok = 10
  def set_stok(self, nilai: int):
    self._stok = nilai

produk.set_stok(-5)`,
      badNotes: [
        'Baris 4–5: set_stok() menerima angka apa pun tanpa pengecekan.',
        'Baris 7: Stok -5 tersimpan diam-diam tanpa ValueError.',
        'Tidak ada batas perilaku bisnis di dalam objek Produk.'
      ],
      good: `class Produk:
  def __init__(self, stok: int = 10):
    self.__stok = stok
  def kurangi_stok(self, qty: int) -> None:
    if qty <= 0: raise ValueError("Qty harus > 0")
    if qty > self.__stok: raise ValueError("Stok kurang")
    self.__stok -= qty`,
      goodNotes: [
        'Baris 3: Atribut __stok dilindungi name-mangling agar tidak diubah bebas.',
        'Baris 5–6: Guard menolak nilai qty ≤ 0 atau melebihi stok tersedia.',
        'Baris 7: Pengurangan stok terpusat, mudah dibuatkan unit test.'
      ]
    }
  });

  const CODE_SLIDE_14 = Object.freeze({
    ts: {
      label: 'TypeScript',
      before: `async function checkout(req, res) {
  let total = req.items.reduce((s, i) => s + i.qty * i.harga, 0);
  if (req.kode === 'HEMAT20') total *= 0.8;
  await db.query('INSERT INTO orders ...', [total]);
  await fetch('https://api.midtrans.com/...', { headers: { key: 'SECRET' } });
  await kirimWaGateway(req.hp, 'Lunas: ' + total);
  res.json({ ok: true, total });
}`,
      beforeNotes: [
        'Baris 2–3: Rumus diskon bercampur langsung dengan objek HTTP request.',
        'Baris 4–5: Query SQL & kunci API Midtrans tertulis hardcoded di controller.',
        'Baris 6: Kirim WA sinkron — jika gateway WA gangguan, checkout ikut gagal.'
      ],
      after: `async function checkout(cmd: CheckoutCmd) {
  const total = hitungTotalBersih(cmd.items, cmd.promo);
  const bayar = await paymentGateway.charge(total);
  await orderRepo.save({ ...cmd, total, ref: bayar.id });
  eventBus.publish('order.paid', { hp: cmd.hp, total });
  return { ok: true, total, ref: bayar.id };
}`,
      afterNotes: [
        'Baris 2: Perhitungan dipindah ke fungsi murni — mudah diuji tanpa DB/internet.',
        'Baris 3–4: Midtrans & database diakses lewat Adapter dan Repository terpisah.',
        'Baris 5: Kirim WA dipicu via Event (Observer) agar tidak menghambat transaksi.'
      ]
    },
    java: {
      label: 'Java',
      before: `public void checkout(OrderRequest req) {
  double total = hitungCampurDenganIfElse(req);
  jdbcTemplate.update("INSERT INTO orders VALUES ...", total);
  HttpClient.post("https://api.midtrans.com/...", SECRET_KEY);
  waClient.send(req.getHp(), "Lunas: " + total);
}`,
      beforeNotes: [
        'Baris 2–3: Aturan harga & query SQL menyatu dalam satu metode gemuk.',
        'Baris 4: Vendor pembayaran terikat erat + kunci rahasia rawan bocor.',
        'Baris 5: Gangguan jaringan WA ikut menggagalkan proses penyimpanan pesanan.'
      ],
      after: `public OrderResult checkout(CheckoutCmd cmd) {
  Money total = PricingCore.hitungTotal(cmd.items(), cmd.promo());
  ChargeRes bayar = paymentGateway.charge(total);
  orderRepo.save(cmd, total, bayar.ref());
  eventPublisher.publish(new OrderPaidEvent(cmd.hp(), total));
  return OrderResult.ok(total, bayar.ref());
}`,
      afterNotes: [
        'Baris 2: PricingCore murni mengembalikan tipe Money yang presisi.',
        'Baris 3–4: Kontrak PaymentGateway & OrderRepo memudahkan ganti vendor/mock.',
        'Baris 5: Notifikasi WA berjalan asinkron sebagai pendengar OrderPaidEvent.'
      ]
    },
    php: {
      label: 'PHP 8.x',
      before: `public function checkout(Request $req) {
  $total = 0;
  foreach ($req->items as $i) { $total += $i['harga'] * $i['qty']; }
  if ($req->promo === 'HEMAT20') $total *= 0.8;
  DB::insert('INSERT INTO orders ...', [$total]);
  Http::withHeaders(['key' => 'MIDTRANS_HARDCODED'])->post($url);
  $this->kirimWA($req->hp, "Lunas $total");
}`,
      beforeNotes: [
        'Baris 2–4: Kalkulasi diskon terkunci di controller Laravel/HTTP.',
        'Baris 5–6: Query DB & kredensial Midtrans hardcoded sulit di-unit test.',
        'Baris 7: Kirim WA sinkron menambah latensi & risiko gagal bayar.'
      ],
      after: `public function checkout(CheckoutDTO $cmd): OrderResult {
  $total = PricingCore::hitungTotal($cmd->items, $cmd->promo);
  $bayar = $this->paymentGateway->charge($total);
  $this->orderRepo->save($cmd, $total, $bayar->ref);
  $this->events->dispatch(new OrderPaidEvent($cmd->hp, $total));
  return OrderResult::ok($total, $bayar->ref);
}`,
      afterNotes: [
        'Baris 1–2: Input terstruktur via CheckoutDTO lalu dihitung murni oleh PricingCore.',
        'Baris 3–4: Gateway pembayaran & repository mudah ditukar atau di-mock.',
        'Baris 5: Pengiriman WA dipisah melalui event dispatcher.'
      ]
    },
    python: {
      label: 'Python',
      before: `def checkout(req):
  total = sum(i["harga"] * i["qty"] for i in req["items"])
  if req.get("promo") == "HEMAT20":
    total *= 0.8
  db.execute("INSERT INTO orders ...", (total,))
  requests.post("https://api.midtrans.com/...", headers=KEY)
  kirim_wa(req["hp"], f"Lunas {total}")`,
      beforeNotes: [
        'Baris 2–4: Logika bisnis bergantung langsung pada dict request mentah.',
        'Baris 5–6: Akses DB & HTTP eksternal menempel tanpa abstraksi.',
        'Baris 7: Jika kirim_wa timeout, seluruh transaksi checkout ikut crash.'
      ],
      after: `def checkout(cmd: CheckoutCmd) -> OrderResult:
  total = hitung_total_murni(cmd.items, cmd.promo)
  bayar = payment_gateway.charge(total)
  order_repo.save(cmd, total, bayar.ref)
  event_bus.publish(OrderPaidEvent(cmd.hp, total))
  return OrderResult(ok=True, total=total, ref=bayar.ref)`,
      afterNotes: [
        'Baris 2: Fungsi murni mudah diuji dengan pytest tanpa mock jaringan.',
        'Baris 3–4: Dependency injection memudahkan ganti Midtrans/Xendit/Mock.',
        'Baris 5: Notifikasi WA terpisah lewat event bus.'
      ]
    }
  });

  const AI_COMPARE_CASES = Object.freeze({
    config: {
      id: 'config',
      tabLabel: '1. Config (.env)',
      before: {
        title: 'Prompt Asal ("Vibe Coding")',
        prompt: '"Buatkan fungsi koneksi API cuaca atau AI langsung di kode aplikasi."',
        snippet: `export async function tanyaAI(teks: string) {
  const apiKey = 'sk-live-rahasia-12345';
  const res = await fetch('https://api.contoh.ai/v1/ask', {
    headers: { Authorization: 'Bearer ' + apiKey },
    body: JSON.stringify({ teks })
  });
  return res.json();
}`,
        issues: [
          'Baris 2: Kunci rahasia tertulis di kode dan ikut terunggah ke GitHub.',
          'Jika kunci bocor, orang lain bisa menyalahgunakan kuota & biaya API.',
          'Sulit memakai kunci berbeda untuk mode dev, staging, dan produksi.'
        ]
      },
      after: {
        title: 'Prompt Berpola Clean Software',
        prompt: '"Ambil API key dari environment variable (.env) dengan validasi fail-fast saat aplikasi mulai."',
        snippet: `export function loadApiKey(env = process.env): string {
  const key = env.AI_API_KEY?.trim();
  if (!key) throw new Error('AI_API_KEY belum diatur di .env');
  return key;
}
export async function tanyaAI(teks: string, key = loadApiKey()) {
  return httpClient.post('/v1/ask', { teks }, key);
}`,
        wins: [
          'Baris 1–4: Rahasia aman di .env & langsung memperingatkan jika belum diisi.',
          'Baris 6: Parameter key bisa di-inject sehingga mudah diuji tanpa internet.',
          'Aman diunggah ke repositori publik GitHub tanpa membocorkan kredensial.'
        ]
      }
    },
    discount: {
      id: 'discount',
      tabLabel: '2. Diskon (Pure)',
      before: {
        title: 'Prompt Asal ("Vibe Coding")',
        prompt: '"Buatkan fungsi hitung diskon sekaligus update total di database."',
        snippet: `async function terapkanDiskon(orderId: number, kode: string) {
  const order = await db.query('SELECT * FROM orders WHERE id=' + orderId);
  let total = order.subtotal;
  if (kode === 'HEMAT20') total = total * 0.8;
  await db.query('UPDATE orders SET total=' + total);
  return total;
}`,
        issues: [
          'Baris 2 & 5: SQL concatenation rawan SQL Injection & langsung ubah DB.',
          'Rumus diskon tidak bisa diuji cepat tanpa menyalakan server database.',
          'Baris 5 lupa klausa WHERE sehingga bisa menimpa semua pesanan!'
        ]
      },
      after: {
        title: 'Prompt Berpola Clean Software',
        prompt: '"Pisahkan rumus diskon menjadi pure function tanpa akses database, lalu kembalikan hasil angka baru."',
        snippet: `export function hitungTotalSetelahDiskon(
  subtotal: number,
  kode: string
): number {
  if (subtotal < 0) throw new Error('Subtotal tidak valid');
  const persen = kode === 'HEMAT20' ? 0.2 : 0;
  return Math.round(subtotal * (1 - persen));
}`,
        wins: [
          'Baris 1–7: Fungsi murni tanpa DB — langsung bisa dites dalam milidetik.',
          'Baris 5: Menolak angka subtotal negatif sebelum menyentuh tabel orders.',
          'Satu fungsi bisa dipakai ulang di kasir web, aplikasi HP, maupun laporan.'
        ]
      }
    },
    notify: {
      id: 'notify',
      tabLabel: '3. Notif WA (Adapter)',
      before: {
        title: 'Prompt Asal ("Vibe Coding")',
        prompt: '"Tambahkan kirim pesan WhatsApp setelah siswa atau pembeli selesai mendaftar."',
        snippet: `async function daftarPeserta(data: any) {
  await db.save('peserta', data);
  await fetch('https://vendor-wa-a.com/send', {
    method: 'POST',
    body: JSON.stringify({ to: data.hp, msg: 'Berhasil!' })
  });
  return { ok: true };
}`,
        issues: [
          'Baris 3: Aplikasi terkunci mati ke satu vendor WA tertentu.',
          'Saat unit test dijalankan, pesan WA sungguhan ikut terkirim ke nomor user.',
          'Jika server vendor WA lambat/mati, pendaftaran ikut gagal.'
        ]
      },
      after: {
        title: 'Prompt Berpola Clean Software',
        prompt: '"Gunakan interface Notifier (Adapter Pattern) agar vendor WA mudah ditukar dan bisa memakai MockNotifier saat tes."',
        snippet: `interface Notifier {
  kirim(tujuan: string, pesan: string): Promise<void>;
}
async function daftarPeserta(data: PesertaDTO, notif: Notifier) {
  await pesertaRepo.save(data);
  await notif.kirim(data.hp, 'Pendaftaran berhasil!');
  return { ok: true };
}`,
        wins: [
          'Baris 1–3: Kontrak Notifier memisahkan logika daftar dari detail vendor WA.',
          'Saat ganti ke vendor B atau email, cukup buat adapter baru tanpa ubah alur.',
          'Saat pengujian otomatis, cukup pasang MockNotifier (nol biaya kirim WA).'
        ]
      }
    },
    payment: {
      id: 'payment',
      tabLabel: '4. Checkout Midtrans',
      before: {
        title: 'Prompt Asal ("Vibe Coding")',
        prompt: '"Buatkan kode fitur checkout pembayaran Midtrans lengkap di satu file controller."',
        snippet: `app.post('/checkout', async (req, res) => {
  const key = 'Mid-server-xxxx';
  const total = req.body.total * 0.9;
  await db.query("INSERT INTO orders VALUES (" + total + ")");
  const pay = await axios.post(MIDTRANS_URL, { total, key });
  res.json(pay.data);
});`,
        issues: [
          'Baris 2: API key Midtrans tertulis langsung di kode bisnis dan rawan bocor.',
          'Baris 4: Penggabungan string query membuka celah SQL Injection serius.',
          'Aturan diskon, SQL, dan panggilan HTTP menumpuk — sulit diuji tanpa internet.'
        ]
      },
      after: {
        title: 'Prompt Berpola Arsitektur PBO',
        prompt: '"Buatkan interface PaymentGateway (Strategy Pattern) untuk Midtrans & Xendit, ambil kredensial dari env, pisahkan hitung total sebagai pure function, dan buat unit test mock."',
        snippet: `interface PaymentGateway {
  charge(amount: number, ref: string): Promise<ChargeResult>;
}
class MidtransAdapter implements PaymentGateway {
  constructor(private readonly key = process.env.MIDTRANS_KEY!) {}
  async charge(amount: number, ref: string) { return { ref }; }
}
export const calcTotal = (sub: number, disc: number) => sub * (1 - disc);`,
        wins: [
          'Baris 5: Kredensial aman di environment variable (.env), bukan hardcoded.',
          'Baris 1–4: Mudah menukar vendor Midtrans/Xendit atau memakai Mock saat tes.',
          'Baris 8: Pure function terpisah — bisa di-unit test & diaudit tim/AI.'
        ]
      }
    }
  });

  const AI_COMPARE_FALLBACK = AI_COMPARE_CASES.payment;

  const SLIDES = Object.freeze([
    { id: 1, episode: 'Pembuka', epIndex: '0/4', title: 'Smart Research, Clean Software', shortTitle: 'Cover Resmi', durationMin: 2 },
    { id: 2, episode: 'Pembuka', epIndex: '0/4', title: 'Rekap 5 Polling Pra-Acara', shortTitle: 'Polling Pra-Acara', durationMin: 4 },
    { id: 3, episode: 'Pembuka', epIndex: '0/4', title: 'Peta 3 Lapis: Research → Software → Code', shortTitle: 'Masalah & 3 Lapis', durationMin: 5 },
    { id: 4, episode: 'Smart Research', epIndex: '1/4', title: 'Riset Dimulai dari Masalah Nyata (2 Lapis)', shortTitle: 'Product Discovery', durationMin: 5, researchFocus: 'Fokus Riset: Validasi Masalah & Rumusan Hipotesis' },
    { id: 5, episode: 'Smart Research', epIndex: '1/4', title: 'Merancang Sebelum Ngoding: UML & C4 Model', shortTitle: 'UML & C4 Model', durationMin: 6, researchFocus: 'Fokus Riset: Metodologi & Batas Sistem (Bab III)' },
    { id: 6, episode: 'Smart Research', epIndex: '1/4', title: 'IMRaD & Simulasi Pluggable Research Core', shortTitle: 'Pluggable Core', durationMin: 6, researchFocus: 'Fokus Riset: Variabel Kontrol & Komparasi Metode' },
    { id: 7, episode: 'Smart Research', epIndex: '1/4', title: 'Build Once, Harvest Thrice & 4 Metrik Valid', shortTitle: 'Strategi & Metrik', durationMin: 5, researchFocus: 'Fokus Riset: Pengukuran Metrik & Bukti Bab IV' },
    { id: 8, episode: 'Smart Research', epIndex: '1/4', title: '3 Pagar Emas Etika Riset di Era AI', shortTitle: 'Etika Riset AI', durationMin: 4, researchFocus: 'Fokus Riset: Integritas Data & Reproduksibilitas' },
    { id: 9, episode: 'Clean Software', epIndex: '2/4', title: 'Bukti Aplikasi Populer & Tren Bahasa 2025–2026', shortTitle: 'Bukti & Tren', durationMin: 5 },
    { id: 10, episode: 'Clean Software', epIndex: '2/4', title: 'Arsitektur Clean Software & Multi-Paradigma', shortTitle: '3 Pilar Arsitektur', durationMin: 5 },
    { id: 11, episode: 'Clean Software', epIndex: '2/4', title: 'Syarat Produk Benar-Benar Dipakai Masyarakat', shortTitle: 'Siap Masyarakat', durationMin: 4 },
    { id: 12, episode: 'Clean Software', epIndex: '2/4', title: 'Clean Software di Era AI & Pembanding Prompt', shortTitle: 'Era AI & Compare', durationMin: 6, researchFocus: 'Fokus Riset: Audit Mutu Kode Berbantuan AI' },
    { id: 13, episode: 'Clean Code', epIndex: '3/4', title: 'Prinsip Clean Code, Enkapsulasi, & Anti-Pattern', shortTitle: 'Enkapsulasi', durationMin: 5 },
    { id: 14, episode: 'Clean Code', epIndex: '3/4', title: 'Bedah Kasus: Autopsi Controller Kasir Gemuk', shortTitle: 'Before / After', durationMin: 6, researchFocus: 'Fokus Riset: Uji Maintainability & Isolasi Unit Test' },
    { id: 15, episode: 'Penutup', epIndex: '4/4', title: '4 Langkah Awal Perubahan', shortTitle: 'Langkah Perubahan', durationMin: 3 },
    { id: 16, episode: 'Penutup', epIndex: '4/4', title: 'Daftar Pustaka & Rujukan Terverifikasi', shortTitle: 'Daftar Pustaka', durationMin: 1 },
    { id: 17, episode: 'Penutup', epIndex: '4/4', title: 'Diskusi & Q&A', shortTitle: 'Q&A Live', durationMin: 8 }
  ]);

  const Data = Object.freeze({
    REFERENCES,
    LANGUAGE_STATS_2025,
    RESEARCH_SIM_ENGINES,
    CODE_SLIDE_13,
    CODE_SLIDE_14,
    AI_COMPARE_CASES,
    AI_COMPARE_FALLBACK,
    SLIDES
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Data;
  }
  if (global) {
    global.LecturePortal = global.LecturePortal || {};
    global.LecturePortal.Data = Data;
    global.UNUHA = global.UNUHA || {};
    global.UNUHA.Data = Data;
  }
})(typeof window !== 'undefined' ? window : null);
