# KopiKu8 — Website Rasmi & Google Sheet CMS

Website HTML/CSS/JS tulen untuk **KopiKu8** dengan gaya editorial moden ala Starbucks, lengkap dengan **Admin CMS** dan sambungan **Google Sheet** sebagai pangkalan data kandungan (tanpa framework berat).

## Pautan Google Sheet CMS Rasmi

- **Google Sheet**: `KopiKu8 Website CMS`
- **Spreadsheet ID**: `1zWThlBxvyeILhOcuOKR4IdZ1genQbv5AKjPziacgRrg`
- **URL**: https://docs.google.com/spreadsheets/d/1zWThlBxvyeILhOcuOKR4IdZ1genQbv5AKjPziacgRrg/edit

### 11 Tab Sedia Ada di Google Sheet
1. `Menu` — Item minuman, roti/pastri, bijian kopi, harga biasa & diskaun, kalori, gambar dan badge.
2. `Outlets` — Senarai cawangan Malaysia, alamat, telefon, pengurus & ciri.
3. `WaktuKerja` — Jadual waktu buka/tutup **harian (Isnin–Ahad)** bagi setiap outlet + nota khas.
4. `Staf` — Senarai pekerja & pengurus mengikut outlet, jawatan, shift dan hubungan.
5. `CLevel` — Barisan eksekutif C-Level (CEO, CFO, COO, CMO, CTO).
6. `BOD` — Ahli Lembaga Pengarah (Board of Directors) & jawatankuasa.
7. `Promo` — Kempen diskaun, kod baucar & tetapan warna template poster.
8. `Saham` — Harga semasa, harga tutup sebelum, **Harga Beli (Bid)**, **Harga Jual (Ask)**, volum, P/E dan hasil dividen.
9. `SahamSejarah` — Data sejarah harga mengikut tempoh (`1H`, `1M`, `3B`, `1T`) untuk graf interaktif.
10. `Francais` — Pakej harga Express Cart, Kiosk Mall, Café Standard & Flagship Roastery.
11. `Tetapan` — Tajuk hero, slogan, **URL video promosi** (MP4 / YouTube), poster & maklumat HQ.

## Cara Menyambung Website dengan Google Sheet (5 Minit)

1. Buka Google Sheet **KopiKu8 Website CMS**.
2. Pilih menu **Extensions → Apps Script**.
3. Tampal kandungan fail [`apps-script/Code.gs`](apps-script/Code.gs) dan klik **Save**.
4. Klik **Deploy → New deployment → Select type: Web app**:
   - *Execute as*: **Me**
   - *Who has access*: **Anyone**
5. Salin **Web App URL** (`https://script.google.com/macros/s/.../exec`).
6. Di website, klik **Log Masuk Admin → Sambungan Google Sheet**, tampal URL tersebut, tekan **Simpan Tetapan**, kemudian **Tarik Data Dari Sheet** (atau **Hantar Semua ke Sheet**).

> **Pilihan Baca Sahaja (Tanpa Apps Script):** Jika Sheet ditetapkan kepada *"Anyone with the link can view"*, website boleh terus membaca data menggunakan Google Visualization JSON (`gviz/tq?tqx=out:json`) melalui Spreadsheet ID sahaja.

## Akses Demo Admin CMS

- **Emel**: `admin@kopiku8.my`
- **Kata Laluan**: `kopiku8admin`

> *Nota keselamatan:* Log masuk demo di sebelah klien (`js/sheets-cms.js`) disediakan untuk tujuan prototaip dan ujian asas. Untuk laman produksi sebenar, sila pindahkan pengesahan kata laluan ke pelayan (Apps Script token / backend / Firebase Auth).

## Struktur Fail

```text
kopiku8/website/
├── index.html              # Halaman utama + Modal + Panel Admin CMS
├── css/styles.css          # Sistem reka bentuk editorial ala Starbucks
├── js/
│   ├── default-data.js     # Data permulaan sepadan 1:1 dengan tab Google Sheet
│   ├── sheets-cms.js       # Penyambung Google Sheet (Apps Script & gviz/tq)
│   └── app.js              # Logik menu, carta saham, poster PNG, outlet & Admin CRUD
├── apps-script/
│   └── Code.gs             # Backend Web App Google Apps Script
└── assets/images/          # Fotografi editorial KopiKu8
```

## Cara Melancarkan Secara Tempatan

Tiada `npm install` diperlukan:

```bash
python3 -m http.server 8080
```

Kemudian buka `http://localhost:8080` dalam pelayar anda.
