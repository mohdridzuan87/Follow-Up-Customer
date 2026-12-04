# Kunci kekal Google Drive (Cloudflare Worker, percuma)

Tanpa langkah ini app tetap berfungsi, tetapi Google hanya beri token 1 jam, jadi app kadang-kadang minta
"sambung semula". Dengan Worker ini, app simpan **kunci kekal** (refresh token) dalam phone dan minta token
baru secara senyap. Tiada lagi tetingkap Google selepas sambungan pertama.

Kenapa perlu Worker: kunci kekal hanya diberi jika app ada **client secret**. Secret tidak boleh diletak dalam
app kerana kod app di GitHub Pages terbuka kepada semua orang. Worker menyimpan secret itu. Worker tidak
menyimpan data customer atau token; ia hanya meneruskan permintaan ke Google.

> **Jangan hantar client secret dalam chat atau simpan dalam repo/Drive.** Tampal terus ke Cloudflare sahaja.

## 1. Google Cloud Console (±3 minit)

1. Buka https://console.cloud.google.com → pilih projek yang sama dengan app.
2. **APIs & Services → Credentials** → klik OAuth client yang ID-nya sama dengan `config.js`
   (`257910466877-hrdm...`).
   - **Authorized JavaScript origins** mesti ada `https://mohdridzuan87.github.io` (sepatutnya sudah ada).
   - **Authorized redirect URIs** tidak perlu diubah.
   - Di bahagian **Client secrets**, salin secret yang ada, atau tekan **Add secret** dan salin yang baharu.
     Simpan sementara di Notepad; anda akan tampal di Cloudflare dalam langkah 2.
3. **APIs & Services → OAuth consent screen** (atau **Google Auth Platform → Audience**):
   - **Publishing status** mesti **In production**. Jika masih **Testing**, tekan **Publish app**.
   - Kenapa: dalam mod Testing, kunci kekal tamat selepas 7 hari.
   - Skop app (`drive.file` dan email) tidak sensitif, jadi Google tidak minta proses verification.

## 2. Cloudflare Worker (±5 minit)

1. Daftar akaun percuma di https://dash.cloudflare.com/sign-up (anda sendiri yang isi email dan kata laluan).
2. **Workers & Pages → Create → Create Worker** → beri nama `fuc-token` → **Deploy**.
3. Tekan **Edit code**. Padam semua kod contoh, tampal seluruh isi fail `worker/worker.js`, kemudian tekan **Deploy**.
4. Kembali ke Worker → **Settings → Variables and Secrets → Add**, dan tambah tiga pemboleh ubah ini:

   | Nama | Jenis | Nilai |
   |---|---|---|
   | `GOOGLE_CLIENT_ID` | Text | Client ID yang sama dengan `config.js` |
   | `GOOGLE_CLIENT_SECRET` | **Secret** | Client secret dari langkah 1 |
   | `ALLOWED_ORIGINS` | Text | `https://mohdridzuan87.github.io` |

   Kemudian tekan **Deploy**.
5. Buka URL Worker (contoh `https://fuc-token.namaanda.workers.dev`). Ia mesti papar `"configured":true`.

## 3. Sambungkan app

1. Beri URL Worker kepada Claude. Claude akan isi `tokenServer` dalam `config.js` dan push.
   Jika mahu buat sendiri: dalam `config.js`, tulis `tokenServer: "https://fuc-token.namaanda.workers.dev"`.
2. Di phone, buka app (tunggu versi baharu dimuat), kemudian pergi ke **More → Google Drive** dan tekan
   **🔑 Aktifkan kunci kekal**. Google akan minta kebenaran **sekali** sahaja.
3. Selepas itu, bawah emel akan tertulis **"kunci kekal aktif"**. Ulang langkah 2 sekali di setiap phone atau tablet.

## Soalan lazim

- **Kunci kekal tidak muncul selepas Sync?**
  1. Pergi ke https://myaccount.google.com/permissions dan buang akses "Follow Up Cust".
  2. Di app, tekan **Putuskan** (disconnect), kemudian sambung semula.
- **Worker rosak atau tidak dapat dihubungi?** App automatik guna cara lama (token 1 jam). Data tidak terjejas.
- **Phone hilang?**
  1. Buang akses app di https://myaccount.google.com/permissions. Semua kunci kekal untuk akaun itu terbatal.
  2. Di phone baharu, sambung semula.
- **Kos?** Pelan percuma Cloudflare membenarkan 100,000 permintaan sehari. App guna beberapa permintaan sehari sahaja.

## Nota sekatan DNS (Wan 4 Dec 2026)

Router rumah Wan (DNS 192.168.1.1) menukar `workers.dev` ke 127.0.0.1, jadi laptop dan mungkin phone di Wi-Fi itu tidak dapat capai Worker. DNS awam (1.1.1.1, 8.8.8.8) beri alamat betul.
- App tidak rosak: ia guna cara lama (token 1 jam) selama 10 minit, kemudian cuba Worker semula.
- Penyelesaian: tetapkan Private DNS phone kepada `one.one.one.one` (Android: Settings > Network > Private DNS), atau letak Worker pada domain sendiri.
- Uji Worker dari laptop tanpa DNS router: `curl.exe --resolve fuc-token.mohdridzuanjasni.workers.dev:443:104.21.27.107 https://fuc-token.mohdridzuanjasni.workers.dev/`