# Rancangan Lengkap Portal & 17-Slide Deck Kuliah Tamu UNUHA 2026

> **Tujuan Dokumen:** Kumpulan seluruh bentuk rancangan perangkat lunak **untuk website ini sendiri** (C4 Model, UML Use Case / Sequence / Class, ERD 3 Tab Google Sheet, Kontrak API, dan Peta Tata Letak) dalam format **Mermaid** yang langsung tergambar otomatis di GitHub.  
> **Versi:** `v2.5` • **Diperbarui:** `2026-12-28`  
> **Status:** Terhubung dengan menu interaktif **Bedah Arsitektur (`#section-architecture`)** dan 100% sinkron dengan kontrak aktual `src/repositories/dataAdapter.js` & `backend/Code.gs`.

---

## 1. C4 Model Lengkap (C1 Context s.d. C4 Code)

### 1.1 C1 — System Context

```mermaid
flowchart LR
  MHS["Mahasiswa / Peserta<br/>(Browser HP/Laptop)"]
  PAN["Panitia / Moderator<br/>(PIN Rahasia)"]
  NAR["Narasumber<br/>(Presentasi Zoom)"]

  PORTAL["Portal & 17-Slide Deck<br/>Kuliah Tamu UNUHA 2026"]
  GAS["Google Apps Script<br/>Web App (Code.gs)"]
  MAIL["MailApp<br/>(Email Balasan per Penanya)"]

  MHS -->|"Isi Polling, Q&A, SUS,<br/>Baca Kata Kunci"| PORTAL
  PAN -->|"Moderasi, Urutkan No.,<br/>Ekspor CSV/JSON Anonim"| PORTAL
  NAR -->|"Presentasi Fullscreen,<br/>Timer, Laser Merah"| PORTAL
  PORTAL -->|"GET / POST (text/plain CORS-safe)"| GAS
  GAS -->|"Balasan sadar 1 klik"| MAIL
  MAIL -->|"Notifikasi jawaban"| MHS
```

### 1.2 C2 — Containers & Batas Penyimpanan

```mermaid
flowchart TB
  subgraph CLIENT["Browser Pengguna (Zero-Build Static Web App)"]
    HTML["index.html + styles/*.css (4 modul)"]
    JS["src/*.js (Pure Core, Registry, Components, Controllers)"]
    LS["localStorage & sessionStorage<br/>(Mode Demo Offline & State Timer)"]
    HTML --> JS
    JS --> LS
  end

  subgraph CLOUD["Backend Serverless Gratis (Akun Pengelola)"]
    API["Google Apps Script<br/>backend/Code.gs (doGet / doPost)"]
    PROPS["Script Properties<br/>(MODERATOR_PIN, REPLY_TO_EMAIL, dll.)"]
    SHEET["Google Sheet (3 Tab):<br/>Polling_Votes | Pertanyaan | Evaluasi_SUS"]
    API --> PROPS
    API --> SHEET
  end

  JS -->|"HTTPS JSON (atau LocalDemoAdapter)"| API
```

### 1.3 C3 — Component (Modul Frontend)

```mermaid
flowchart LR
  MAIN["main.js<br/>(Composition Root)"]
  PC["PortalController<br/>(<= 550 baris)"]
  DC["DeckController<br/>(<= 550 baris)"]
  CORE["pure.js<br/>(Functional Core)"]
  REG["SlideRendererRegistry<br/>(4 Modul Slide)"]
  COMP["UI Components<br/>(Search, Timer, Keywords, Zoom,<br/>Architecture, Poll, QA, SUS/Export)"]
  MEAS["MeasuredDataAdapter<br/>(Decorator p50/p95)"]

  MAIN --> PC
  MAIN --> DC
  MAIN --> MEAS
  PC --> CORE
  PC --> COMP
  PC --> MEAS
  DC --> CORE
  DC --> REG
  DC --> COMP
```

