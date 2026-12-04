# Follow Up Cust

App follow up customer untuk Sales Advisor Toyota (dwi bahasa: Bahasa Malaysia / English).
Buka: **https://mohdridzuan87.github.io/Follow-Up-Customer/** (boleh "Add to Home Screen").

## Ciri
- Utama: customer baru bulan ini, perlu follow up, dokumen pending, skor prestasi (4 kriteria), pipeline, sumber lead.
- Customer: cari nama / telefon / plat, tapis ikut status (Prospect → Pending Dokumen → Pending Processing → LOU → Allocate → Deliver → Disburse, Lost).
- Butiran customer: WhatsApp, telefon, status, senarai dokumen ikut jenis pekerjaan, bank, sejarah.
- Follow up: lewat / hari ini / 7 hari; tekan ✓ bila dah hubungi, peringatan seterusnya 3 hari lagi.
- Model, varian dan warna diambil terus dari [toyota-loan-calculator](https://github.com/mohdridzuan87/toyota-loan-calculator) (`data.js`, `colours.json`). Harga diabaikan. `cars.js` = salinan sandaran bila tiada internet (`node scripts/build-cars.mjs` untuk jana semula).
- Data disimpan dalam phone (localStorage). Pilihan: **simpan dalam Google Drive sendiri** (sign in Google), fail dicipta automatik bernama **Data Follow Up Customer**.
- Salin ke Excel (CSV), backup / import JSON.
- No. IC penuh tidak disimpan (hanya tarikh lahir + 4 digit akhir).

## Sediakan Google Drive (sekali sahaja)
1. Buka https://console.cloud.google.com → cipta projek baharu (cth. "Follow Up Cust").
2. APIs & Services → Library → aktifkan **Google Drive API**.
3. OAuth consent screen → External → isi nama app & email → tambah email anda sebagai **Test user**.
4. Credentials → Create credentials → **OAuth client ID** → jenis **Web application**.
5. Authorized JavaScript origins: `https://mohdridzuan87.github.io`
6. Salin Client ID → tampal dalam `config.js` (`googleClientId`) atau dalam app: Lagi → Google Drive → Client ID → Simpan.

Skop yang diminta: `drive.file` (app hanya nampak fail yang ia cipta sendiri) + email. Token tidak disimpan dalam phone.
Data beberapa phone digabung ikut rekod paling baharu.

## Uji tempatan
```
node scripts/serve.mjs 5188
```
