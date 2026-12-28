// Tetapan app Follow Up Cust.
// googleClientId: OAuth Client ID (jenis "Web application") dari Google Cloud Console.
// Origin dibenarkan: https://mohdridzuan87.github.io  (lihat README.md untuk langkah penuh).
// Boleh juga ditampal terus dalam app: Lagi > Google Drive > Client ID.
window.FUC_CONFIG = {
  googleClientId: "257910466877-hrdm7uu70uskqnamkk3232gbefpvi92m.apps.googleusercontent.com",
  driveFileName: "Data Follow Up Customer",
  // Folder dalam Google Drive Wan untuk semua fail app (data + salinan sandaran).
  driveFolderName: "SA Hub Data",
  // Folder Drive untuk salinan V.O.C customer (dicipta oleh app jika belum ada).
  vocFolderName: "Follow Up Customer App",
  // Data model & warna diambil terus dari toyota-loan-calculator (cars.js = salinan sandaran).
  carsSource: "https://mohdridzuan87.github.io/toyota-loan-calculator/",
  // Kunci kekal Google Drive: URL Cloudflare Worker (worker/BACA-SAYA.md). Kosong = cara lama (sambung semula selepas 1 jam).
  tokenServer: "https://fuc-token.mohdridzuanjasni.workers.dev",
  // Notifikasi push walaupun app ditutup: URL Cloudflare Worker push (worker/BACA-SAYA-PUSH.md). Kosong = notifikasi tempatan sahaja.
  pushServer: "https://fuc-push.mohdridzuanjasni.workers.dev"
};