### 1.4 C4 — Code (Kontrak Inti Adapter & Telemetry)

> Detail class lengkap tersedia pada **Bagian 2.3 (Class Diagram)** di bawah, mengacu pada kontrak `PortalDataAdapter` yang membungkus `LocalDemoAdapter` dan `AppsScriptAdapter` lewat *Decorator* `MeasuredDataAdapter`.

---

## 2. UML Kritis (Use Case, Sequence, & Class Diagram)

### 2.1 Use Case Diagram Portal

```mermaid
flowchart LR
  MHS(("Mahasiswa"))
  PAN(("Panitia / Moderator"))
  NAR(("Narasumber"))

  subgraph SYS["Portal Kuliah Tamu UNUHA 2026"]
    UC1(["Isi 5 Polling Pra-Acara"])
    UC2(["Kirim Pertanyaan Q&A"])
    UC3(["Isi Kuesioner SUS 10 Butir"])
    UC4(["Cari Kata Kunci & Contoh"])
    UC5(["Moderasi & Atur No. Urut Q&A"])
    UC6(["Ekspor Riset Anonim CSV/JSON"])
    UC7(["Presentasi 17 Slide + Timer + Laser"])
  end

  MHS --- UC1
  MHS --- UC2
  MHS --- UC3
  MHS --- UC4
  PAN --- UC5
  PAN --- UC6
  NAR --- UC7
  NAR --- UC4
```

### 2.2 Sequence Diagram (Alur Polling, Q&A, SUS, & Moderasi)

```mermaid
sequenceDiagram
  participant U as Browser (Mahasiswa/Moderator)
  participant P as PortalController
  participant M as MeasuredDataAdapter
  participant A as AppsScriptAdapter / Code.gs
  participant S as Google Sheet (3 Tab)

  U->>P: Kirim Polling / Q&A / SUS
  P->>P: Validasi Input (pure.js) & Anti-XSS
  P->>M: submitPollVote / submitQuestion / submitSusResponse
  M->>A: Catat performance.now() -> POST text/plain
  A->>A: LockService + Validasi Allowlist + Sanitasi CWE-1236
  A->>S: appendRow ke tab sesuai (Polling_Votes / Pertanyaan / Evaluasi_SUS)
  S-->>A: OK
  A-->>M: JSON Response (tanpa email_privat publik)
  M-->>P: Simpan sampel latensi (p50/p95) & return hasil
  P-->>U: Update UI Peringkat / Skor SUS / Toast
```

### 2.3 Class Diagram (Pola Inti: Adapter, Decorator, Factory, & Registry)

```mermaid
classDiagram
  class PortalDataAdapter {
    <<abstract>>
    +fetchPollSummary()
    +submitPollVote(pollId, choices, clientToken, otherText)
    +fetchPublicQuestions()
    +submitQuestion(payload)
    +fetchSusSummary()
    +submitSusResponse(payload)
    +fetchModeratorQuestions(pin)
    +moderateQuestion(pin, actionPayload)
  }
  class LocalDemoAdapter {
    -storageKey
    +resetDemoData()
  }
  class AppsScriptAdapter {
    +baseUrl
  }
  class MeasuredDataAdapter {
    -inner : PortalDataAdapter
    -samples : array
    +getTelemetrySummary()
  }
  class SlideRendererRegistry {
    -renderers : Map
    +register(slideId, fn)
    +render(slideId, ctx)
  }
  class PresentationTimer {
    -running : boolean
    +start(slideIndex)
    +setSlide(slideIndex)
    +stop()
    +getState()
  }

  PortalDataAdapter <|-- LocalDemoAdapter
  PortalDataAdapter <|-- AppsScriptAdapter
  PortalDataAdapter <|-- MeasuredDataAdapter
  MeasuredDataAdapter o-- PortalDataAdapter : membungkus
```

---

## 3. ERD / Skema Data (3 Tab Google Sheet)

