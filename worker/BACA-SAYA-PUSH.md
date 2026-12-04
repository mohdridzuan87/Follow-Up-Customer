# Notifikasi push walaupun app ditutup (Cloudflare Worker `fuc-push`, percuma)

Tanpa Worker ini, notifikasi hanya muncul bila app dibuka (iPhone) atau bila Chrome Android benarkan
tugas latar belakang. Dengan Worker ini, **pelayan** hantar peringatan pada jam yang dipilih, jadi ia sampai ke
phone walaupun app tidak dibuka, termasuk iPhone (iOS 16.4 ke atas, app mesti dipasang ke Home Screen).

Apa yang disimpan dalam Cloudflare Wan sendiri (KV): kunci VAPID Worker, alamat langganan push setiap phone,
dan senarai peringatan setahun (nama customer, kereta, tarikh). **Tiada** telefon customer, IC, emel atau alamat.
Matikan notifikasi dalam app untuk padam rekod phone itu.

Tiada pemboleh ubah atau secret diperlukan: Worker menjana kunci VAPID sendiri pada permintaan pertama.

> **Status (5 Dis 2026): sudah dideploy** pada akaun Cloudflare Wan: KV `fuc-push-kv`, Worker `fuc-push`
> (binding `FUC_KV`, cron `30 * * * *` iaitu setiap 60 minit pada minit :30; dikemas kini 5 Dis 2026: masa lalai 09:30, setiap peringatan dihantar 2 kali sehari). Diuji hujung ke hujung (daftar, hantar push, padam). Langkah di bawah
> hanya diperlukan jika Wan perlu membina semula. Jika kod `push-worker.js` diubah, tampal semula dan Deploy.

## Langkah (±5 minit, di dash.cloudflare.com)

1. **Buat KV namespace:** Storage & databases → **KV** → **Create** → nama `fuc-push-kv` → Add.
2. **Buat Worker:** Workers & Pages → **Create → Create Worker** → nama tepat **`fuc-push`** → **Deploy**.
   (Nama mesti `fuc-push` supaya URL jadi `https://fuc-push.mohdridzuanjasni.workers.dev`, yang sudah ada dalam `config.js`.)
3. Tekan **Edit code** → padam kod contoh → tampal seluruh isi **`worker/push-worker.js`** → **Deploy**.
4. **Sambung KV:** Worker `fuc-push` → **Settings → Bindings → Add → KV namespace**.
   Variable name: **`FUC_KV`** (huruf besar, tepat), namespace: `fuc-push-kv` → Deploy.
5. **Jadual (cron):** Worker `fuc-push` → **Settings → Trigger Events → Cron Triggers → Add** → `30 * * * *` (setiap 60 minit, pada minit :30).
6. **Semak:** buka `https://fuc-push.mohdridzuanjasni.workers.dev/` dalam browser. Mesti papar `"configured":true`.
   Kalau papar `kv_not_bound`, ulang langkah 4.

## Hidupkan di phone

1. Buka app dan tunggu versi baharu dimuat (tutup dan buka sekali lagi jika perlu).
2. Pergi ke **Settings → Notifikasi phone → Hidupkan notifikasi** dan benarkan.
   - **iPhone:** pasang app ke Home Screen dahulu (Share → Add to Home Screen), buka dari ikon itu, kemudian hidupkan.
3. Kad akan tulis **"Notifikasi push aktif"**. Tekan **Uji notifikasi**: notifikasi mesti muncul dalam beberapa saat.
4. Ulang di setiap phone/tablet.

## Soalan lazim

- **Kad tulis "Push belum disambung ke pelayan"?** Worker belum dideploy / KV belum disambung, atau tiada internet.
  Semak langkah 6. Router rumah Wan menukar `workers.dev` ke 127.0.0.1 (lihat `BACA-SAYA.md`): cuba guna data
  mudah alih atau Private DNS `one.one.one.one`. Push dari Cloudflare ke phone tidak melalui router, jadi hanya
  pendaftaran awal terjejas.
- **Berapa kali sehari?** Setiap peringatan dihantar **2 kali** pada hari ia jatuh: kali pertama pada masa pilihan (lalai **09:30**), kali kedua **6 jam kemudian** (paling lewat 21:30; jika masa pilihan 21:30, hanya sekali). Kali kedua dilangkau jika peringatan sudah ditanda selesai dan app sudah sync. Kali kedua guna tag `kunci:2` supaya kedua-duanya kelihatan; yang tempatan dan push untuk peringatan yang sama tetap menggantikan satu sama lain (tiada berganda).
- **Jam berapa tepat?** Pelayan semak setiap 60 minit pada minit :30, jadi pilihan masa hanya :30 (07:30 hingga 21:30). Notifikasi 09:30 sampai sekitar 09:30 hingga 09:35, bergantung pada Apple atau Google.
- **Kos?** Percuma. Cron setiap 60 minit guna ±50 permintaan sehari; had percuma ialah 100,000. Tulis KV hanya bila senarai berubah (had 1,000/hari).
- **Phone hilang / tukar phone?** Rekod lama dipadam sendiri bila phone tidak lagi menerima push (Worker terima 404/410).
- **Padam semua?** Cloudflare → KV `fuc-push-kv` → padam kunci `s:...`, atau matikan notifikasi dalam app.
