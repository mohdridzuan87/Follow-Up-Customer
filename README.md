# Follow Up Cust

App follow up customer untuk Sales Advisor Toyota (dwi bahasa: Bahasa Malaysia / English).
Buka: **https://mohdridzuan87.github.io/Follow-Up-Customer/** (boleh "Add to Home Screen").

## Ciri
- Utama: customer baru bulan ini, perlu follow up, dokumen pending, skor prestasi (4 kriteria), pipeline, sumber lead.
- Customer: cari nama / telefon / plat, tapis ikut status (Prospect → Pending Dokumen → Pending Processing → LOU → Allocate → Deliver → Disburse, Lost).
- Borang customer: butang **V.O.C** baca gambar/PDF Sijil Pemilikan Kenderaan (JPJ) dalam phone (OCR percuma, `vendor/ocr`) dan isi nama, IC, alamat, model, tahun dan tarikh register. Butang **Add Data From VSO** untuk order VSO.
- Butiran customer: WhatsApp, telefon, status, senarai dokumen ikut jenis pekerjaan, bank, sejarah.
- Follow up: lewat / hari ini / 7 hari; tekan ✓ bila dah hubungi, peringatan seterusnya 3 hari lagi.
- Model, varian dan warna diambil terus dari [toyota-loan-calculator](https://github.com/mohdridzuan87/toyota-loan-calculator) (`data.js`, `colours.json`). Harga diabaikan. `cars.js` = salinan sandaran bila tiada internet (`node scripts/build-cars.mjs` untuk jana semula).
- Data disimpan dalam phone (localStorage). Simpan ke Google Drive sendiri akan muncul bila Client ID app diisi (lihat bawah).
- Salin ke Excel (CSV), backup / import JSON.
- No. IC penuh tidak disimpan (hanya tarikh lahir + 4 digit akhir).

## Google Drive
Semua orang boleh guna app ini terus (data dalam phone sendiri, tiada ruangan Client ID).
Bahagian Google Drive tersembunyi sehingga pemilik app isi `googleClientId` dalam `config.js` (satu Client ID untuk semua pengguna; origin `https://mohdridzuan87.github.io`, skop `drive.file`). Selepas itu setiap pengguna hanya sign in Google dan fail "Data Follow Up Customer" dicipta dalam Drive masing-masing.

## Uji tempatan
```
node scripts/serve.mjs 5188
```