```mermaid
erDiagram
  POLLING_VOTES {
    datetime timestamp
    string poll_id
    string pilihan_json
    string client_token
    string other_text
  }
  PERTANYAAN {
    string id PK
    datetime timestamp
    string nama
    string prodi
    string email_privat "Diblokir dari endpoint publik"
    string topik
    string pertanyaan
    string status "PENDING | APPROVED | ANSWERED | HIDDEN"
    string jawaban
    datetime email_sent_at
    int order_no "Urutan manual moderator"
  }
  EVALUASI_SUS {
    string id PK
    datetime timestamp
    string role
    string answers_json "10 nilai Likert 1-5"
    float sus_score "0-100 (Brooke 1996)"
    string client_token
  }
```

---

## 4. Kontrak API Backend (`backend/Code.gs`)

| Metode | `action` | Hak Akses | Deskripsi Ringkas |
| :--- | :--- | :--- | :--- |
| `GET` | `polls` | Publik | Ringkasan suara 5 topik polling & `other_text` teragregasi. |
| `GET` | `questions_public` | Publik | Daftar Q&A berstatus `APPROVED` / `ANSWERED` **tanpa `email_privat`**. |
| `GET` | `sus_summary` | Publik | Ringkasan `count`, `avgScore`, `minScore`, `maxScore`, `grade`, `label` SUS. |
| `POST` | `vote` | Publik | Validasi `VALID_POLLS`, batas pilihan, & sanitasi formula Sheet. |
| `POST` | `ask` | Publik | Validasi honeypot, panjang teks, email opsional, simpan sebagai `PENDING`. |
| `POST` | `sus_submit` | Publik | Hitung skor Brooke (1996) + `gradeSusScore_()`, simpan di tab `Evaluasi_SUS`. |
| `POST` | `mod_list` | PIN | Daftar seluruh antrean Q&A (email dimasking `ab***@domain`). |
| `POST` | `mod_action` | PIN | `APPROVE` / `HIDE` / `ANSWER` (email 1 klik via `MailApp`) / `MARK_ANSWERED`. |

---

## 5. Peta Tata Letak (7 Tab Portal & 17 Slide Dek)

- **7 Tab Portal:** `Beranda` • `Polling Pra-Acara` (+ Widget SUS 10 butir) • `Tanya & Q&A` (+ Panel Moderator, Telemetri `p50/p95`, & 3 Tombol Ekspor Anonim) • `Daftar Pustaka` • `Kata Kunci` (`67` entri + Pencarian Pola Kasir v4 + `16` tombol `Contoh:` + `Kembali ke Slide`, `0` drift 2 arah) • `Bedah Arsitektur` (Scorecard `v2.5`, 5 tab rancangan, kontrol keamanan, telemetri live, batas kejujuran, & panduan template) • `Media Cerita`.
- **17 Slide Dek (80 menit total):**
  - *Pembuka (0/4):* S01 Cover • S02 Rekap 5 Polling • S03 Peta 3 Lapis (*Smart Research → Clean Software → Clean Code*).
  - *Smart Research (1/4):* S04 Sumber Masalah • S05 UML, ERD, C4, & Mermaid • S06 IMRaD & *Pluggable Core* • S07 *Build Once, Harvest Thrice* & 4 Metrik • S08 3 Pagar Etika Riset AI.
  - *Clean Software (2/4):* S09 Aplikasi Sehari-hari & Tren Bahasa • S10 3 Pilar Bersih & 3 Lapisan • S11 Syarat Produk Masyarakat • S12 Era AI & Pembanding Prompt.
  - *Clean Code (3/4):* S13 Enkapsulasi (*Before/After* + Zoom) • S14 *God Controller* (*Before/After* + Zoom).
  - *Penutup (4/4):* S15 4 Langkah Awal Perubahan • S16 Daftar Pustaka • S17 Diskusi & Q&A Live.
