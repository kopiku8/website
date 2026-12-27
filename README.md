# KopiKu8 — Website Rasmi

Website HTML/CSS/JS tulen untuk **KopiKu8** dengan gaya editorial moden, memaparkan menu signature, video kempen, promosi & penjana poster PNG, maklumat hubungan pelabur, pakej francais & kiosk, waktu operasi cawangan Malaysia serta kepimpinan korporat.

## Kawalan Keselamatan

- **Tiada ID pangkalan data, emel atau kata laluan** disimpan di dalam kod sumber atau antaramuka awam.
- **Tiada butang log masuk admin atau status CMS** dipaparkan pada halaman awam.
- **Akses pengurusan tersembunyi** (`/#admin`) hanya mengesahkan token secara pelayan melalui `PropertiesService` (`ADMIN_API_TOKEN`) di backend HTTPS yang disahkan (`script.google.com`).
- **CSP ketat, penapisan URL (`safeUrl`), penapisan warna (`safeColor`), perlindungan Formula Injection (CWE-1236)** dan `LockService` pada backend.
- **Pengecualian fail dalaman pada GitHub Pages** — workflow `.github/workflows/deploy-pages.yml` hanya menerbitkan `index.html`, `.nojekyll`, `css/`, `js/` dan `assets/`.
- **Tiada PII peribadi staf** (nombor telefon bimbit / emel peribadi) didedahkan pada direktori awam.

## Konfigurasi Backend (Dalaman Sahaja)

1. Simpan fail [`apps-script/Code.gs`](apps-script/Code.gs) dalam projek Apps Script yang terikat pada Google Sheet **peribadi** anda (jangan kongsi pautan Sheet secara awam).
2. Di Apps Script, buka **Project Settings → Script Properties**, tambah `ADMIN_API_TOKEN` dengan rentetan rawak kuat (minimum 24 aksara).
3. Deploy sebagai **Web app** (*Execute as: Me*, *Who has access: Anyone*) — semua operasi tulis dilindungi secara *fail-closed* oleh token tersebut.
4. Layari `/#admin` untuk mengesahkan endpoint HTTPS dan token sesi.

## Menjalankan Secara Tempatan

```bash
python3 -m http.server 8080
```
