/* Follow Up Cust: CRM ringkas Sales Advisor. Data dalam peranti (localStorage) + pilihan simpan ke Google Drive sendiri. */
(function () {
"use strict";
/* Glass nav: penunjuk meluncur dengan regangan dan picit (rujukan: video Navigation Tabs 1 dan 2, Wan 13 Dis 2026).
   sync(nav, kunci, selektorAktif, {icon, notch, size, y}) letak/animasi penunjuk .gn-ind ke item aktif. Hormati prefers-reduced-motion. */
const GlassNav = (() => {
  const mem = new Map(), reg = new Map();
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ease = t => { const c = 1.15, u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u; };
  const box = (nav, el, o) => {
    const n = nav.getBoundingClientRect(), r = el.getBoundingClientRect();
    const b = { x: r.left - n.left - nav.clientLeft, y: r.top - n.top - nav.clientTop, w: r.width, h: r.height };
    return o.size ? { x: b.x + b.w / 2 - o.size / 2, y: o.y, w: o.size, h: o.size } : b;
  };
  const paint = (nav, ind, r, o, sq, st) => {
    ind.style.width = (r.w + st) + "px"; ind.style.height = r.h + "px";
    ind.style.transform = "translate(" + (r.x - st / 2) + "px," + r.y + "px) scale(1," + (1 - sq) + ")";
    if (o.notch) nav.style.setProperty("--nx", (r.x + r.w / 2) + "px");
  };
  function sync(nav, key, sel, o = {}, instant) {
    if (!nav) return;
    reg.set(key, [nav, sel, o]);
    const on = nav.querySelector(sel);
    let ind = nav.querySelector(":scope > .gn-ind");
    if (!ind) { ind = document.createElement("i"); ind.className = "gn-ind"; ind.setAttribute("aria-hidden", "true"); nav.prepend(ind); }
    cancelAnimationFrame(ind._raf);
    const ok = !!on && nav.offsetWidth > 0;
    nav.classList.toggle("gn-has", !!on);
    nav.classList.toggle("gn-ok", ok);
    if (!ok) { ind.style.opacity = "0"; if (!on) mem.delete(key); return; }
    ind.style.opacity = "";
    if (o.icon) { const s = on.querySelector("svg"); if (s) ind.replaceChildren(s.cloneNode(true)); else ind.replaceChildren(); }
    const from = mem.get(key), to0 = box(nav, on, o);
    if (!from || instant || still() || (Math.abs(from.x - to0.x) < .5 && Math.abs(from.w - to0.w) < .5)) { paint(nav, ind, to0, o, 0, 0); mem.set(key, to0); return; }
    const t0 = performance.now();
    const step = now => {
      if (!on.isConnected) return;
      const p = Math.min(1, (now - t0) / 560), to = box(nav, on, o), e = ease(p), s = Math.sin(Math.PI * p);
      const r = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, w: from.w + (to.w - from.w) * e, h: from.h + (to.h - from.h) * e };
      paint(nav, ind, r, o, .1 * s, Math.min(Math.abs(to.x - from.x) * .3, 34) * s);
      mem.set(key, r);
      if (p < 1) ind._raf = requestAnimationFrame(step); else mem.set(key, to);
    };
    ind._raf = requestAnimationFrame(step);
  }
  const resync = () => reg.forEach(([n, s, o], k) => { if (n.isConnected) sync(n, k, s, o, true); });
  addEventListener("resize", resync);
  if (document.fonts) document.fonts.ready.then(resync);
  /* Kawalan segmen (.seg): penunjuk ikut butang .on walaupun paparan dibina semula. */
  let q = 0;
  const segs = () => document.querySelectorAll(".seg").forEach((sg, i) => { const b = sg.querySelector("button"); sync(sg, "seg:" + ((b && b.dataset.set) || i), "button.on"); });
  const watchSegs = () => { new MutationObserver(() => { cancelAnimationFrame(q); q = requestAnimationFrame(segs); }).observe(document.body, { childList: true, subtree: true }); segs(); };
  return { sync, segs, watchSegs };
})();
const CFG = window.FUC_CONFIG || {};
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const todayISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const addDays = (iso, n) => { const d = new Date(iso + "T00:00:00"); d.setDate(d.getDate() + n); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const fmtDate = iso => { if (!iso) return ""; const [y, m, d] = iso.split("-").map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };

/* ---------- Teks dwi bahasa ---------- */
const T = {
  ms: {
    tabHome: "Utama", tabCustomers: "Customer", tabFollow: "Follow Up", tabMore: "Lagi",
    days: ["Ahad", "Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu"],
    morning: "Selamat pagi", noon: "Selamat tengah hari", evening: "Selamat petang", night: "Selamat malam",
    newThisMonth: "Customer baru bulan ini", newBadge: "Baru", lastMonth: "Bulan lepas", totalRec: "rekod keseluruhan",
    needFollow: "Perlu follow up", bySchedule: "Ikut jadual", docsPending: "Dokumen pending", waitCust: "Tunggu dari customer",
    score: "Skor Prestasi", target: "Sasaran", units: "unit", outOf: "Daripada 100 mata · 4 kriteria",
    sExcellent: "Cemerlang", sGood: "Baik", sAvg: "Sederhana", sWeak: "Perlu usaha",
    cData: "Data customer lengkap", cDataD: "% rekod lengkap", cFollow: "Follow up ikut jadual", cFollowD: "% tiada yang lewat",
    cClose: "Kadar closing", cCloseD: "% sampai Delivered · penuh pada 40%", cTarget: "Sasaran bulan ini", cTargetD: "daripada {n} unit register",
    pipeline: "Pipeline Aktif", all: "Semua", lostNote: "Lost · tidak dikira dalam pipeline",
    docsIncomplete: "Dokumen Belum Lengkap", docsAllOk: "Semua dokumen lengkap.", leadSource: "Sumber Lead", noData: "Belum ada data.",
    customers: "Customer", ofRecords: "{a} daripada {b} rekod", search: "Cari nama, telefon, no. pendaftaran", noCust: "Tiada customer. Tekan + untuk tambah.",
    complete: "Dokumen", allDone: "Selesai", allDoneD: "Delivered: semua langkah dan dokumen selesai.", followUp: "Follow Up", followHint: "Tekan ✓ bila dah hubungi. Peringatan seterusnya diset 3 hari lagi.",
    late: "Lewat", today: "Hari ini", next7: "7 hari", next7t: "7 hari akan datang", nothingFollow: "Tiada follow up dalam 7 hari.",
    more: "Lagi", newCust: "Customer Baru", editCust: "Edit Customer", cancel: "Batal", save: "Simpan", close: "Tutup", edit: "Edit",
    ehakName: "Vehicle Make/Model dalam e-Hak", ehakSrcVso: "dari VSO", ehakSrcPl: "ikut price list Toyota", ehakSrcOwn: "ditaip sendiri, semak dengan price list", secCust: "Maklumat customer", fEmail: "Email", fAddr: "Alamat", fBankAddr: "Alamat bank (maks 5 baris)", fLouRef: "LOU Reference No.", fLouDate: "Date of LOU", fChassis: "Chassis No.", fEngine: "Engine No.", fRegNo: "Registration No.", fClaim: "Bank Ownership Claim No.", fClaimPh: "Leave empty if not yet received", dCo: "Company", dAddr: "Address", dFax: "Fax", dBy: "Confirmed By", dPhone: "Phone", ehakBtn: "Generate e-Hak", secDealer: "Daripada (Dealer)", ehakNeed: "Isi dahulu: ", ehakSaved: "Surat e-Hak dimuat turun.", pdfBtn: "Kongsi PDF", pdfPhoneQ: "Pilihan Kongsi PDF", pdfPhoneSub: "PDF ini hanya ada maklumat sijil, tiada maklumat jualan.", pdfPhoneYes: "Sertakan no. telefon", pdfVocOpt: "Lampirkan salinan V.O.C", pdfGo: "Kongsi PDF", pdfVocTitle: "Salinan V.O.C", pdfVocLoad: "Menyediakan salinan V.O.C...", pdfVocNone: "Salinan V.O.C tiada dalam phone ini dan tidak dapat diambil dari Google Drive. PDF dikongsi tanpa lampiran.", vocSaving: "Menyimpan salinan V.O.C...", vocSavedDrive: "Salinan V.O.C disimpan dalam Google Drive (folder Follow Up Customer App).", vocPendNote: "Salinan V.O.C disimpan dalam phone ini, akan dimuat naik ke Google Drive bila bersambung.", vcfBtn: "Save To Contacts", pdfTitle: "Maklumat Customer", pdfPersonal: "Maklumat Peribadi", pdfCar: "Maklumat Kereta", pdfSale: "Maklumat Jualan", pdfBy: "Disediakan oleh", pdfSaved: "PDF dimuat turun. Hantar melalui WhatsApp dari folder Download.", pdfErr: "Gagal buat PDF: ", vcfDone: "Fail kenalan dimuat turun. Buka fail itu dan simpan ke akaun Google.", fDob: "Tarikh lahir", fCode: "Kod model", vsoBtn: "Add Data From VSO", vsoTitle: "Pilih order VSO", vsoNone: "Tiada order VSO dalam browser ini. Dalam VSO tekan Follow Up pada order, kemudian Paste di sini.", vsoPaste: "Paste dari VSO", vsoPasteHere: "Tampal di sini", vsoNoClip: "Clipboard tiada data VSO. Dalam VSO tekan Follow Up pada order dahulu.", vsoDone: "Data VSO dimasukkan", vocBtn: "V.O.C", vocLoad: "Menyediakan bacaan V.O.C (kali pertama lebih lama)...", vocRead: "Membaca V.O.C", vocZoom: "Membaca semula nombor penting (zum)...", vocFullBtn: "Papar borang penuh", vocDone: "Data V.O.C dimasukkan. Semak nama, alamat, IC, no. chasis dan enjin.", vocMiss: "Tak dapat dibaca, sila taip: ", vocFail: "Tak dapat baca V.O.C. Guna gambar atau PDF yang lurus dan jelas.", vocNone: "Tiada maklumat V.O.C dijumpai. Guna muka depan Sijil Pemilikan Kenderaan (JPJ).", vocPick: "Pilih fail V.O.C (gambar atau PDF)", fName: "Nama penuh", required: "Wajib", fPhone: "No. telefon", fIc: "No. IC / Passport", ic12: "900101-14-5678",
    fJob: "Jenis pekerjaan", notChosen: "Belum pilih", icNote: "IC Malaysia: tarikh lahir diambil automatik untuk birthday. Warga asing: isi no. passport.",
    secCar: "Kereta", fBrand: "Jenama", typeOrPick: "Taip atau pilih", otherBrand: "Jenama lain…", typeOwn: "Taip sendiri", typeOwnPh: "Taip di sini, cth. Corolla Cross 1.8V AT", fModel: "Model", fVariant: "Variant", fYear: "Year Make", fYearPh: "Taip tahun, cth. 2025", fColour: "Warna", optional: "Pilihan",
    secSale: "Jualan", fStatus: "Status", fSource: "Sumber Lead", choose: "Pilih", fNext: "Follow up seterusnya",
    fPay: "Bayaran", loan: "Pinjaman bank", cash: "Tunai", fBanks: "Bank submit", fApproved: "Bank lulus", fBanker: "Banker",
    fSubmit: "Submit ke bank", fRegister: "Registered Date", fNotes: "Catatan", notesPh: "Contoh: tunggu slip gaji", del: "Padam customer",
    delAsk: "Padam customer ini?", deleted: "Customer dipadam", saved: "Disimpan", needReg: "Isi Registration No. dahulu sebelum pilih Delivered.", needName: "Isi nama customer dahulu",
    whatsapp: "WhatsApp", call: "Telefon", status: "Status", stepOf: "Langkah {a} daripada {n}", ifRelevant: "Jika berkaitan", carStatus: "Status Kereta",
    docs: "Dokumen", change: "Tukar", docsDone: "Dokumen lengkap", details: "Butiran", sale: "Jualan", personal: "Peribadi",
    birthday: "Birthday", created: "Dicipta", notFilled: "Belum diisi", doneFollow: "Dah follow up", followDone: "Follow up direkod. Seterusnya {d}",
    history: "Sejarah", logCreated: "Customer dicipta", logStatus: "Status: {s}", logFollow: "Follow up dibuat", chooseJob: "Pilih jenis pekerjaan untuk senarai dokumen.",
    secView: "Paparan", theme: "Tema", themeD: "Cerah, gelap atau ikut tetapan phone", light: "Cerah", dark: "Gelap", auto: "Ikut phone",
    lang: "Bahasa", langD: "Bahasa Malaysia atau English",
    secProfile: "Profil", draftOn: "Draf belum disimpan dipulihkan", draftDiscard: "Buang draf", saName: "Nama anda", saNamePh: "Wan Jasni", saPhone: "No. telefon Sales Advisor", profileNeed: "Isi nama dan no. telefon anda di More > Profil", monthTarget: "Sasaran unit sebulan",
    syncSafe: "Sync dihentikan: fail data dalam Google Drive tidak dapat dibaca, jadi tiada apa ditulis ganti. Data dalam Drive selamat.", secDrive: "Google Drive", driveD: "Simpan data dalam Google Drive anda sendiri. Fail: ", driveOff: "Belum disambung",
    driveOn: "Disambung", drivePaused: "Perlu sambung semula", keyOn: "kunci kekal aktif", keyGet: "Aktifkan kunci kekal", keyOk: "Kunci kekal aktif. Tiada lagi sambung semula.", keyNone: "Google tidak beri kunci kekal. Lihat worker/BACA-SAYA.md.", signIn: "Sign in dengan Google", syncNow: "Sync sekarang", signOut: "Putuskan Google Drive",
    lastSync: "Sync terakhir", syncing: "Sedang sync…", syncOk: "Data disimpan ke Google Drive", syncErr: "Sync gagal: ",
    reconnect: "Sambung semula Google Drive untuk sync", driveRestore: "Phone hilang atau tukar phone/tablet? Sign in dengan akaun Google yang sama, semua data dimuat semula dan terus sync antara peranti.", clientId: "Google OAuth Client ID", clientIdPh: "xxxx.apps.googleusercontent.com",
    noClientId: "Client ID belum diisi. Ikut langkah di bawah (sekali sahaja).",
    setup: ["Buka console.cloud.google.com, cipta projek baharu.", "APIs & Services > Library: aktifkan Google Drive API.", "OAuth consent screen: External, isi nama app, tambah email anda sebagai Test user.", "Credentials > Create credentials > OAuth client ID > Web application.", "Authorized JavaScript origins: {o}", "Salin Client ID dan tampal di atas, tekan Simpan."],
    secData: "Data", exportCsv: "Salin ke Excel (CSV)", exportJson: "Backup fail (JSON)", importJson: "Import backup (JSON)",
    imported: "{n} customer diimport", carData: "Data model & warna", carSrc: "Dari Toyota loan calculator", refresh: "Kemas kini",
    carsUpdated: "Data model dikemas kini", models: "model", variants: "varian", localOnly: "Data disimpan dalam phone ini sahaja sehingga Google Drive disambung.",
secTools: "Alat", tRenew: "Renewal Roadtax & Insurance", tRenewD: "Peringatan tahunan ikut tarikh register",
    tBday: "Birthday", tBdayD: "Wish customer ikut No. IC", tBanker: "Banker", tBankerD: "Kenalan banker dan kadar lulus",
    tReport: "Laporan", tReportD: "Tapis dan salin ke Excel", tSource: "Sumber Lead", tSourceD: "Kadar closing ikut sumber",
    back: "Lagi", renewHint: "Roadtax dan insurans diperbaharui setiap tahun pada tarikh register (atau tarikh renew yang diisi). Tekan ✓ bila dah ingatkan customer.",
    renewLate: "Dah lepas tarikh", renew30: "Dalam 30 hari", renew60: "31 hingga 60 hari", renewNone: "Tiada renewal dalam 60 hari akan datang.",
    renewNeed: "Isi tarikh register customer (atau tarikh renew) untuk peringatan renewal.", daysLeft: "{n} hari lagi", daysAgo: "{n} hari lepas", todayW: "Hari ini",
    renewMsg_i: "Assalamualaikum {name} 😊\n\nSaja nk ingatkan, roadtax dan insurans {car} akan tamat tempoh {date}, Saya bole bantu renew dgn cepat dan mudah, Nak saya bagi quotation tak?", renewMsg_g: "Hai {name} 😊\n\nSaja nk ingatkan, roadtax dan insurans {car} akan tamat tempoh {date}, Saya bole bantu renew dgn cepat dan mudah, Nak saya bagi quotation tak?", bdayMsg_i: "Assalamualaikum {name} 🎉\n\nSelamat hari jadi! 🎂 Semoga dipanjangkan umur, dimurahkan rezeki, sentiasa sihat dan dirahmati Allah 🤲✨{sa}", bdayMsg_g: "Hai {name} 🎉\n\nSelamat hari jadi! 🎂 Semoga sentiasa sihat, bahagia dan berjaya dalam semua perkara 🥳✨{sa}", bdayFrom: "\n\nDaripada {sa} 😊", carFallback: "kenderaan", msgStyle: "Gaya ucapan", styleI: "Islamik", styleG: "Umum", msgPreview: "Contoh ayat",
    renewDoneT: "Ditanda dah diingatkan", fRenew: "Tarikh renew roadtax & insurans", fRenewPh: "Kosong = ikut tarikh register",
    bdayHint: "Birthday dikira dari No. IC. Tekan WhatsApp untuk hantar ucapan, kemudian ✓.", bdayToday: "Hari ini", bdayWeek: "7 hari akan datang",
    bdayMonth: "Bulan ini", bdayNext: "Bulan depan", bdayNone: "Tiada birthday dalam masa terdekat.", bdayNeed: "Isi No. IC customer untuk paparan birthday.",
    bdayDoneT: "Ditanda dah wish", turns: "umur {n}",
    bankers: "{n} banker · senarai peribadi anda", addBanker: "Tambah banker", newBanker: "Banker Baru", editBanker: "Edit Banker",
    bName: "Nama", bBank: "Bank", bBranch: "Cawangan", bPhone: "No. telefon", bNote: "Catatan", bOnly: "Hanya anda boleh lihat banker ini.",
    cases: "{n} kes", approvalRule: "Kadar lulus = lulus ÷ (lulus + tolak). Kes menunggu tidak dikira.", noBanker: "Belum ada banker. Tambah banker untuk pilih dalam borang customer.",
    approved: "lulus", rejected: "tolak", pendingW: "menunggu", delBankerAsk: "Padam banker ini?", chooseBanker: "Pilih banker", typeBanker: "Nama banker (taip)",
    rRecords: "{a} daripada {b} rekod", rMonth: "Bulan dicipta", allMonths: "Semua bulan", rModel: "Model", allModels: "Semua model", rStatus: "Status", allStatus: "Semua status",
    rSource: "Sumber Lead", allSource: "Semua sumber", rBank: "Bank submit", rApproved: "Bank lulus", allBanks: "Semua bank", rClear: "Kosongkan", copyCsv: "Salin CSV",
    rateByBank: "Kadar lulus ikut bank", rateNote: "Kadar lulus dikira dari semua rekod anda.", submitN: "Submit {n} bank", approvedAt: "Lulus {b}",
    msgLang: "Bahasa mesej", msgLangD: "Ayat WhatsApp siap ditulis", remindBtn: "Ingatkan", wishBtn: "Wish", pickContact: "Pilih dari kenalan phone",
    srcHint: "Sumber yang bawa customer, dan yang betul betul close.", srcLow: "Data belum cukup", srcLowD: "{n} lead · peratus dipaparkan selepas 5 lead",
    srcRate: "{c} close daripada {n} lead", srcNote: "Close bermaksud Delivered. Lost dikira dalam jumlah lead. Peratus closing perlu sekurang-kurangnya 5 lead supaya tidak mengelirukan.", noSource: "Pilih sumber lead dalam borang customer untuk lihat analisis ini.",
    secNotif: "Notifikasi phone", notifD: "Peringatan follow up customer (pada tarikh follow up), renewal roadtax & insurans (30 hari, 7 hari dan pada hari tamat) dan birthday customer (pada hari jadi). Setiap peringatan dihantar 2 kali pada hari itu (masa pilihan dan 6 jam kemudian, paling lewat 21:30).",
    notifOnBtn: "Hidupkan notifikasi", notifOffBtn: "Matikan notifikasi", notifTest: "Uji notifikasi", notifHour: "Masa peringatan",
    notifOn: "Aktif", notifOff: "Tidak aktif", notifDenied: "Notifikasi disekat. Benarkan notifikasi untuk app ini dalam tetapan browser atau phone.",
    notifNoSupport: "Browser ini tidak menyokong notifikasi. Guna kalendar phone di bawah.", notifBg: "Notifikasi automatik walaupun app ditutup: aktif.",
    notifFg: "Notifikasi muncul bila app dibuka. Untuk peringatan pasti walaupun app tidak dibuka, tambah ke kalendar phone di bawah.",
    notifPushOn: "Notifikasi push aktif: peringatan sampai ke phone walaupun app ditutup.", notifPushWait: "Push belum disambung ke pelayan. Pastikan ada internet dan buka app semula.", notifPushSent: "Notifikasi push dihantar. Tunggu beberapa saat.",
    notifIos: "iPhone: pasang app ke home screen dahulu (Share > Add to Home Screen), buka dari situ, kemudian hidupkan notifikasi.",
    calAll: "Tambah semua ke kalendar phone", calD: "Fail kalendar (.ics): birthday dan renewal setiap tahun, dengan peringatan. Tambah sekali; untuk customer baru, tekan Kalendar dalam butiran customer.",
    calOne: "Kalendar", calNone: "Tiada birthday atau tarikh register untuk ditambah.", calDone: "{n} acara kalendar disediakan",
    nFollowT: "Follow up customer", nFollowB: "{name} · {car} · {status}", nRenewT: "Renewal roadtax & insurans", nRenewB: "{name} · {car} · tamat {date} ({when})", nBdayT: "Birthday customer", nBdayB: "{name} · umur {n} hari ini · tekan untuk wish",
    nTestT: "Follow Up Cust", nTestB: "Notifikasi berfungsi. Peringatan renewal dan birthday akan muncul di sini.",
    calRenew: "Renewal roadtax & insurans: {name}", calBday: "Birthday: {name}", calWa: "WhatsApp: {link}",
    about: "Follow Up Cust · data anda, dalam phone dan Google Drive anda sendiri."
  },
  en: {
    tabHome: "Home", tabCustomers: "Customers", tabFollow: "Follow Up", tabMore: "More",
    days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    morning: "Good morning", noon: "Good afternoon", evening: "Good evening", night: "Good night",
    newThisMonth: "New customers this month", newBadge: "New", lastMonth: "Last month", totalRec: "total records",
    needFollow: "Need follow up", bySchedule: "By schedule", docsPending: "Documents pending", waitCust: "Waiting on customer",
    score: "Performance Score", target: "Target", units: "units", outOf: "Out of 100 points · 4 criteria",
    sExcellent: "Excellent", sGood: "Good", sAvg: "Average", sWeak: "Needs work",
    cData: "Customer data complete", cDataD: "% records complete", cFollow: "Follow up on schedule", cFollowD: "% none overdue",
    cClose: "Closing rate", cCloseD: "% reached Delivered · full at 40%", cTarget: "This month's target", cTargetD: "of {n} units registered",
    pipeline: "Active Pipeline", all: "All", lostNote: "Lost · not counted in pipeline",
    docsIncomplete: "Documents Incomplete", docsAllOk: "All documents complete.", leadSource: "Lead Source", noData: "No data yet.",
    customers: "Customers", ofRecords: "{a} of {b} records", search: "Search name, phone, reg no.", noCust: "No customers yet. Tap + to add.",
    complete: "Documents", allDone: "All complete", allDoneD: "Delivered: all steps and documents complete.", followUp: "Follow Up", followHint: "Tap ✓ once contacted. Next reminder is set 3 days later.",
    late: "Overdue", today: "Today", next7: "7 days", next7t: "Next 7 days", nothingFollow: "No follow ups in the next 7 days.",
    more: "More", newCust: "New Customer", editCust: "Edit Customer", cancel: "Cancel", save: "Save", close: "Close", edit: "Edit",
    ehakName: "Vehicle Make/Model on e-Hak", ehakSrcVso: "from VSO", ehakSrcPl: "per Toyota price list", ehakSrcOwn: "typed manually, check against the price list", secCust: "Customer details", fEmail: "Email", fAddr: "Address", fBankAddr: "Bank address (max 5 lines)", fLouRef: "LOU Reference No.", fLouDate: "Date of LOU", fChassis: "Chassis No.", fEngine: "Engine No.", fRegNo: "Registration No.", fClaim: "Bank Ownership Claim No.", fClaimPh: "Leave empty if not yet received", dCo: "Company", dAddr: "Address", dFax: "Fax", dBy: "Confirmed By", dPhone: "Phone", ehakBtn: "Generate e-Hak", secDealer: "From (Dealer)", ehakNeed: "Please fill in: ", ehakSaved: "e-Hak letter downloaded.", pdfBtn: "Share PDF", pdfPhoneQ: "Share PDF options", pdfPhoneSub: "This PDF has certificate details only, no sales information.", pdfPhoneYes: "Include phone number", pdfVocOpt: "Attach V.O.C copy", pdfGo: "Share PDF", pdfVocTitle: "V.O.C copy", pdfVocLoad: "Preparing the V.O.C copy...", pdfVocNone: "The V.O.C copy is not on this phone and could not be fetched from Google Drive. PDF shared without the attachment.", vocSaving: "Saving the V.O.C copy...", vocSavedDrive: "V.O.C copy saved to Google Drive (folder Follow Up Customer App).", vocPendNote: "V.O.C copy saved on this phone, will upload to Google Drive when connected.", vcfBtn: "Save To Contacts", pdfTitle: "Customer Information", pdfPersonal: "Personal Information", pdfCar: "Car Information", pdfSale: "Sale Information", pdfBy: "Prepared by", pdfSaved: "PDF downloaded. Send it on WhatsApp from your Downloads.", pdfErr: "Could not make the PDF: ", vcfDone: "Contact file downloaded. Open it and save to your Google account.", fDob: "Date of birth", fCode: "Model code", vsoBtn: "Add Data From VSO", vsoTitle: "Choose a VSO order", vsoNone: "No VSO orders in this browser. In VSO tap Follow Up on an order, then Paste here.", vsoPaste: "Paste from VSO", vsoPasteHere: "Paste here", vsoNoClip: "Clipboard has no VSO data. In VSO tap Follow Up on an order first.", vsoDone: "VSO data added", vocBtn: "V.O.C", vocLoad: "Preparing V.O.C reader (first time takes longer)...", vocRead: "Reading V.O.C", vocZoom: "Re-reading key numbers (zoom)...", vocFullBtn: "Show full form", vocDone: "V.O.C data added. Please check the name, address, IC, chassis and engine no.", vocMiss: "Could not read, please key in: ", vocFail: "Could not read the V.O.C. Use a straight, clear photo or PDF.", vocNone: "No V.O.C details found. Use the front page of the Vehicle Ownership Certificate (JPJ).", vocPick: "Choose V.O.C file (photo or PDF)", fName: "Full name", required: "Required", fPhone: "Phone no.", fIc: "IC / Passport no.", ic12: "900101-14-5678",
    fJob: "Employment type", notChosen: "Not chosen", icNote: "Malaysian IC: date of birth is taken automatically for birthdays. Foreigners: enter the passport no.",
    secCar: "Car", fBrand: "Brand", typeOrPick: "Type or pick", otherBrand: "Other brand…", typeOwn: "Type manually", typeOwnPh: "Type here, e.g. Corolla Cross 1.8V AT", fModel: "Model", fVariant: "Variant", fYear: "Year Make", fYearPh: "Type the year, e.g. 2025", fColour: "Colour", optional: "Optional",
    secSale: "Sale", fStatus: "Status", fSource: "Lead Source", choose: "Choose", fNext: "Next follow up",
    fPay: "Payment", loan: "Bank loan", cash: "Cash", fBanks: "Banks submitted", fApproved: "Bank approved", fBanker: "Banker",
    fSubmit: "Submitted to bank", fRegister: "Registered Date", fNotes: "Notes", notesPh: "Example: waiting for payslip", del: "Delete customer",
    delAsk: "Delete this customer?", deleted: "Customer deleted", saved: "Saved", needReg: "Fill in Registration No. before choosing Delivered.", needName: "Enter the customer's name first",
    whatsapp: "WhatsApp", call: "Call", status: "Status", stepOf: "Step {a} of {n}", ifRelevant: "If relevant", carStatus: "Car Status",
    docs: "Documents", change: "Change", docsDone: "Documents complete", details: "Details", sale: "Sale", personal: "Personal",
    birthday: "Birthday", created: "Created", notFilled: "Not filled", doneFollow: "Followed up", followDone: "Follow up logged. Next {d}",
    history: "History", logCreated: "Customer created", logStatus: "Status: {s}", logFollow: "Followed up", chooseJob: "Choose employment type for the document list.",
    secView: "Display", theme: "Theme", themeD: "Light, dark or follow phone setting", light: "Light", dark: "Dark", auto: "Phone",
    lang: "Language", langD: "Bahasa Malaysia or English",
    secProfile: "Profile", draftOn: "Unsaved draft restored", draftDiscard: "Discard draft", saName: "Your name", saNamePh: "Wan Jasni", saPhone: "Sales Advisor phone no.", profileNeed: "Fill in your name and phone no. in More > Profile", monthTarget: "Monthly unit target",
    syncSafe: "Sync paused: the data file in Google Drive could not be read, so nothing was overwritten. Your Drive data is safe.", secDrive: "Google Drive", driveD: "Save your data in your own Google Drive. File: ", driveOff: "Not connected",
    driveOn: "Connected", drivePaused: "Needs reconnect", keyOn: "permanent key on", keyGet: "Turn on permanent key", keyOk: "Permanent key on. No more reconnecting.", keyNone: "Google did not issue a permanent key. See worker/BACA-SAYA.md.", signIn: "Sign in with Google", syncNow: "Sync now", signOut: "Disconnect Google Drive",
    lastSync: "Last sync", syncing: "Syncing…", syncOk: "Data saved to Google Drive", syncErr: "Sync failed: ",
    reconnect: "Reconnect Google Drive to sync", driveRestore: "Lost or changed phone/tablet? Sign in with the same Google account, all data is loaded back and kept in sync across devices.", clientId: "Google OAuth Client ID", clientIdPh: "xxxx.apps.googleusercontent.com",
    noClientId: "Client ID not set. Follow the steps below (one time only).",
    setup: ["Open console.cloud.google.com and create a new project.", "APIs & Services > Library: enable Google Drive API.", "OAuth consent screen: External, enter the app name, add your email as a Test user.", "Credentials > Create credentials > OAuth client ID > Web application.", "Authorized JavaScript origins: {o}", "Copy the Client ID, paste it above and tap Save."],
    secData: "Data", exportCsv: "Copy to Excel (CSV)", exportJson: "Backup file (JSON)", importJson: "Import backup (JSON)",
    imported: "{n} customers imported", carData: "Model & colour data", carSrc: "From Toyota loan calculator", refresh: "Update",
    carsUpdated: "Model data updated", models: "models", variants: "variants", localOnly: "Data is stored on this phone only until Google Drive is connected.",
secTools: "Tools", tRenew: "Roadtax & Insurance Renewal", tRenewD: "Yearly reminder by registration date",
    tBday: "Birthday", tBdayD: "Wish customers by IC number", tBanker: "Banker", tBankerD: "Banker contacts and approval rate",
    tReport: "Reports", tReportD: "Filter and copy to Excel", tSource: "Lead Source", tSourceD: "Closing rate by source",
    back: "More", renewHint: "Roadtax and insurance renew every year on the registration date (or the renewal date entered). Tap ✓ once the customer is reminded.",
    renewLate: "Past due", renew30: "Within 30 days", renew60: "31 to 60 days", renewNone: "No renewals in the next 60 days.",
    renewNeed: "Enter the customer's registration date (or renewal date) for renewal reminders.", daysLeft: "in {n} days", daysAgo: "{n} days ago", todayW: "Today",
    renewMsg_i: "Assalamualaikum {name} 😊\n\njust want to remind u, the roadtax and insurance for your {car} expire on {date}, I can help u renew quickly and easily, want me prepare quotation for u?", renewMsg_g: "Hi {name} 😊\n\njust want to remind u, the roadtax and insurance for your {car} expire on {date}, I can help u renew quickly and easily, want me prepare quotation for u?", bdayMsg_i: "Assalamualaikum {name} 🎉\n\nHappy birthday! 🎂 May Allah bless you with a long life, good health and abundant rezeki 🤲✨{sa}", bdayMsg_g: "Hi {name} 🎉\n\nHappy birthday! 🎂 Wishing you good health, happiness and success always 🥳✨{sa}", bdayFrom: "\n\nFrom {sa} 😊", carFallback: "car", msgStyle: "Greeting style", styleI: "Islamic", styleG: "General", msgPreview: "Sample text",
    renewDoneT: "Marked as reminded", fRenew: "Roadtax & insurance renewal date", fRenewPh: "Empty = registration date",
    bdayHint: "Birthdays come from the IC number. Tap WhatsApp to send a wish, then ✓.", bdayToday: "Today", bdayWeek: "Next 7 days",
    bdayMonth: "This month", bdayNext: "Next month", bdayNone: "No birthdays coming up.", bdayNeed: "Enter the customer's IC number to show birthdays.",
    bdayDoneT: "Marked as wished", turns: "turns {n}",
    bankers: "{n} bankers · your private list", addBanker: "Add banker", newBanker: "New Banker", editBanker: "Edit Banker",
    bName: "Name", bBank: "Bank", bBranch: "Branch", bPhone: "Phone no.", bNote: "Notes", bOnly: "Only you can see this banker.",
    cases: "{n} cases", approvalRule: "Approval rate = approved ÷ (approved + rejected). Pending cases are not counted.", noBanker: "No bankers yet. Add a banker to pick them in the customer form.",
    approved: "approved", rejected: "rejected", pendingW: "pending", delBankerAsk: "Delete this banker?", chooseBanker: "Choose banker", typeBanker: "Banker name (type)",
    rRecords: "{a} of {b} records", rMonth: "Month created", allMonths: "All months", rModel: "Model", allModels: "All models", rStatus: "Status", allStatus: "All statuses",
    rSource: "Lead Source", allSource: "All sources", rBank: "Bank submitted", rApproved: "Bank approved", allBanks: "All banks", rClear: "Clear", copyCsv: "Copy CSV",
    rateByBank: "Approval rate by bank", rateNote: "Approval rate is calculated from all your records.", submitN: "Submitted {n} banks", approvedAt: "Approved {b}",
    msgLang: "Message language", msgLangD: "WhatsApp text ready to send", remindBtn: "Remind", wishBtn: "Wish", pickContact: "Pick from phone contacts",
    srcHint: "Sources that bring customers, and the ones that actually close.", srcLow: "Not enough data", srcLowD: "{n} leads · percentage shown after 5 leads",
    srcRate: "{c} closed of {n} leads", srcNote: "Closed means Delivered. Lost is counted in total leads. Closing rate needs at least 5 leads so it is not misleading.", noSource: "Choose a lead source in the customer form to see this analysis.",
    secNotif: "Phone notifications", notifD: "Reminders for customer follow ups (on the follow up date), roadtax & insurance renewal (30 days, 7 days and on the expiry day) and customer birthdays (on the day). Each reminder is sent twice that day (at your chosen time and 6 hours later, 21:30 at the latest).",
    notifOnBtn: "Turn on notifications", notifOffBtn: "Turn off notifications", notifTest: "Test notification", notifHour: "Reminder time",
    notifOn: "On", notifOff: "Off", notifDenied: "Notifications are blocked. Allow notifications for this app in your browser or phone settings.",
    notifNoSupport: "This browser does not support notifications. Use the phone calendar below.", notifBg: "Automatic notifications even when the app is closed: on.",
    notifFg: "Notifications show when the app is opened. For reminders even when the app is not opened, add them to your phone calendar below.",
    notifPushOn: "Push notifications on: reminders reach your phone even when the app is closed.", notifPushWait: "Push is not connected to the server yet. Make sure you are online and reopen the app.", notifPushSent: "Push notification sent. Wait a few seconds.",
    notifIos: "iPhone: install the app to the home screen first (Share > Add to Home Screen), open it from there, then turn on notifications.",
    calAll: "Add all to phone calendar", calD: "Calendar file (.ics): birthdays and yearly renewals, with reminders. Add once; for new customers, tap Calendar in the customer details.",
    calOne: "Calendar", calNone: "No birthdays or registration dates to add.", calDone: "{n} calendar events ready",
    nFollowT: "Customer follow up", nFollowB: "{name} · {car} · {status}", nRenewT: "Roadtax & insurance renewal", nRenewB: "{name} · {car} · expires {date} ({when})", nBdayT: "Customer birthday", nBdayB: "{name} · turns {n} today · tap to wish",
    nTestT: "Follow Up Cust", nTestB: "Notifications work. Renewal and birthday reminders will show here.",
    calRenew: "Roadtax & insurance renewal: {name}", calBday: "Birthday: {name}", calWa: "WhatsApp: {link}",
    about: "Follow Up Cust · your data, on your phone and in your own Google Drive."
  }
};
// Kod model Toyota (sebelum "-", tanpa R di hujung) dari SA_APP/data.js MODEL_CODES (PDF senarai harga rasmi Toyota Malaysia). Dipapar sebagai pil hitam di sebelah status LOU (Wan 5 Dis). Kod disimpan pada rekod customer (c.carCode) supaya kekal walaupun variant tiada lagi dalam senarai Toyota (untuk tahu tahun model kereta).
const CAR_CODE = {"Vios 1.5E AT":"NGC102","Vios 1.5G AT":"NGC102","Vios 1.5 HEV AT":"NYC100","Vios 1.5 HEV GR Sport":"NYC100","Yaris 1.5E AT":"NSP151","Yaris 1.5G AT":"NSP151","Old Yaris 1.5E AT":"NSP151","Old Yaris 1.5G AT":"NSP151","Yaris Cross 1.5S":"NGC200","Yaris Cross 1.5S HEV":"NYC200","Corolla 1.8G":"ZRE211","Corolla GR Sport":"ZRE211","Corolla Cross 1.8V AT":"ZSG10","Corolla Cross HEV":"ZVG10","Corolla Cross HEV GR Sport":"ZVG10","Camry 2.5V AT":"AXVA80","Camry 2.5 HEV":"AXVH80","Veloz 1.5 AT":"W151RE","Innova Zenix 2.0V":"MAGA10","Innova Zenix 2.0 HEV":"MAGH10","Fortuner 2.4 AT 4WD":"GUN155","Fortuner 2.8 VRZ AT 4WD":"GUN156","Fortuner 2.7 SRZ AT 4WD":"TGN156","Hilux Single Cab 2.4 MT 4WD":"GUN125","Hilux Double Cab 2.4E MT 4WD":"GUN125","Hilux Double Cab 2.4E AT 4WD":"GUN125","Hilux Double Cab 2.4V AT 4WD":"GUN125","Hilux Double Cab 2.8 Rogue AT 4WD":"GUN126","Hilux GR Sport 2.8 AT 4WD":"GUN126","Hiace Panel Van 3.0 Turbo Diesel":"KDH201","Hiace SLWB 2.8 Turbo Diesel":"GDH32","Harrier 2.5 HEV":"AXUH80","Alphard 2.4T Executive Lounge":"TAHA40","Vellfire 2.5":"AGH40","Vellfire 2.5 HEV Executive Lounge":"AAHH40"};
const carCodeOf = c => c.carCode || CAR_CODE[c.variant] || "";
const CODE_STATES = ["lou", "agree", "ehak", "jpj", "deliver", "disburse"];
const showCode = c => CODE_STATES.includes(c.status) && !!carCodeOf(c);
// Wan 5 Dis: tiada status Prospect (customer yang tak bagi dokumen = tak berminat); aliran: Pending Documents > Pending Processing > LOU > Allocated (bos allocate selepas LOU) > Agreement Signed > Delivered > Disbursed.
const STATUS = [
  { k: "pdoc", ms: "Pending Dokumen", en: "Pending Documents", step: 1 },
  { k: "pproc", ms: "Pending Processing", en: "Pending Processing", step: 2 },
  { k: "lou", ms: "LOU", en: "LOU", step: 3 },
  { k: "agree", ms: "Agreement Signed", en: "Agreement Signed", step: 4 },
  { k: "ehak", ms: "Requested e-Hak", en: "Requested e-Hak", step: 5, cond: true },
  { k: "jpj", ms: "JPJ Registration", en: "JPJ Registration", step: 6 },
  { k: "deliver", ms: "Delivered", en: "Delivered", step: 7 },
  { k: "disburse", ms: "Disbursed", en: "Disbursed", step: 8 },
  { k: "ins", ms: "Insurance Sahaja", en: "Insurance Only", step: 0, extra: true }, // Wan 28 Dis: customer V.O.C beli insurans sahaja, bukan kereta
  { k: "rejected", ms: "Loan Rejected", en: "Loan Rejected", step: 0, extra: true },
  { k: "lost", ms: "Lost", en: "Lost", step: 0, extra: true }
];
// Allocated bukan langkah: tanda berasingan (c.allocated) yang boleh dihidupkan bila-bila masa (bos allocate kereta serentak/selepas LOU).
const ALLOC = { k: "allocated", ms: "Allocated", en: "Allocated" };
const ALLOCING = { k: "allocating", ms: "Allocating", en: "Allocating" };
// Wan 5 Dis: "Requested e-Hak" (selepas Agreement Signed) hanya dalam aliran bila kereta Allocated (atau customer sudah berstatus itu); bar langkah ikut aliran customer.
// Wan: bila Agreement Signed dan kereta Allocated, no. chasis dan enjin sudah ada, baru boleh request surat e-Hak ke bank.
const condOk = (c, s) => !s.cond || c.status === s.k || (c.allocated && STATUS.findIndex(x => x.k === c.status) >= STATUS.findIndex(x => x.k === "agree"));
const flowOf = c => STATUS.filter(s => !s.extra && condOk(c, s));
const PIPE = [...STATUS.slice(0, 3), ALLOCING, ALLOC, ...STATUS.slice(3)];
// Wan 5 Dis: Allocated/Allocating hanya untuk status LOU dan Agreement Signed (nilai disimpan, hanya dipapar/dikira pada dua status itu).
const carOn = c => c.status === "lou" || c.status === "agree";
const carPill = c => !carOn(c) ? "" : c.allocated ? `<span class="pill alloc">${L(ALLOC)}</span>` : c.allocating ? `<span class="pill allocing">${L(ALLOCING)}</span>` : "";
const inStat = (c, k) => k === "allocated" ? carOn(c) && !!c.allocated : k === "allocating" ? carOn(c) && !!c.allocating : c.status === k;
const STATUS_COLOR = { prospect: "#8e8e93", pdoc: "#ffcc00", pproc: "#ff9500", lou: "#af52de", allocated: "#25d366", allocating: "#b3122a", agree: "#5856d6", jpj: "#0a84ff", ehak: "#a2845e", deliver: "#34c759", disburse: "#30b0c7", ins: "#64d2ff", rejected: "#ff2d55", lost: "#ff3b30" }; // warna sistem Apple
const JOBS = [
  { k: "salary", ms: "Makan gaji", en: "Salaried" },
  { k: "business", ms: "Berniaga", en: "Self-employed" },
  { k: "gov", ms: "Kerajaan", en: "Government" }
];
const DOCS = {
  salary: [["ic", "IC", "IC"], ["lic", "Lesen memandu", "Driving licence"], ["slip", "Slip gaji 3/6 bulan", "3/6 months payslip"], ["bank3", "Penyata bank 3/6 bulan", "3/6 months bank statement"], ["epf", "Penyata EPF", "EPF statement"]],
  business: [["ic", "IC", "IC"], ["lic", "Lesen memandu", "Driving licence"], ["ssm", "SSM / Lesen perniagaan", "SSM / Business licence"], ["bank6", "Penyata bank 6 bulan", "6 months bank statement"], ["formb", "Borang B / cukai", "Form B / tax return"]],
  gov: [["ic", "IC", "IC"], ["lic", "Lesen memandu", "Driving licence"], ["slip", "Slip gaji 3/6 bulan", "3/6 months payslip"], ["conf", "Surat pengesahan majikan", "Employer confirmation letter"], ["bank3", "Penyata bank 3/6 bulan", "3/6 months bank statement"]]
};
const SOURCES = [["fb", "Facebook", "Facebook"], ["tiktok", "TikTok", "TikTok"], ["ig", "Instagram", "Instagram"], ["wa", "WhatsApp", "WhatsApp"], ["google", "Google", "Google"], ["walkin", "Walk in", "Walk in"], ["ref", "Referral", "Referral"], ["repeat", "Repeat Customer", "Repeat Customer"], ["other", "Lain lain", "Others"]];
// Bank & pembiaya sewa beli kereta di Malaysia, ikut kumpulan (konvensional, Islamik, pembiaya kereta).
const BANK_GROUPS = [
  { ms: "Bank konvensional", en: "Conventional banks", list: ["Maybank", "CIMB Bank", "Public Bank", "RHB Bank", "Hong Leong Bank", "AmBank", "Affin Bank", "Alliance Bank", "UOB Malaysia", "OCBC Bank", "HSBC Bank", "Standard Chartered", "BSN"] },
  { ms: "Bank Islam / perbankan Islamik", en: "Islamic banks", list: ["Maybank Islamic", "CIMB Islamic", "Public Islamic Bank", "RHB Islamic", "Hong Leong Islamic", "AmBank Islamic", "Affin Islamic", "Alliance Islamic", "Bank Islam", "Bank Rakyat", "Bank Muamalat", "MBSB Bank", "Agrobank", "Kuwait Finance House", "Al Rajhi Bank", "OCBC Al-Amin", "HSBC Amanah", "Standard Chartered Saadiq", "BSN Islamic"] },
  { ms: "Pembiaya kereta", en: "Car financing", list: ["Toyota Capital", "Toyota Capital Islamic"] }
];
const BANKS = BANK_GROUPS.flatMap(g => g.list);
// Wan 5 Dec: senarai bank disusun A-Z (satu senarai), bank yang ditaip sendiri turut masuk. Nama yang sama dengan senarai dibetulkan ejaannya.
const bankCmp = (a, b) => a.localeCompare(b, "en", { sensitivity: "base" });
const bankList = c => [...new Set([...BANKS, ...(c.banks || []), ...(c.bankApproved ? [c.bankApproved] : [])])].sort(bankCmp);
const bankName = v => { const x = String(v || "").trim().replace(/\s+/g, " "); return BANKS.find(b => b.toLowerCase() === x.toLowerCase()) || x; };
function addBank(c, v) {
  v = bankName(v); if (!v) return;
  const b = c.banks = c.banks || [];
  if (!b.some(x => x.toLowerCase() === v.toLowerCase())) b.push(v);
}
const CAR_BRANDS = ["Toyota", "Lexus", "Perodua", "Proton", "Honda", "Nissan", "Mazda", "Mitsubishi", "Isuzu", "Hyundai", "Kia", "BYD", "Chery", "Geely", "Ford", "Subaru", "Suzuki", "Volkswagen", "Mercedes-Benz", "BMW", "Audi", "Volvo", "Tesla"];

/* ---------- Simpanan ---------- */
const LS = { data: "fuc.data", set: "fuc.settings", cars: "fuc.cars", drafts: "fuc.drafts" };
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
let DB = load(LS.data, { customers: [] });
if (!Array.isArray(DB.bankers)) DB.bankers = [];
// Status Prospect sudah dibuang (Wan 5 Dis): rekod lama dipindah ke Pending Documents (juga selepas sync dari phone lama).
const fixStatus = list => { (list || []).forEach(c => { if (!c) return; if (c.status === "prospect") c.status = "pdoc"; if (!c.carCode && CAR_CODE[c.variant]) { c.carCode = CAR_CODE[c.variant]; fixStatus.dirty = true; } if (c.status === "allocate") { c.status = "lou"; c.allocated = true; } }); return list; };
fixStatus(DB.customers);
if (fixStatus.dirty) { localStorage.setItem(LS.data, JSON.stringify(DB)); fixStatus.dirty = false; } // kod kereta dikunci pada rekod (kekal walaupun senarai Toyota berubah)
let SET = Object.assign({ lang: "en", theme: "auto", name: "", target: 6, driveOn: false, driveFileId: "", lastSync: "", driveEmail: "", notifOn: false, notifHour: 9, notifBg: false, notifPush: false }, load(LS.set, {}));
// Masa notifikasi: minit sejak tengah malam, lalai 09:30. Pelayan semak sejam sekali pada minit :30, jadi hanya :30 ditawarkan. Tetapan lama (jam) dipindahkan ke jam:30.
if (SET.notifMin == null) SET.notifMin = (SET.notifHour && SET.notifHour !== 9 ? SET.notifHour : 9) * 60 + 30;
const NOTIF_GAP = 360, NOTIF_LAST = 1290; // kali kedua: 6 jam selepas kali pertama, tidak lewat 21:30
// Hiace ada 2 model (Wan 5 Dis): P/Van dan SLWB. Senarai loan calculator hanya ada Panel Van, jadi SLWB ditambah di sini (kekal selepas muat semula senarai).
const withExtras = list => {
  const h = (list || []).find(m => m.id === "hiace" || m.name === "Hiace");
  if (h && !h.grades.some(g => /SLWB/i.test(g.name))) { const pv = h.grades[0] || {}; h.grades.push({ name: "Hiace SLWB 2.8 Turbo Diesel", fuel: "Diesel", colours: pv.colours || [] }); }
  return list;
};
let CARS = withExtras((load(LS.cars, null) || {}).cars || window.CARS_FALLBACK || []);
let CARS_META = (load(LS.cars, null) || {}).at || "";
const saveSet = () => localStorage.setItem(LS.set, JSON.stringify(SET));
const saveDB = (sync = true) => { DB.updatedAt = new Date().toISOString(); localStorage.setItem(LS.data, JSON.stringify(DB)); if (sync) scheduleSync(); queueReminders(); };
const live = () => DB.customers.filter(c => !c.deleted);
const liveBankers = () => DB.bankers.filter(b => !b.deleted).sort((a, b) => (a.name || "").localeCompare(b.name || ""));

const t = (k, v) => { let s = (T[SET.lang] || T.ms)[k]; if (s == null) s = T.ms[k] || k; if (v && typeof s === "string") for (const x in v) s = s.replace("{" + x + "}", v[x]); return s; };
const L = o => o ? (SET.lang === "en" ? o.en : o.ms) : "";
const stat = k => STATUS.find(s => s.k === k) || (k === "allocate" ? STATUS.find(s => s.k === "lou") : STATUS[0]);
const jobOf = k => JOBS.find(j => j.k === k);
const srcName = k => { const s = SOURCES.find(x => x[0] === k); return s ? (SET.lang === "en" ? s[2] : s[1]) : ""; };
const docList = c => (DOCS[c.job] || []).map(d => ({ k: d[0], n: SET.lang === "en" ? d[2] : d[1] }));
const docCount = c => { const l = docList(c); return { done: l.filter(d => c.docs && c.docs[d.k]).length, total: l.length }; };
const initials = n => (n || "?").trim().split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase();
const carLabel = c => [c.brand && c.brand !== "Toyota" ? c.brand : "Toyota", c.model].filter(Boolean).join(" ");
const waNum = p => { let d = String(p || "").replace(/\D/g, ""); if (d.startsWith("0")) d = "6" + d; return d; };
// Proper case nama: "AHMAD BIN ALI" -> "Ahmad Bin Ali"
const LOWER_WORDS = []; // Wan 4 Dec: semua perkataan proper case, termasuk Bin/Binti
const properCase = v => String(v || "").trim().replace(/\s+/g, " ").toLowerCase().split(" ").map((w, i) => i && LOWER_WORDS.includes(w) ? w : w.replace(/(^|[-(\/.])(\p{L})/gu, (m, p, ch) => p + ch.toUpperCase())).join(" ");
const isClosed = c => c.status === "deliver" || c.status === "disburse"; // Delivered dan Disbursed = semua selesai
const markDelivered = c => { if (c.status !== "deliver" && c.status !== "disburse") return; c.docs = c.docs || {}; docList(c).forEach(d => c.docs[d.k] = true); };
// Wan 21 Dis: status JPJ Registration ditekan -> Registered Date diisi tarikh hari itu (tarikh yang sudah ada tidak diganti).
// Tersalah tekan: tukar balik ke status sebelum pendaftaran pada HARI YANG SAMA -> tarikh yang diisi automatik itu dibuang.
const syncRegDate = c => {
  const today = todayISO();
  if (c.status === "jpj") { if (c.registerDate) return false; c.registerDate = c.regAuto = today; return true; }
  if (!["deliver", "disburse"].includes(c.status) && c.regAuto === today && c.registerDate === today) c.registerDate = c.regAuto = "";
  return false;
};
// Kes mati: Lost atau Loan Rejected (Wan 4 Dec: tiada reminder/wish, tidak dikira dalam pipeline aktif)
const isDead = c => c.status === "lost" || c.status === "rejected";
const isActive = c => !isDead(c) && !isClosed(c);

/* ---------- Data model & warna dari loan calculator ---------- */
function loadScript(src) {
  return new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
}
async function refreshCars(manual) {
  const base = CFG.carsSource || "";
  if (!base) return;
  try {
    const saved = window.CARS;
    window.CARS = undefined;
    await loadScript(base + "data.js?v=" + Date.now());
    const src = window.CARS, alias = window.COLOUR_ALIAS || {};
    window.CARS = saved;
    const col = (await (await fetch(base + "colours.json?v=" + Date.now())).json()).byGrade || {};
    if (!Array.isArray(src) || !src.length) throw new Error("no cars");
    CARS = withExtras(src.map(c => ({ id: c.id, name: c.name, type: c.type, grades: c.grades.map(([g, fuel]) => ({ name: g, fuel, colours: ((col[g] || col[alias[g]] || {}).colours || []).map(x => [x.name, x.hex]) })) })));
    CARS_META = todayISO();
    localStorage.setItem(LS.cars, JSON.stringify({ at: CARS_META, cars: CARS }));
    if (manual) { toast(t("carsUpdated")); render(); }
  } catch (e) { if (manual) toast("⚠ " + e.message); }
}

/* ---------- UI asas ---------- */
let TAB = "home", FILTER = "all", QUERY = "";
const SUBS = ["renewal", "birthdays", "bankers", "reports", "sources"];
let RF = { month: "", model: "", status: "", source: "", bank: "", approved: "" };
function applyTheme() {
  const th = SET.theme === "auto" ? (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : SET.theme;
  document.documentElement.dataset.theme = th;
  document.querySelector('meta[name=theme-color]').content = th === "light" ? "#f5f5f7" : "#000000";
  document.documentElement.lang = SET.lang === "en" ? "en" : "ms";
}
function toast(msg) { const el = $("#toast"); el.textContent = msg; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => el.hidden = true, 2600); }
function setTab(tab) { TAB = tab; location.hash = tab; render(); window.scrollTo(0, 0); }
function render() {
  applyTheme();
  document.querySelectorAll("[data-i]").forEach(e => e.textContent = t(e.dataset.i));
  document.querySelectorAll(".tab[data-tab]").forEach(b => b.classList.toggle("on", b.dataset.tab === (SUBS.includes(TAB) ? "more" : TAB)));
  GlassNav.sync($(".tabbar"), "fu-tab", ".tab.on", { icon: true, notch: true, size: 48, y: -26 });
  if (!render.gn) { render.gn = 1; GlassNav.watchSegs(); }
  $("#langBtn").textContent = SET.lang === "en" ? "BM" : "EN";
  const v = $("#view");
  v.innerHTML = ({ home: viewHome, customers: viewCustomers, followup: viewFollow, more: viewMore, renewal: viewRenewal, birthdays: viewBirthdays, bankers: viewBankers, reports: viewReports, sources: viewSources }[TAB] || viewHome)();
  updateSyncDot();
}
const ICON = {
  // WhatsApp bulat hijau (Wan 4 Dec): bulatan hijau + gelembung + gagang putih
  chat: '<svg class="wa" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#25D366" stroke="none"/><path d="M6.3 17.7l.9-2.5a6 6 0 1 1 2.3 2.1z" fill="none" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><path d="M9.7 9.2c.2-.4.5-.5.8-.5h.3c.2 0 .3.1.4.3l.5 1.2c.1.2 0 .4-.1.5l-.4.5c.4.8 1 1.4 1.8 1.8l.5-.4c.1-.1.3-.2.5-.1l1.2.5c.2.1.3.2.3.4v.3c0 .3-.1.6-.5.8-.5.3-1.3.3-2.4-.2a7 7 0 0 1-2.9-2.9c-.5-1.1-.5-1.9-.2-2.4z" fill="#fff" stroke="none"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  // Kenalan Google (Wan 8 Dec): bulatan biru + orang putih
  contact: '<svg class="ct" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#1a73e8" stroke="none"/><circle cx="12" cy="9.3" r="3.2" fill="#fff" stroke="none"/><path d="M6.4 17.6c.8-2.6 3-4 5.6-4s4.8 1.4 5.6 4z" fill="#fff" stroke="none"/></svg>',
  phone: '<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
  pen: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  chev: '<svg viewBox="0 0 24 24" width="16" height="16" style="stroke:var(--dim);fill:none;stroke-width:2"><path d="M9 6l6 6-6 6"/></svg>',
  doc: '<svg viewBox="0 0 24 24" width="14" height="14" style="stroke:currentColor;fill:none;stroke-width:2;vertical-align:-2px"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/></svg>'
};

/* ---------- Utama ---------- */
function scoreData() {
  const all = live(), act = all.filter(c => !isDead(c)), today = todayISO(), ym = today.slice(0, 7);
  const filled = c => c.name && c.phone && c.model && (c.source || c.voc) && (isActive(c) ? c.followUp : true);
  const dataPct = act.length ? act.filter(filled).length / act.length : 1;
  const fu = all.filter(isActive);
  const followPct = fu.length ? fu.filter(c => c.followUp && c.followUp >= today).length / fu.length : 1;
  const closeRate = all.length ? all.filter(isClosed).length / all.length : 0;
  const reg = all.filter(c => !isDead(c) && (c.registerDate || "").slice(0, 7) === ym).length;
  const target = Math.max(1, +SET.target || 6);
  const p = [Math.round(dataPct * 25), Math.round(followPct * 25), Math.round(Math.min(1, closeRate / 0.4) * 25), Math.round(Math.min(1, reg / target) * 25)];
  return { p, total: p.reduce((a, b) => a + b, 0), dataPct, followPct, closeRate, reg, target };
}
function ring(v) {
  const c = 2 * Math.PI * 26, col = v >= 80 ? "var(--green)" : v >= 60 ? "var(--acc)" : v >= 40 ? "var(--amber)" : "var(--red)";
  return `<svg class="ring" viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" stroke="var(--card2)" stroke-width="7"/><circle cx="32" cy="32" r="26" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c * v / 100} ${c}" transform="rotate(-90 32 32)"/><text x="32" y="38" text-anchor="middle" font-size="18" font-weight="700" fill="var(--txt)">${v}</text></svg>`;
}
function viewHome() {
  const all = live(), now = new Date(), today = todayISO(), ym = today.slice(0, 7);
  const lm = new Date(now.getFullYear(), now.getMonth() - 1, 1), lym = `${lm.getFullYear()}-${String(lm.getMonth() + 1).padStart(2, "0")}`;
  const newM = all.filter(c => (c.createdAt || "").slice(0, 7) === ym).length, newL = all.filter(c => (c.createdAt || "").slice(0, 7) === lym).length;
  const need = all.filter(c => isActive(c) && c.followUp && c.followUp <= today).length;
  const pend = all.filter(c => !isDead(c) && !isClosed(c) && c.job && docCount(c).done < docCount(c).total);
  const h = now.getHours(), greet = h < 12 ? t("morning") : h < 15 ? t("noon") : h < 19 ? t("evening") : t("night");
  const s = scoreData(), lvl = s.total >= 80 ? t("sExcellent") : s.total >= 60 ? t("sGood") : s.total >= 40 ? t("sAvg") : t("sWeak");
  const crit = [[t("cData"), s.p[0], Math.round(s.dataPct * 100) + t("cDataD")], [t("cFollow"), s.p[1], Math.round(s.followPct * 100) + t("cFollowD")], [t("cClose"), s.p[2], Math.round(s.closeRate * 100) + t("cCloseD")], [t("cTarget"), s.p[3], s.reg + " " + t("cTargetD", { n: s.target })]];
  const cnt = k => all.filter(c => inStat(c, k)).length;
  const src = {}; all.forEach(c => { if (c.source) src[c.source] = (src[c.source] || 0) + 1; });
  const srcMax = Math.max(1, ...Object.values(src));
  return `
  <p class="sub" style="margin:6px 0 0">${t("days")[now.getDay()]}, ${now.getDate()} ${MONTHS_FULL[now.getMonth()]}</p>
  <h1 class="hello">${greet}${SET.name ? ", " + esc(SET.name) : ""}</h1>
  <div style="height:12px"></div>
  ${SET.name && SET.phone ? "" : `<button class="banner warn" data-go="more"><span>⚠ ${t("profileNeed")}</span>${ICON.chev}</button>`}
  ${driveBanner()}
  <div class="card"><div class="row"><span class="mut">${t("newThisMonth")}</span><span class="pill">${t("newBadge")}</span></div>
    <div class="big">${newM}</div><div class="mut">${t("lastMonth")} ${newL} · ${all.length} ${t("totalRec")}</div></div>
  <div class="grid2">
    <button class="card" style="text-align:left" data-go="followup"><div class="num ${need ? "late" : ""}">${need}</div><div class="lbl">${t("needFollow")}</div><div class="mut">${t("bySchedule")}</div></button>
    <button class="card" style="text-align:left" data-docs><div class="num">${pend.length}</div><div class="lbl">${t("docsPending")}</div><div class="mut">${t("waitCust")}</div></button>
  </div>
  <div class="row h2"><span>${t("score")}</span><span class="mut" style="color:var(--acc)">${t("target")} ${s.target} ${t("units")}</span></div>
  <div class="card"><div class="row" style="justify-content:flex-start;gap:16px">${ring(s.total)}<div><div class="lbl" style="font-size:18px">${lvl}</div><div class="mut">${t("outOf")}</div></div></div>
    <div style="margin-top:10px">${crit.map(c => `<div class="bar"><div class="t"><div style="font-size:14px">${c[0]}</div><div class="mut">${c[2]}</div></div><div class="track"><div class="fill" style="width:${c[1] * 4}%"></div></div><span class="mut" style="width:42px;text-align:right">${c[1]}/25</span></div>`).join("")}</div></div>
  <div class="h2">${t("pipeline")}</div>
  <div class="list">${PIPE.filter(x => x.k !== "lost").map(x => `<button class="item" data-filter="${x.k}"><span class="dot" style="background:${STATUS_COLOR[x.k]}"></span><span class="mid">${L(x)}</span><b>${cnt(x.k)}</b>${ICON.chev}</button>`).join("")}
    <button class="item" data-filter="lost"><span class="dot" style="background:${STATUS_COLOR.lost}"></span><span class="mid mut">${t("lostNote")}</span><b>${cnt("lost")}</b>${ICON.chev}</button></div>
  <div class="h2" id="docsSec">${t("docsIncomplete")}</div>
  ${pend.length ? `<div class="list">${pend.map(custRow).join("")}</div>` : `<div class="card mut">${t("docsAllOk")}</div>`}
  <div class="h2">${t("leadSource")}</div>
  <div class="card">${Object.keys(src).length ? Object.entries(src).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<div class="bar"><span class="t" style="font-size:14px">${esc(srcName(k))}</span><div class="track"><div class="fill" style="width:${n / srcMax * 100}%"></div></div><b style="width:30px;text-align:right">${n}</b></div>`).join("") : `<span class="mut">${t("noData")}</span>`}</div>`;
}
function driveBanner() {
  if (!Drive.clientId()) return "";
  if (SET.driveOn && !Drive.connected()) return `<button class="banner" data-reconnect><span>☁ ${t("reconnect")}</span>${ICON.chev}</button>`;
  if (!SET.driveOn) return `<button class="banner" data-go="more"><span>☁ ${t("localOnly")}</span>${ICON.chev}</button>`;
  return "";
}

/* ---------- Customer ---------- */
// Nama variant ringkas untuk senarai (Wan 5 Dis): hanya bahagian yang membezakan variant dalam satu model (Vios: E, G, HEV, HEV GRS; Hilux: 2.4V, 2.4E AT, 2.4E MT, 2.8 Rogue, 2.8 GRS, 2.4 Single Cab).
// Variant di luar jadual: buang Double Cab / Panel Van dan 1.5 pada Vios.
const SHORT_VAR = {"Vios 1.5E AT":"Vios E","Vios 1.5G AT":"Vios G","Vios 1.5 HEV AT":"Vios HEV","Vios 1.5 HEV GR Sport":"Vios HEV GRS","Yaris 1.5E AT":"Yaris E","Yaris 1.5G AT":"Yaris G","Old Yaris 1.5E AT":"Old Yaris E","Old Yaris 1.5G AT":"Old Yaris G","Yaris Cross 1.5S":"Yaris Cross S","Yaris Cross 1.5S HEV":"Yaris Cross S HEV","Corolla 1.8G":"Corolla 1.8G","Corolla GR Sport":"Corolla GRS","Corolla Cross 1.8V AT":"Corolla Cross 1.8V","Corolla Cross HEV":"Corolla Cross HEV","Corolla Cross HEV GR Sport":"Corolla Cross HEV GRS","Camry 2.5V AT":"Camry 2.5V","Camry 2.5 HEV":"Camry HEV","Veloz 1.5 AT":"Veloz","Innova Zenix 2.0V":"Innova Zenix 2.0V","Innova Zenix 2.0 HEV":"Innova Zenix HEV","Fortuner 2.4 AT 4WD":"Fortuner 2.4","Fortuner 2.7 SRZ AT 4WD":"Fortuner 2.7 SRZ","Fortuner 2.8 VRZ AT 4WD":"Fortuner 2.8 VRZ","Hilux Single Cab 2.4 MT 4WD":"Hilux 2.4 Single Cab","Hilux Double Cab 2.4E MT 4WD":"Hilux 2.4E MT","Hilux Double Cab 2.4E AT 4WD":"Hilux 2.4E AT","Hilux Double Cab 2.4V AT 4WD":"Hilux 2.4V","Hilux Double Cab 2.8 Rogue AT 4WD":"Hilux 2.8 Rogue","Hilux GR Sport 2.8 AT 4WD":"Hilux 2.8 GRS","Hiace Panel Van 3.0 Turbo Diesel":"Hiace 3.0 P/Van","Hiace SLWB 2.8 Turbo Diesel":"Hiace SLWB 2.8","Harrier 2.5 HEV":"Harrier","Alphard 2.4T Executive Lounge":"Alphard","Vellfire 2.5":"Vellfire","Vellfire 2.5 HEV Executive Lounge":"Vellfire HEV"};
const shortVar = c => { if (c.brand && !/^toyota$/i.test(c.brand.trim())) { const m = (c.model || "").trim(), v = (c.variant || "").trim(); return [c.brand.trim(), m, v && !v.toLowerCase().startsWith(m.toLowerCase()) ? v : v && m ? v.slice(m.length).trim() : v].filter(Boolean).join(" ").replace(/\s+/g, " "); } const v = (c.variant || c.model || "").trim(); return SHORT_VAR[v] || v.replace(/\bDouble Cab\s+/i, "").replace(/\bPanel Van\s+/i, "").replace(/^Vios 1\.5\s?/i, "Vios ").replace(/\s+/g, " ").trim(); };
function custRow(c) {
  const d = docCount(c), st = stat(c.status);
  // Wan 5 Dis: penunjuk dokumen (✓ Documents / x/y) dibuang dari baris senarai; status Pending Documents sudah menunjukkan dokumen belum lengkap.
  return `<button class="item" data-open="${c.id}"><span class="av">${esc(initials(c.name))}</span><span class="mid"><div class="nm">${esc(c.name)}</div><div class="ds"><span class="dot" style="background:${STATUS_COLOR[st.k]}"></span>${L(st)}</div>${carPill(c) || shortVar(c) ? `<div class="ds crow">${carPill(c)}${shortVar(c) ? `<span class="cv">${esc(shortVar(c))}</span>` : ""}${showCode(c) ? `<span class="pill code">${esc(carCodeOf(c))}</span>` : ""}</div>` : ""}</span>${ICON.chev}</button>`;
}
function viewCustomers() {
  const all = live(), q = QUERY.toLowerCase().trim(), qd = q.replace(/\D/g, "");
  let list = all.filter(c => FILTER === "all" || inStat(c, FILTER));
  if (q) list = list.filter(c => (c.name || "").toLowerCase().includes(q) || regOf(c).toLowerCase().replace(/\s/g, "").includes(q.replace(/\s/g, "")) || (qd && waNum(c.phone).includes(qd.replace(/^0/, ""))));
  // Wan 13 Dis: susunan senarai ikut status (Pending Processing paling atas; Delivered, Disbursed, Loan Rejected di bawah; Lost paling bawah), dalam status sama yang terkini dahulu.
  const RANK = ["pproc", "pdoc", "lou", "agree", "ehak", "jpj", "ins", "deliver", "disburse", "rejected", "lost"], rk = c => { const i = RANK.indexOf(c.status); return i < 0 ? RANK.length : i; };
  list.sort((a, b) => rk(a) - rk(b) || (b.updatedAt || "").localeCompare(a.updatedAt || ""));
  const cnt = k => k === "all" ? all.length : all.filter(c => inStat(c, k)).length;
  return `<h1>${t("customers")}</h1><p class="sub">${t("ofRecords", { a: list.length, b: all.length })}</p>
  <label class="search">${ICON.search}<input id="q" type="search" placeholder="${t("search")}" value="${esc(QUERY)}"></label>
  <div class="chips">${[{ k: "all", ms: t("all"), en: t("all") }, ...PIPE].map(s => `<button class="chip ${FILTER === s.k ? "on" : ""}" data-filter="${s.k}">${L(s)}<b>${cnt(s.k)}</b></button>`).join("")}</div>
  ${driveBanner()}
  ${list.length ? `<div class="list">${list.map(custRow).join("")}</div>` : `<div class="empty">${t("noCust")}</div>`}`;
}

/* ---------- Follow up ---------- */
function viewFollow() {
  const today = todayISO(), wk = addDays(today, 7);
  const all = live().filter(c => isActive(c) && c.followUp).sort((a, b) => a.followUp.localeCompare(b.followUp));
  const late = all.filter(c => c.followUp < today), td = all.filter(c => c.followUp === today), nx = all.filter(c => c.followUp > today && c.followUp <= wk);
  const row = c => `<div class="item"><button class="av" data-open="${c.id}">${esc(initials(c.name))}</button><button class="mid" style="text-align:left" data-open="${c.id}"><div class="nm">${esc(c.name)}</div><div class="ds ${c.followUp < today ? "late" : ""}">${fmtDate(c.followUp)} · ${L(stat(c.status))}</div></button>
    ${c.phone ? `<a class="ibtn" href="https://wa.me/${waNum(c.phone)}" target="_blank" rel="noopener" aria-label="WhatsApp">${ICON.chat}</a>` : ""}<button class="ibtn solid" data-done="${c.id}" aria-label="✓">${ICON.check}</button></div>`;
  const sec = (title, arr) => arr.length ? `<div class="h2">${title} <span class="mut">${arr.length}</span></div><div class="list">${arr.map(row).join("")}</div>` : "";
  return `<h1>${t("followUp")}</h1><p class="sub">${t("followHint")}</p>
  <div class="grid3"><div class="card"><div class="num" style="color:var(--red)">${late.length}</div><div class="mut">${t("late")}</div></div>
  <div class="card"><div class="num" style="color:var(--amber)">${td.length}</div><div class="mut">${t("today")}</div></div>
  <div class="card"><div class="num">${nx.length}</div><div class="mut">${t("next7")}</div></div></div>
  ${sec(t("late"), late)}${sec(t("today"), td)}${sec(t("next7t"), nx)}
  ${!late.length && !td.length && !nx.length ? `<div class="empty">${t("nothingFollow")}</div>` : ""}`;
}
function markFollowed(id) {
  const c = DB.customers.find(x => x.id === id); if (!c) return;
  const next = addDays(todayISO(), 3);
  c.followUp = next; log(c, t("logFollow")); touch(c); saveDB();
  toast(t("followDone", { d: fmtDate(next) }));
}
const log = (c, text) => { (c.logs = c.logs || []).unshift({ t: new Date().toISOString(), text }); c.logs = c.logs.slice(0, 50); };
const touch = c => c.updatedAt = new Date().toISOString();

/* ---------- Lagi ---------- */
function viewMore() {
  const cid = Drive.clientId();
  const nModels = CARS.length, nVar = CARS.reduce((a, c) => a + c.grades.length, 0);
  const seg = (name, opts, cur) => `<div class="seg">${opts.map(([v, l]) => `<button class="${cur === v ? "on" : ""}" data-set="${name}" data-val="${v}">${l}</button>`).join("")}</div>`;
  const connected = SET.driveOn && Drive.connected();
  const tools = [["renewal", "tRenew", "tRenewD", renewList().filter(x => x.days <= 30).length], ["birthdays", "tBday", "tBdayD", bdayList().filter(x => x.days <= 7).length], ["bankers", "tBanker", "tBankerD", liveBankers().length], ["reports", "tReport", "tReportD", 0], ["sources", "tSource", "tSourceD", 0]];
  return `<h1>${t("more")}</h1><div style="height:8px"></div>
  <div class="list menu">${tools.map(([k, a, b, n]) => `<button class="item" data-go="${k}"><span class="mid"><div>${t(a)}</div><div class="ds">${t(b)}</div></span>${n ? `<b class="badge${k === "bankers" ? " ok" : ""}">${n}</b>` : ""}${ICON.chev}</button>`).join("")}</div>
  ${notifCard()}
  ${cid ? `  <div class="sec">${t("secDrive")}</div>
  <div class="card">
    <div class="row"><div class="lbl">☁ ${t("secDrive")}</div><span class="pill" style="${connected ? "color:var(--green)" : SET.driveOn ? "color:var(--amber)" : ""}">${connected ? t("driveOn") : SET.driveOn ? t("drivePaused") : t("driveOff")}</span></div>
    <p class="mut" style="margin:6px 0 0">${t("driveD")}<b>${esc(Drive.fileName())}</b></p>
    <p class="mut" style="margin:6px 0 0">${t("driveRestore")}</p>
    ${SET.driveOn ? `<p class="mut" style="margin:6px 0 0">${esc(SET.driveEmail)}${Drive.canRefresh() ? " · " + t("keyOn") : ""}${SET.lastSync ? " · <b>" + t("lastSync") + ": " + new Date(SET.lastSync).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) + "</b>" : ""}</p>` : ""}
    ${SET.driveOn && Drive.hasServer() && !Drive.canRefresh() ? `<button class="btn" data-keyon>🔑 ${t("keyGet")}</button>` : ""}
    ${SET.driveOn ? `<button class="btn" data-sync>${connected ? t("syncNow") : t("reconnect")}</button><button class="btn danger" data-signout>${t("signOut")}</button>`
      : `<button class="btn" data-signin>${t("signIn")}</button>`}
  </div>
` : ""}
  <div class="sec">${t("secProfile")}</div>
  <div class="fg"><label class="f ${SET.name ? "" : "miss"}"><span>${t("saName")}<b class="req"> *</b></span><input id="saName" required placeholder="${t("saNamePh")}" value="${esc(SET.name)}" autocomplete="name"></label>
    <label class="f ${SET.phone ? "" : "miss"}"><span>${t("saPhone")}<b class="req"> *</b></span><input id="saPhone" required type="tel" inputmode="tel" placeholder="016-331 3607" value="${esc(SET.phone || "")}" autocomplete="tel"></label>
    <label class="f"><span>${t("monthTarget")}</span><input id="saTarget" type="number" min="1" inputmode="numeric" value="${esc(SET.target)}"></label></div>
  <div class="sec">${t("secView")}</div>
  <div class="card"><div class="lbl">${t("lang")}</div><div class="mut">${t("langD")}</div>${seg("lang", [["ms", "Bahasa Malaysia"], ["en", "English"]], SET.lang)}</div>
  <div class="card"><div class="lbl">${t("theme")}</div><div class="mut">${t("themeD")}</div>${seg("theme", [["light", t("light")], ["dark", t("dark")], ["auto", t("auto")]], SET.theme)}</div>
  <div class="sec">${t("secData")}</div>
  <div class="list menu">
    <button class="item" data-csv><span class="mid">${t("exportCsv")}</span>${ICON.chev}</button>
    <button class="item" data-json><span class="mid">${t("exportJson")}</span>${ICON.chev}</button>
    <label class="item" style="cursor:pointer"><span class="mid">${t("importJson")}</span><input id="imp" type="file" accept=".json,application/json" hidden>${ICON.chev}</label>
    <button class="item" data-cars><span class="mid"><div>${t("carData")}</div><div class="ds">${t("carSrc")} · ${nModels} ${t("models")}, ${nVar} ${t("variants")}${CARS_META ? " · " + fmtDate(CARS_META) : ""}</div></span><span class="pill">${t("refresh")}</span></button>
  </div>
  <p class="hint">${t("about")} · <a href="privacy.html" style="text-decoration:underline">Privacy</a></p>`;
}

/* ---------- Alat: Renewal, Birthday, Banker, Laporan, Sumber lead ---------- */
const dayDiff = (a, b) => Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / 864e5);
const isoOf = (y, md) => { if (md === "02-29" && !(y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0))) md = "02-28"; return `${y}-${md}`; };
const waLink = (phone, msg) => `https://wa.me/${waNum(phone)}?text=${encodeURIComponent(msg)}`;
const msgT = (k, v) => { let s = (T[SET.msgLang || SET.lang] || T.ms)[k] || T.ms[k]; if (v) for (const x in v) s = s.replace("{" + x + "}", v[x]); return s; };
const styleKey = k => k + ((SET.msgStyle || "i") === "g" ? "_g" : "_i");
// Wan 5 Dec: mesej WhatsApp (birthday, renewal) guna nama ringkas, bukan nama penuh.
// "Muhammad Ridzuan bin Jasni" -> "Ridzuan"; "Nur Aisyah binti Ali" -> "Aisyah"; "Ahmad bin Ali" -> "Ahmad"; "Wan Jasni" -> "Wan".
// Nama pertama yang hanya awalan (Muhammad, Nur, Siti...) dan gelaran (Dato', Dr, Hj) dilangkau; bin/binti/a/l/a/p dan selepasnya dibuang.
const NAME_SKIP = new Set(["muhammad", "mohammad", "mohamad", "mohamed", "mohd", "muhd", "md", "nur", "nurul", "nor", "noor", "siti", "dato", "datuk", "datin", "dr", "hj", "hjh", "haji", "hajjah", "tan", "sri", "seri", "encik", "en", "puan", "pn", "cik", "tuan"]);
const NAME_STOP = new Set(["bin", "binti", "bt", "b", "a/l", "a/p", "al", "ap", "s/o", "d/o"]);
function shortName(full) {
  const clean = w => w.toLowerCase().replace(/[^a-z/']/g, "").replace(/'$/, "");
  let w = String(full || "").trim().split(/\s+/).filter(Boolean);
  const stop = w.findIndex((x, i) => i > 0 && NAME_STOP.has(clean(x)));
  if (stop > 0) w = w.slice(0, stop);
  const keep = w.filter(x => !NAME_SKIP.has(clean(x)));
  return (keep[0] || w[0] || "").trim();
}
// Wan 5 Dec: gelaran di depan nama ringkas. Muslim (bin/binti atau nama Melayu biasa) = "Cik Ahmad"; bukan Muslim = "Mr. Lim" / "Ms. Wei".
// Jantina dari digit akhir IC (ganjil lelaki, genap perempuan; 4 digit akhir pun cukup). Bukan Muslim tanpa IC: tiada gelaran (nama sahaja).
// Cina: nama keluarga dahulu ("Lim Wei Jie" -> "Mr. Lim"); India: a/l, s/o = Mr., a/p, d/o = Ms. Nama tidak dikenali: "Cik" (gelaran neutral Bahasa Melayu).
const MUSLIM_NAMES = new Set(["muhammad", "mohammad", "mohamad", "mohamed", "mohd", "muhd", "md", "ahmad", "abdul", "abd", "abdullah", "nur", "nurul", "nor", "noor", "siti", "nik", "wan", "syed", "sayed", "sharifah", "syarifah", "tengku", "tunku", "megat", "che", "nurin", "nurfarah", "norazlina", "mohamed"]);
const CN_SURNAMES = new Set(["lim", "lee", "tan", "wong", "ng", "chan", "chong", "chin", "teo", "yap", "ong", "goh", "low", "loh", "lau", "liew", "lai", "leong", "leow", "koh", "khoo", "kok", "kwan", "tay", "tang", "teh", "toh", "yeo", "yeoh", "yeow", "yong", "yoong", "wee", "woo", "wu", "chen", "chia", "chew", "cheah", "cheong", "choo", "foo", "fong", "ho", "hoo", "hew", "heng", "kam", "kang", "kho", "kong", "lam", "lian", "lin", "liu", "loke", "long", "lye", "mah", "moey", "mok", "ooi", "pang", "phang", "poh", "pua", "quek", "saw", "see", "seow", "sia", "sim", "sin", "soh", "soo", "sow", "tai", "tham", "thong", "ting", "tong", "voon", "yau", "yee", "yip", "yuen", "zhang", "zhou", "wang", "li", "lu", "ma", "xu", "yang", "zhao", "huang", "hong", "hung", "hon", "chua", "gan", "ang", "ding", "eng", "kuan", "lok", "lo", "shum", "siew"]);
// Pulangkan {name, non}: non = bukan Muslim (guna ucapan "Hai", bukan "Assalamualaikum", walaupun gaya Islamik dipilih).
function greetInfo(c) {
  const clean = w => w.toLowerCase().replace(/[^a-z/']/g, "").replace(/'$/, "");
  const toks = String(c.name || "").trim().split(/\s+/).filter(Boolean).map(clean);
  const short = shortName(c.name);
  if (!short) return { name: "", non: false };
  const has = (...a) => a.some(x => toks.includes(x));
  const digits = String(c.ic || "").replace(/\D/g, "") || String(c.icLast4 || "").replace(/\D/g, "");
  const male = digits ? +digits.slice(-1) % 2 === 1 : null;
  const mr = "Mr. " + short, ms = "Ms. " + short;
  if (has("a/l", "s/o")) return { name: mr, non: true };
  if (has("a/p", "d/o")) return { name: ms, non: true };
  if (has("bin", "binti", "bt")) return { name: "Cik " + short, non: false };
  const chinese = toks[0] && CN_SURNAMES.has(toks[0]) && toks[1] !== "sri" && !toks.some(x => MUSLIM_NAMES.has(x));
  if (chinese) { const sn = String(c.name).trim().split(/\s+/)[0]; return { name: male === null ? sn : (male ? "Mr. " : "Ms. ") + sn, non: true }; }
  return { name: "Cik " + short, non: false }; // Muslim (nama Melayu) dan nama tidak dikenali
}
const greetName = c => greetInfo(c).name;
const msgKey = (k, c) => greetInfo(c).non ? k + "_g" : styleKey(k);
const renewText = (c, date) => msgT(msgKey("renewMsg", c), { name: greetName(c), car: carTxt(c) || msgT("carFallback"), date: fmtDate(date) });
// Wan 5 Dec: tiada "Daripada {nama SA}" di hujung ucapan (customer sudah tahu mesej dari siapa).
const bdayText = c => msgT(msgKey("bdayMsg", c), { name: greetName(c), sa: "" });
const msgSeg = kind => { const seg = (key, opts, cur) => `<div class="seg">${opts.map(([v, l]) => `<button class="${cur === v ? "on" : ""}" data-set="${key}" data-val="${v}">${l}</button>`).join("")}</div>`;
  const sample = { name: "Ahmad Bin Ali", model: "Vios", regNo: "ABC 1234", brand: "Toyota" };
  const text = kind === "renew" ? renewText(sample, addDays(todayISO(), 30)) : bdayText(sample);
  return `<div class="card"><div class="row"><span class="lbl">${t("msgLang")}</span><span class="mut">${t("msgLangD")}</span></div>${seg("msgLang", [["ms", "Bahasa Melayu"], ["en", "English"]], SET.msgLang || SET.lang)}
  <div class="row" style="margin-top:12px"><span class="lbl">${t("msgStyle")}</span></div>${seg("msgStyle", [["i", "☪️ " + t("styleI")], ["g", "🌏 " + t("styleG")]], SET.msgStyle || "i")}
  <div class="mut" style="margin-top:12px">${t("msgPreview")}</div><div class="preview">${esc(text)}</div></div>`; };
const subHead = (title, sub) => `<button class="back" data-go="more">‹ ${t("back")}</button><h1>${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ""}`;
const whenTxt = n => n === 0 ? t("todayW") : n > 0 ? t("daysLeft", { n }) : t("daysAgo", { n: -n });
// Wan 9 Dec: "Plate no." dibuang (sama dengan Registration No.); data plate lama dibaca sebagai regNo.
const regOf = c => c.regNo || (c.plate || "").toUpperCase();
const carTxt = c => [c.model ? carLabel(c) : "", regOf(c)].filter(Boolean).join(" ");

// Renewal tahunan: ulang tahun tarikh register (atau tarikh renew yang diisi), dari 30 hari lepas hingga 60 hari akan datang.
function renewList() {
  const today = todayISO(), y0 = +today.slice(0, 4), out = [];
  live().forEach(c => {
    if (isDead(c)) return;
    const base = c.renewDate || c.registerDate; if (!base) return;
    const md = base.slice(5, 10);
    let cycle = "";
    for (let y = y0 - 1; y <= y0 + 1; y++) { const d = isoOf(y, md); if (d > base && dayDiff(today, d) >= -30) { cycle = d; break; } }
    if (c.renewDate && !cycle && dayDiff(today, c.renewDate) >= -30) cycle = c.renewDate;
    if (!cycle || c.renewDone === cycle) return;
    const days = dayDiff(today, cycle);
    if (days <= 60) out.push({ c, cycle, days });
  });
  return out.sort((a, b) => a.days - b.days);
}
function viewRenewal() {
  const list = renewList(), hasDate = live().some(c => c.registerDate || c.renewDate);
  const row = x => { const c = x.c, msg = renewText(c, x.cycle);
    return `<div class="item"><button class="av" data-open="${c.id}">${esc(initials(c.name))}</button><button class="mid" style="text-align:left" data-open="${c.id}"><div class="nm">${esc(c.name)}</div><div class="ds ${x.days < 0 ? "late" : ""}">${fmtDate(x.cycle)} · ${whenTxt(x.days)}${carTxt(c) ? " · " + esc(carTxt(c)) : ""}</div></button>
    ${c.phone ? `<a class="wbtn" href="${esc(waLink(c.phone, msg))}" target="_blank" rel="noopener">${ICON.chat}${t("remindBtn")}</a>` : ""}<button class="ibtn solid" data-renewdone="${c.id}" data-cycle="${x.cycle}" aria-label="✓">${ICON.check}</button></div>`; };
  const sec = (title, arr) => arr.length ? `<div class="h2">${title} <span class="mut">${arr.length}</span></div><div class="list">${arr.map(row).join("")}</div>` : "";
  const late = list.filter(x => x.days < 0), d30 = list.filter(x => x.days >= 0 && x.days <= 30), d60 = list.filter(x => x.days > 30);
  return `<div class="vsm">${subHead(t("tRenew"), t("renewHint"))}
  ${msgSeg("renew")}
  <div class="grid3"><div class="card"><div class="num" style="color:var(--red)">${late.length}</div><div class="mut">${t("renewLate")}</div></div>
  <div class="card"><div class="num" style="color:var(--amber)">${d30.length}</div><div class="mut">${t("renew30")}</div></div>
  <div class="card"><div class="num">${d60.length}</div><div class="mut">${t("renew60")}</div></div></div>
  ${sec(t("renewLate"), late)}${sec(t("renew30"), d30)}${sec(t("renew60"), d60)}
  ${!list.length ? `<div class="empty">${hasDate ? t("renewNone") : t("renewNeed")}</div>` : ""}</div>`;
}

// Birthday dari No. IC (tarikh lahir sahaja disimpan).
function bdayList() {
  const today = todayISO(), y0 = +today.slice(0, 4), out = [];
  live().forEach(c => {
    if (isDead(c) || !c.icDob) return;
    const md = c.icDob.slice(5, 10);
    let d = isoOf(y0, md); if (dayDiff(today, d) < 0) d = isoOf(y0 + 1, md);
    const year = d.slice(0, 4); if (c.bdayWished === year) return;
    const days = dayDiff(today, d);
    if (days <= 62) out.push({ c, date: d, days, age: +year - +c.icDob.slice(0, 4) });
  });
  return out.sort((a, b) => a.days - b.days);
}
function viewBirthdays() {
  const list = bdayList(), today = todayISO(), ym = today.slice(0, 7);
  const nm = new Date(+today.slice(0, 4), +today.slice(5, 7), 1), nym = `${nm.getFullYear()}-${String(nm.getMonth() + 1).padStart(2, "0")}`;
  const row = x => { const c = x.c, msg = bdayText(c);
    return `<div class="item"><button class="av" data-open="${c.id}">${esc(initials(c.name))}</button><button class="mid" style="text-align:left" data-open="${c.id}"><div class="nm">${esc(c.name)}</div><div class="ds">${+x.date.slice(8, 10)} ${MONTHS_FULL[+x.date.slice(5, 7) - 1]} · ${whenTxt(x.days)} · ${t("turns", { n: x.age })}</div></button>
    ${c.phone ? `<a class="wbtn" href="${esc(waLink(c.phone, msg))}" target="_blank" rel="noopener">${ICON.chat}${t("wishBtn")}</a>` : ""}<button class="ibtn solid" data-bdaydone="${c.id}" data-year="${x.date.slice(0, 4)}" aria-label="✓">${ICON.check}</button></div>`; };
  const sec = (title, arr) => arr.length ? `<div class="h2">${title} <span class="mut">${arr.length}</span></div><div class="list">${arr.map(row).join("")}</div>` : "";
  const td = list.filter(x => x.days === 0), wk = list.filter(x => x.days > 0 && x.days <= 7);
  const mo = list.filter(x => x.days > 7 && x.date.slice(0, 7) === ym), nx = list.filter(x => x.days > 7 && x.date.slice(0, 7) === nym);
  const hasIc = live().some(c => c.icDob);
  return `${subHead(t("tBday"), t("bdayHint"))}
  ${msgSeg("bday")}
  ${sec(t("bdayToday"), td)}${sec(t("bdayWeek"), wk)}${sec(t("bdayMonth"), mo)}${sec(t("bdayNext"), nx)}
  ${!td.length && !wk.length && !mo.length && !nx.length ? `<div class="empty">${hasIc ? t("bdayNone") : t("bdayNeed")}</div>` : ""}`;
}

// Keputusan bank bagi satu kes: lulus / tolak / menunggu.
function bankOutcome(c, bank) {
  if (c.bankApproved) return !bank || c.bankApproved === bank ? "ok" : "no";
  return isDead(c) ? "no" : "wait";
}
const rateTxt = (ok, no) => ok + no ? `${ok}/${ok + no} · ${Math.round(ok / (ok + no) * 100)}%` : "—";
function bankerStats(b) {
  const cs = live().filter(c => c.bankerId === b.id);
  const o = cs.map(c => bankOutcome(c, b.bank));
  return { n: cs.length, ok: o.filter(x => x === "ok").length, no: o.filter(x => x === "no").length, wait: o.filter(x => x === "wait").length };
}
function viewBankers() {
  const list = liveBankers();
  const row = b => { const s = bankerStats(b);
    return `<div class="item"><button class="av" data-banker="${b.id}">${esc(initials(b.name))}</button><button class="mid" style="text-align:left" data-banker="${b.id}"><div class="nm">${esc(b.name)}</div><div class="ds">${esc(b.bank || "")}${b.branch ? " · " + esc(b.branch) : ""} · ${t("cases", { n: s.n })}</div><div class="ds">${s.ok + s.no ? `${t("approved")} ${rateTxt(s.ok, s.no)}` : ""}${s.wait ? ` · ${s.wait} ${t("pendingW")}` : ""}</div></button>
    ${b.phone ? `<a class="ibtn" href="https://wa.me/${waNum(b.phone)}" target="_blank" rel="noopener" aria-label="WhatsApp">${ICON.chat}</a><a class="ibtn" href="tel:+${waNum(b.phone)}" aria-label="${t("call")}">${ICON.phone}</a>` : ""}</div>`; };
  return `${subHead(t("tBanker"), t("bankers", { n: list.length }))}
  <button class="btn" data-addbanker>+ ${t("addBanker")}</button>
  ${list.length ? `<div class="list" style="margin-top:12px">${list.map(row).join("")}</div>` : `<div class="empty">${t("noBanker")}</div>`}
  <p class="hint">${t("approvalRule")}</p>`;
}
function bankerField(c) {
  const list = liveBankers();
  const opt = (v, l, cur) => `<option value="${esc(v)}" ${v === cur ? "selected" : ""}>${esc(l)}</option>`;
  if (!list.length) return `<label class="f"><span>${t("fBanker")}</span><input name="banker" placeholder="${t("optional")}" value="${esc(c.banker || "")}"></label>`;
  const legacy = c.banker && !c.bankerId;
  return `<label class="f sel"><span>${t("fBanker")}</span><select name="bankerId">${opt("", legacy ? c.banker : t("chooseBanker"), c.bankerId || "")}${list.map(b => opt(b.id, b.name + (b.bank ? " · " + b.bank : ""), c.bankerId)).join("")}</select></label>`;
}
function openBankerForm(id) {
  const b = id ? DB.bankers.find(x => x.id === id) : {};
  if (id && !b) return;
  SHEET = { mode: "banker", id };
  const opt = (v, l, cur) => `<option value="${esc(v)}" ${v === cur ? "selected" : ""}>${esc(l)}</option>`;
  const s = id ? bankerStats(b) : null;
  const body = `
  <div class="sec">${t("tBanker")}</div>
  <div class="fg">
    ${"contacts" in navigator && "select" in (navigator.contacts || {}) ? `<button type="button" class="cchip" style="margin:10px 14px" data-pickcontact>👤 ${t("pickContact")}</button>` : ""}
    <label class="f"><span>${t("bName")}</span><input name="b_name" placeholder="Wan Jasni" value="${esc(b.name || "")}" autocomplete="off"></label>
    <label class="f sel"><span>${t("bBank")}</span><select name="b_bank">${opt("", t("choose"), b.bank || "")}${BANK_GROUPS.map(g => `<optgroup label="${esc(L(g))}">${g.list.map(x => opt(x, x, b.bank)).join("")}</optgroup>`).join("")}</select></label>
    <div class="f2"><label class="f"><span>${t("bBranch")}</span><input name="b_branch" placeholder="${t("optional")}" value="${esc(b.branch || "")}"></label>
      <label class="f"><span>${t("bPhone")}</span><input name="b_phone" type="tel" inputmode="tel" placeholder="012-345 6789" value="${esc(b.phone || "")}"></label></div>
    <label class="f"><span>${t("bNote")}</span><textarea name="b_note" placeholder="${t("optional")}">${esc(b.note || "")}</textarea></label>
  </div><p class="note">${t("bOnly")}</p>
  ${s && s.n ? `<div class="card"><div class="row"><span class="lbl">${t("cases", { n: s.n })}</span><span class="mut">${s.ok} ${t("approved")} · ${s.no} ${t("rejected")} · ${s.wait} ${t("pendingW")}</span></div>
    <div class="list" style="margin-top:8px">${live().filter(c => c.bankerId === id).map(custRow).join("")}</div></div>` : ""}
  <button class="btn" data-savebanker>${t("save")}</button>
  ${id ? `<button class="btn danger" data-delbanker="${id}">${t("del")}</button>` : ""}`;
  openSheet(id ? t("editBanker") : t("newBanker"), body, { label: t("cancel"), fn: closeSheet }, { label: t("save"), fn: saveBanker });
}
function saveBanker() {
  if (!SHEET || SHEET.mode !== "banker") return;
  const f = $("#sheetBody"), v = n => (f.querySelector(`[name=${n}]`) || {}).value || "";
  const name = properCase(v("b_name")); if (!name) { toast(t("needName")); return; }
  let b = SHEET.id ? DB.bankers.find(x => x.id === SHEET.id) : null;
  if (!b) { b = { id: uid(), createdAt: new Date().toISOString() }; DB.bankers.push(b); }
  Object.assign(b, { name, bank: v("b_bank"), branch: v("b_branch").trim(), phone: v("b_phone").trim(), note: v("b_note").trim(), updatedAt: new Date().toISOString() });
  DB.customers.forEach(c => { if (c.bankerId === b.id && c.banker !== name) { c.banker = name; touch(c); } });
  saveDB(); syncAfterSave(); toast(t("saved")); closeSheet();
}

// Laporan: tapis + salin CSV + kadar lulus ikut bank.
function reportRows() {
  return live().filter(c => (!RF.month || (c.createdAt || "").slice(0, 7) === RF.month) && (!RF.model || c.model === RF.model) && (!RF.status || inStat(c, RF.status))
    && (!RF.source || c.source === RF.source) && (!RF.bank || (c.banks || []).includes(RF.bank)) && (!RF.approved || c.bankApproved === RF.approved))
    .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
}
function bankRates() {
  const m = {};
  live().forEach(c => {
    if (c.payment === "cash") return;
    const banks = [...new Set([...(c.banks || []), ...(c.bankApproved ? [c.bankApproved] : [])])];
    banks.forEach(b => { const o = bankOutcome(c, b), r = m[b] = m[b] || { ok: 0, no: 0, wait: 0 }; r[o === "ok" ? "ok" : o === "no" ? "no" : "wait"]++; });
  });
  return Object.entries(m).sort((a, b) => (b[1].ok + b[1].no + b[1].wait) - (a[1].ok + a[1].no + a[1].wait));
}
function viewReports() {
  const all = live(), rows = reportRows();
  const opt = (v, l, cur) => `<option value="${esc(v)}" ${v === cur ? "selected" : ""}>${esc(l)}</option>`;
  const months = [...new Set(all.map(c => (c.createdAt || "").slice(0, 7)).filter(Boolean))].sort().reverse();
  const models = [...new Set(all.map(c => c.model).filter(Boolean))].sort();
  const usedBanks = [...new Set(all.flatMap(c => [...(c.banks || []), c.bankApproved || ""]).filter(Boolean))];
  const bankOpts = cur => BANKS.filter(b => usedBanks.includes(b)).concat(usedBanks.filter(b => !BANKS.includes(b))).map(b => opt(b, b, cur)).join("");
  const sel = (k, label, allLabel, opts) => `<label class="f sel"><span>${label}</span><select data-rf="${k}">${opt("", allLabel, RF[k])}${opts}</select></label>`;
  const active = Object.values(RF).some(Boolean);
  const sub = c => [L(stat(c.status)), c.model ? carLabel(c) : "", c.payment === "cash" ? t("cash") : c.bankApproved ? t("approvedAt", { b: c.bankApproved }) : (c.banks || []).length ? t("submitN", { n: c.banks.length }) : ""].filter(Boolean).join(" · ");
  const rates = bankRates();
  return `${subHead(t("tReport"), t("rRecords", { a: rows.length, b: all.length }))}
  <div class="fg">
    <div class="f2">${sel("month", t("rMonth"), t("allMonths"), months.map(m => opt(m, `${MONTHS_FULL[+m.slice(5, 7) - 1]} ${m.slice(0, 4)}`, RF.month)).join(""))}${sel("model", t("rModel"), t("allModels"), models.map(m => opt(m, m, RF.model)).join(""))}</div>
    <div class="f2">${sel("status", t("rStatus"), t("allStatus"), PIPE.map(s => opt(s.k, L(s), RF.status)).join(""))}${sel("source", t("rSource"), t("allSource"), SOURCES.map(s => opt(s[0], SET.lang === "en" ? s[2] : s[1], RF.source)).join(""))}</div>
    <div class="f2">${sel("bank", t("rBank"), t("allBanks"), bankOpts(RF.bank))}${sel("approved", t("rApproved"), t("allBanks"), bankOpts(RF.approved))}</div>
  </div>
  <div class="grid2"><button class="btn" style="margin:0" data-rcsv ${rows.length ? "" : "disabled"}>${t("copyCsv")}</button><button class="btn danger" style="margin:0" data-rclear ${active ? "" : "disabled"}>${t("rClear")}</button></div>
  ${rows.length ? `<div class="list" style="margin-top:12px">${rows.map(c => `<button class="item" data-open="${c.id}"><span class="av">${esc(initials(c.name))}</span><span class="mid"><div class="nm">${esc(c.name)}</div><div class="ds"><span class="dot" style="background:${STATUS_COLOR[stat(c.status).k]}"></span>${esc(sub(c))}</div></span>${ICON.chev}</button>`).join("")}</div>` : `<div class="empty">${t("noCust")}</div>`}
  <div class="h2">${t("rateByBank")}</div>
  <div class="card">${rates.length ? rates.map(([b, r]) => `<div class="bar"><span class="t" style="font-size:14px">${esc(b)}<div class="mut">${rateTxt(r.ok, r.no)}${r.wait ? ` · ${r.wait} ${t("pendingW")}` : ""}</div></span><div class="track"><div class="fill" style="width:${r.ok + r.no ? r.ok / (r.ok + r.no) * 100 : 0}%;background:var(--green)"></div></div></div>`).join("") : `<span class="mut">${t("noData")}</span>`}</div>
  <p class="hint">${t("rateNote")} ${t("approvalRule")}</p>`;
}

// Sumber lead: jumlah lead dan kadar closing (Delivered), peratus selepas 5 lead.
function viewSources() {
  const all = live(), m = {};
  all.forEach(c => { if (!c.source) return; const r = m[c.source] = m[c.source] || { n: 0, c: 0 }; r.n++; if (isClosed(c)) r.c++; });
  const list = Object.entries(m).sort((a, b) => b[1].n - a[1].n || b[1].c - a[1].c);
  const max = Math.max(1, ...list.map(x => x[1].n));
  return `${subHead(t("tSource"), t("srcHint"))}
  ${list.length ? `<div class="card">${list.map(([k, r]) => `<div class="srow"><div class="row"><span class="lbl">${esc(srcName(k) || k)}</span>${r.n >= 5 ? `<b style="color:var(--green)">${Math.round(r.c / r.n * 100)}%</b>` : `<span class="mut">${t("srcLow")}</span>`}</div>
    <div class="mut">${r.n >= 5 ? t("srcRate", { c: r.c, n: r.n }) : t("srcLowD", { n: r.n })}</div>
    <div class="track" style="margin-top:6px"><div class="fill" style="width:${r.n / max * 100}%"></div></div></div>`).join("")}</div>` : `<div class="empty">${t("noSource")}</div>`}
  <p class="hint">${t("srcNote")}</p>`;
}

/* ---------- Notifikasi phone + kalendar (.ics) ---------- */
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const notifSupported = "Notification" in window;
// Tarikh renewal seterusnya (hari ini atau selepas): ulang tahun tarikh register, atau tarikh renew yang diisi.
function nextRenew(c, today) {
  const base = c.renewDate || c.registerDate; if (!base) return "";
  const md = base.slice(5, 10), y0 = +today.slice(0, 4);
  for (let y = y0 - 1; y <= y0 + 2; y++) { const d = isoOf(y, md); if ((c.renewDate ? d >= c.renewDate : d > c.registerDate) && d >= today) return d; }
  return "";
}
function nextBday(c, today) {
  if (!c.icDob) return "";
  const md = c.icDob.slice(5, 10), y0 = +today.slice(0, 4);
  let d = isoOf(y0, md); if (d < today) d = isoOf(y0 + 1, md); return d;
}
// Senarai peringatan setahun ke depan untuk service worker.
function buildReminders() {
  const today = todayISO(), items = [];
  live().forEach(c => {
    if (isDead(c)) return;
    // Wan 28 Dis: peringatan Follow Up pada tarikh follow up (customer aktif sahaja; yang sudah lepas tarikh dipapar dalam tab Follow Up).
    if (isActive(c) && c.followUp && c.followUp >= today) items.push({ key: `f:${c.id}:${c.followUp}`, notifyOn: c.followUp, url: "./#followup", title: "📞 " + t("nFollowT"), body: t("nFollowB", { name: c.name, car: carTxt(c) || "", status: L(stat(c.status)) }).replace(" ·  · ", " · ") });
    const cyc = nextRenew(c, today);
    if (cyc && c.renewDone !== cyc) [30, 7, 0].forEach(lead => {
      const on = addDays(cyc, -lead); if (on < today) return;
      items.push({ key: `r:${c.id}:${cyc}:${lead}`, notifyOn: on, url: "./#renewal", title: t("nRenewT"),
        body: t("nRenewB", { name: c.name, car: carTxt(c) || "", date: fmtDate(cyc), when: lead ? t("daysLeft", { n: lead }) : t("todayW") }).replace(" ·  · ", " · ") });
    });
    const bd = nextBday(c, today);
    if (bd && c.bdayWished !== bd.slice(0, 4)) items.push({ key: `b:${c.id}:${bd}`, notifyOn: bd, url: "./#birthdays", title: "🎂 " + t("nBdayT"), body: t("nBdayB", { name: c.name, n: +bd.slice(0, 4) - +c.icDob.slice(0, 4) }) });
  });
  return items.sort((a, b) => a.notifyOn.localeCompare(b.notifyOn));
}
// ---- Web Push (Wan 5 Dec 2026): pelayan Cloudflare Worker hantar peringatan walaupun app ditutup (termasuk iPhone) ----
const PUSH = () => (window.FUC_CONFIG && window.FUC_CONFIG.pushServer) || "";
const pushSupported = () => !!PUSH() && "serviceWorker" in navigator && "PushManager" in window;
const u8FromB64u = s => { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; const b = atob(s); return Uint8Array.from(b, c => c.charCodeAt(0)); };
const pushPost = (path, body) => fetch(PUSH() + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
async function pushSub(create) {
  const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (!reg) return null;
  let s = await reg.pushManager.getSubscription();
  if (s || !create) return s;
  const key = u8FromB64u((await (await fetch(PUSH() + "/vapid")).json()).publicKey);
  try { return await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }); }
  catch (e) { const old = await reg.pushManager.getSubscription(); if (old) await old.unsubscribe(); return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }); }
}
// Hantar senarai peringatan ke pelayan (hanya bila berubah, supaya tidak membazir tulis KV).
async function pushSync(payload, force) {
  if (!pushSupported() || !payload.on) return;
  const s = await pushSub(true); if (!s) return;
  const body = { subscription: s.toJSON(), min: payload.min, tz: -new Date().getTimezoneOffset(), items: payload.items };
  const sig = JSON.stringify([body.subscription.endpoint, body.min, body.tz, body.items]);
  let h = 0; for (let i = 0; i < sig.length; i++) h = (Math.imul(h, 31) + sig.charCodeAt(i)) | 0;
  if (!force && SET.notifPush && localStorage.getItem("fuc.pushHash") === String(h)) return;
  const r = await pushPost("/sub", body); if (!r.ok) throw new Error("push_sub_" + r.status);
  localStorage.setItem("fuc.pushHash", String(h));
  if (!SET.notifPush) { SET.notifPush = true; saveSet(); render(); }
}
async function pushOff() {
  try { const s = pushSupported() && await pushSub(false); if (s) { const ep = s.endpoint; await s.unsubscribe(); await pushPost("/unsub", { endpoint: ep }).catch(() => {}); } } catch (e) {}
  SET.notifPush = false; localStorage.removeItem("fuc.pushHash");
}
let remTimer = null;
function queueReminders() { if (!SET.notifOn) return; clearTimeout(remTimer); remTimer = setTimeout(() => writeReminders(false), 1000); }
async function writeReminders(checkNow) {
  const on = SET.notifOn && notifSupported && Notification.permission === "granted";
  const payload = { on, min: SET.notifMin, items: on ? buildReminders() : [], server: on && SET.notifPush ? PUSH() : "" };
  if (on) pushSync(payload, false).catch(() => {}); // senyap: jika pelayan tidak dapat dicapai, cuba lagi pada kali seterusnya
  try { if ("caches" in window) await (await caches.open("fuc-rem")).put("__reminders.json", new Response(JSON.stringify(payload), { headers: { "Content-Type": "application/json" } })); } catch (e) {}
  if (!checkNow || !on) return;
  const ctl = navigator.serviceWorker && navigator.serviceWorker.controller;
  if (ctl) ctl.postMessage("fuc-check"); else notifyInPage(payload);
}
// Tanpa service worker (contoh: http tempatan): tunjuk notifikasi terus dari halaman.
function notifyInPage(p) {
  const today = todayISO(), d = new Date(), now = d.getHours() * 60 + d.getMinutes(); if (now < p.min) return;
  const m2 = Math.min(p.min + NOTIF_GAP, NOTIF_LAST), two = m2 > p.min && now >= m2;
  const sent = load("fuc.sent", {});
  p.items.filter(it => it.notifyOn === today).forEach(it => {
    const stage = sent[it.key] !== today ? 1 : (two && sent[it.key + "#2"] !== today ? 2 : 0); if (!stage) return;
    try { new Notification(it.title, { body: it.body, tag: stage === 2 ? it.key + ":2" : it.key, icon: "app-icon-192.png" }); if (stage === 1) sent[it.key] = today; if (stage === 2 || two) sent[it.key + "#2"] = today; } catch (e) {}
  });
  localStorage.setItem("fuc.sent", JSON.stringify(sent));
}
async function enableNotif() {
  if (!notifSupported) return toast(t("notifNoSupport"));
  const perm = await Notification.requestPermission();
  if (perm !== "granted") { toast(t("notifDenied")); return render(); }
  SET.notifOn = true; SET.notifBg = false;
  try {
    const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
    if (reg && "periodicSync" in reg) {
      const st = await navigator.permissions.query({ name: "periodic-background-sync" }).catch(() => ({ state: "denied" }));
      if (st.state === "granted") { await reg.periodicSync.register("fuc-reminders", { minInterval: 6 * 60 * 60 * 1000 }); SET.notifBg = true; }
    }
  } catch (e) {}
  saveSet(); await writeReminders(true); // writeReminders juga mendaftar push (senyap; kad status dikemas kini bila siap)
  toast(t("notifOn")); render();
}
async function testNotif() {
  if (!notifSupported || Notification.permission !== "granted") return enableNotif();
  if (SET.notifPush) {
    try { const s = await pushSub(false); if (s) { const r = await (await pushPost("/test", { endpoint: s.endpoint, title: t("nTestT"), body: t("nTestB") })).json(); if (r.ok) return toast(t("notifPushSent")); } } catch (e) {}
  }
  const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
  const opt = { body: t("nTestB"), icon: "app-icon-192.png", tag: "fuc-test" };
  if (reg) reg.showNotification(t("nTestT"), opt); else new Notification(t("nTestT"), opt);
}
function notifCard() {
  const perm = notifSupported ? Notification.permission : "unsupported", on = SET.notifOn && perm === "granted";
  const hours = [7, 8, 9, 10, 11, 12, 14, 16, 18, 20, 21];
  return `<div class="sec">${t("secNotif")}</div>
  <div class="card">
    <div class="row"><div class="lbl">🔔 ${t("secNotif")}</div><span class="pill" style="${on ? "color:var(--green)" : ""}">${on ? t("notifOn") : t("notifOff")}</span></div>
    <p class="mut" style="margin:6px 0 0">${t("notifD")}</p>
    ${isIOS && !standalone ? `<p class="mut" style="margin:6px 0 0;color:var(--amber)">${t("notifIos")}</p>` : ""}
    ${perm === "unsupported" ? `<p class="mut" style="margin:6px 0 0">${t("notifNoSupport")}</p>` : perm === "denied" ? `<p class="mut" style="margin:6px 0 0;color:var(--red)">${t("notifDenied")}</p>` : ""}
    ${on ? `<p class="mut" style="margin:6px 0 0">${SET.notifPush ? t("notifPushOn") : SET.notifBg ? t("notifBg") : pushSupported() ? t("notifPushWait") + " " + t("notifFg") : t("notifFg")}</p>
      <div class="fg" style="margin-top:10px"><label class="f sel"><span>${t("notifHour")}</span><select id="notifHour">${hours.map(h => `<option value="${h * 60 + 30}" ${h * 60 + 30 === SET.notifMin ? "selected" : ""}>${String(h).padStart(2, "0")}:30</option>`).join("")}</select></label></div>
      <div class="grid2"><button class="btn" style="margin:0" data-notiftest>${t("notifTest")}</button><button class="btn danger" style="margin:0" data-notifoff>${t("notifOffBtn")}</button></div>`
    : perm !== "unsupported" && perm !== "denied" ? `<button class="btn" data-notifon>${t("notifOnBtn")}</button>` : ""}
  </div>
  <div class="card"><button class="btn" style="margin-top:0" data-calall>📅 ${t("calAll")}</button><p class="mut" style="margin:6px 0 0">${t("calD")}</p></div>`;
}
// Fail kalendar: acara tahunan + peringatan (iPhone & kebanyakan app kalendar Android ikut VALARM).
function exportICS(list) {
  const today = todayISO(), ymd = d => d.replace(/-/g, ""), stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const tx = v => String(v || "").replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\r?\n/g, "\\n");
  const fold = line => { const out = []; let l = line; while (l.length > 73) { out.push(l.slice(0, 73)); l = " " + l.slice(73); } out.push(l); return out.join("\r\n"); };
  const alarm = (trig, desc) => ["BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:" + trig, "DESCRIPTION:" + tx(desc), "END:VALARM"];
  const ev = [];
  list.forEach(c => {
    if (isDead(c)) return;
    const bd = nextBday(c, today);
    if (bd) {
      const msg = bdayText(c);
      const sum = t("calBday", { name: c.name });
      ev.push(["BEGIN:VEVENT", `UID:fuc-b-${c.id}@follow-up-cust`, "DTSTAMP:" + stamp, "DTSTART;VALUE=DATE:" + ymd(bd), "DTEND;VALUE=DATE:" + ymd(addDays(bd, 1)), "RRULE:FREQ=YEARLY",
        "SUMMARY:" + tx(sum), "DESCRIPTION:" + tx((c.phone ? t("calWa", { link: waLink(c.phone, msg) }) + "\n\n" : "") + msg), "TRANSP:TRANSPARENT", ...alarm("PT" + SET.notifMin + "M", sum), "END:VEVENT"]);
    }
    const cyc = nextRenew(c, today);
    if (cyc) {
      const msg = renewText(c, cyc);
      const sum = t("calRenew", { name: c.name }) + (carTxt(c) ? " (" + carTxt(c) + ")" : "");
      const m = SET.notifMin;
      ev.push(["BEGIN:VEVENT", `UID:fuc-r-${c.id}@follow-up-cust`, "DTSTAMP:" + stamp, "DTSTART;VALUE=DATE:" + ymd(cyc), "DTEND;VALUE=DATE:" + ymd(addDays(cyc, 1)), "RRULE:FREQ=YEARLY",
        "SUMMARY:" + tx(sum), "DESCRIPTION:" + tx((c.phone ? t("calWa", { link: waLink(c.phone, msg) }) + "\n\n" : "") + msg), "TRANSP:TRANSPARENT",
        ...alarm(`-PT${30 * 1440 - m}M`, sum), ...alarm(`-PT${7 * 1440 - m}M`, sum), ...alarm("PT" + m + "M", sum), "END:VEVENT"]);
    }
  });
  if (!ev.length) return toast(t("calNone"));
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Follow Up Cust//MS", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Follow Up Cust", ...ev.flat(), "END:VCALENDAR"].map(fold).join("\r\n") + "\r\n";
  download(list.length === 1 ? `Follow Up Cust ${list[0].name}.ics` : `Follow Up Cust kalendar ${todayISO()}.ics`, ics, "text/calendar");
  toast(t("calDone", { n: ev.length }));
}

/* ---------- Sheet: butiran & borang ---------- */
let SHEET = null;
function openSheet(title, body, left, right) {
  $("#sheetTitle").textContent = title;
  $("#sheetBody").innerHTML = body;
  $("#sheetL").textContent = left ? left.label : ""; $("#sheetL").onclick = left ? left.fn : null;
  $("#sheetR").textContent = right ? right.label : ""; $("#sheetR").onclick = right ? right.fn : null;
  $("#sheetWrap").hidden = false; document.body.style.overflow = "hidden";
  $("#sheetBody").scrollTop = 0;
}
function closeSheet() { $("#sheetWrap").hidden = true; document.body.style.overflow = ""; SHEET = null; render(); }

function openDetail(id) {
  const c = DB.customers.find(x => x.id === id); if (!c) return;
  SHEET = { mode: "detail", id };
  loadJsPdf().catch(() => {}); // sedia untuk butang Share PDF
  if (c.chassis) loadEhak().catch(() => {}); // sedia untuk butang Generate e-Hak
  if (c.voc) return openDetailVoc(c);
  const st = stat(c.status), d = docCount(c), docs = docList(c), fl = flowOf(c), si = fl.findIndex(x => x.k === c.status) + 1;
  const kv = (k, v) => `<div class="kv"><span>${k}</span><span>${v ? esc(v) : `<span class="mut">${t("notFilled")}</span>`}</span></div>`;
  const banks = (c.banks || []).join(", ");
  const bday = c.icDob ? `${+c.icDob.slice(8, 10)} ${MONTHS_FULL[+c.icDob.slice(5, 7) - 1]}` : "";
  const body = `
  <div class="dhead"><div class="av">${esc(initials(c.name))}</div><h3>${esc(c.name)}</h3><div class="mut">${esc(c.phone || "")}</div>${c.email ? `<div class="mut">${esc(c.email)}</div>` : ""}${c.notes && c.notes.trim() ? `<div class="dnote"><b>${t("fNotes")}</b>${esc(c.notes.trim())}</div>` : ""}
    <div class="dbtns"><button type="button" class="dbtn" data-pdf="${c.id}">${ICON.chat}${t("pdfBtn")}</button><button type="button" class="dbtn" data-vcf="${c.id}">${ICON.contact}${t("vcfBtn")}</button></div>
    <div style="margin-top:8px"><span class="pill spill" style="--c:${STATUS_COLOR[st.k]}">${L(st)}</span>${carPill(c) ? " " + carPill(c) : ""}</div></div>
  <div class="acts">
    <a class="act" ${c.phone ? `href="https://wa.me/${waNum(c.phone)}" target="_blank" rel="noopener"` : ""}>${ICON.chat}${t("whatsapp")}</a>
    <a class="act" ${c.phone ? `href="tel:+${waNum(c.phone)}"` : ""}>${ICON.phone}${t("call")}</a>
    <button class="act" data-edit="${c.id}">${ICON.pen}${t("edit")}</button></div>
  <div class="card"><div class="row"><span class="lbl">${t("status")}</span><span class="mut">${si ? t("stepOf", { a: si, n: fl.length }) + " · " : ""}${L(st)}</span></div>
    <div class="steps">${fl.map((x, i) => `<i class="${si >= i + 1 ? "on" : ""}"></i>`).join("")}</div>
    <div class="sbtns">${fl.map(x => `<button class="chip ${x.k === c.status ? "on" : ""}" data-status="${x.k}">${L(x)}</button>`).join("")}</div>
    ${carOn(c) ? `<div class="mut" style="margin:10px 0 7px">${t("carStatus")}</div>
    <div class="sbtns"><button class="chip ${c.allocating ? "on allocing" : ""}" data-alloc="allocating">${L(ALLOCING)}</button><button class="chip ${c.allocated ? "on alloc" : ""}" data-alloc="allocated">${c.allocated ? "✓ " : ""}${L(ALLOC)}</button></div>` : ""}
    <div class="mut" style="margin:10px 0 7px">${t("ifRelevant")}</div>
    <div class="sbtns">${STATUS.filter(x => x.extra).map(x => `<button class="chip ${x.k === c.status ? "on" : ""}" data-status="${x.k}">${L(x)}</button>`).join("")}</div>
    ${isClosed(c) ? `<div class="ok" style="margin-top:12px">✓ ${t("allDoneD")}</div>` : ""}</div>
  <div class="sec">${t("docs")}</div>
  <div class="card">${c.job ? `<div class="row"><span><b>${L(jobOf(c.job))}</b> · <button class="link" style="min-width:0" data-edit="${c.id}">${t("change")}</button></span>${d.done === d.total ? `<span class="pill" style="color:var(--green)">${t("docsDone")}</span>` : `<span class="mut">${d.done}/${d.total}</span>`}</div>
    <div class="steps"><i class="on" style="flex:none;width:${d.total ? d.done / d.total * 100 : 0}%;background:var(--green)"></i></div>
    ${docs.map(x => `<button class="chk ${c.docs && c.docs[x.k] ? "on" : ""}" data-doc="${x.k}"><span class="bx"></span>${esc(x.n)}</button>`).join("")}`
    : `<span class="mut">${t("chooseJob")}</span> <button class="link" data-edit="${c.id}">${t("edit")}</button>`}</div>
  <div class="sec">${t("details")}</div>
  <div class="card">${kv(t("fBrand"), c.brand || "Toyota")}${kv(t("fModel"), c.model)}${kv(t("fVariant"), c.variant).replace(/<\/span><\/div>$/, showCode(c) ? `<span class="pill code">${esc(carCodeOf(c))}</span></span></div>` : "</span></div>")}${kv(t("fYear"), c.yearMake)}${kv(t("fColour"), c.colour)}${kv(t("fLouRef"), c.louRef)}${kv(t("fLouDate"), fmtDate(c.louDate))}${kv(t("fChassis"), c.chassis)}${kv(t("fEngine"), c.engine)}${kv(t("fClaim"), c.claim)}${kv(t("fRegNo"), regOf(c))}</div>
  ${(() => { const fm = fullModelSrc(c); return fm.name ? `<p class="hint ehakname">${t("ehakName")}: <b>${esc(fm.name)}</b> <span class="${fm.src === "own" ? "warn" : ""}">(${t(fm.src === "vso" ? "ehakSrcVso" : fm.src === "pl" ? "ehakSrcPl" : "ehakSrcOwn")})</span></p>` : ""; })()}
  <button class="btn" data-ehak="${c.id}">📄 ${t("ehakBtn")}</button>
  <div class="sec">${t("secDealer")}</div>
  <div class="card">${kv(t("dCo"), c.dealerCo)}${kv(t("dAddr"), c.dealerAddr)}${kv(t("dFax"), c.dealerFax)}${kv(t("dBy"), c.dealerBy)}${kv(t("dPhone"), c.dealerPhone)}</div>
  <div class="sec">${t("sale")}</div>
  <div class="card">${kv(t("fSource"), srcName(c.source))}${kv(t("followUp"), fmtDate(c.followUp))}${kv(t("fPay"), c.payment === "cash" ? t("cash") : c.payment === "loan" ? t("loan") : "")}
    ${c.payment !== "cash" ? kv(t("fBanks"), banks) + kv(t("fApproved"), c.bankApproved) + kv(t("fBankAddr"), c.bankAddr) + kv(t("fBanker"), c.banker) + kv(t("fSubmit"), fmtDate(c.submitDate)) : ""}${kv(t("fRegister"), fmtDate(c.registerDate))}${c.renewDate ? kv(t("fRenew"), fmtDate(c.renewDate)) : ""}</div>
  <div class="sec">${t("personal")}</div>
  <div class="card">${kv(t("fEmail"), c.email)}${kv(t("fAddr"), c.address)}${kv(t("fIc"), c.ic ? maskIc(c.ic) : c.icLast4 ? "••••••-••-****" : "")}${kv(t("birthday"), bday)}${kv(t("created"), fmtDate((c.createdAt || "").slice(0, 10)))}</div>
  ${isActive(c) ? `<button class="btn" data-done="${c.id}">✓ ${t("doneFollow")}</button>` : ""}
  ${c.icDob || c.registerDate || c.renewDate ? `<button class="btn" data-calone="${c.id}">📅 ${t("calOne")}</button>` : ""}
  ${(c.logs || []).length ? `<div class="sec">${t("history")}</div><div class="card">${c.logs.slice(0, 15).map(l => `<div class="log">${fmtDate(l.t.slice(0, 10))} · ${esc(l.text)}</div>`).join("")}</div>` : ""}`;
  openSheet(t("customers").replace(/s$/, ""), body, { label: t("close"), fn: closeSheet }, { label: t("edit"), fn: () => openForm(c.id) });
}

// Customer V.O.C (insurans sahaja): hanya data dari V.O.C + tarikh follow up, tanpa status jualan, dokumen, dealer, bank atau e-Hak.
function openDetailVoc(c) {
  const st = stat(c.status), kv = (k, v) => `<div class="kv"><span>${k}</span><span>${v ? esc(v) : `<span class="mut">${t("notFilled")}</span>`}</span></div>`;
  const body = `
  <div class="dhead"><div class="av">${esc(initials(c.name))}</div><h3>${esc(c.name)}</h3><div class="mut">${esc(c.phone || "")}</div>${c.notes && c.notes.trim() ? `<div class="dnote"><b>${t("fNotes")}</b>${esc(c.notes.trim())}</div>` : ""}
    <div class="dbtns"><button type="button" class="dbtn" data-pdf="${c.id}">${ICON.chat}${t("pdfBtn")}</button><button type="button" class="dbtn" data-vcf="${c.id}">${ICON.contact}${t("vcfBtn")}</button></div>
    <div style="margin-top:8px"><span class="pill spill" style="--c:${STATUS_COLOR[st.k]}">${L(st)}</span></div></div>
  <div class="acts">
    <a class="act" ${c.phone ? `href="https://wa.me/${waNum(c.phone)}" target="_blank" rel="noopener"` : ""}>${ICON.chat}${t("whatsapp")}</a>
    <a class="act" ${c.phone ? `href="tel:+${waNum(c.phone)}"` : ""}>${ICON.phone}${t("call")}</a>
    <button class="act" data-edit="${c.id}">${ICON.pen}${t("edit")}</button></div>
  <div class="sec">${t("details")}</div>
  <div class="card">${kv(t("fBrand"), c.brand || "Toyota")}${kv(t("fModel"), vocModelText(c))}${kv(t("fChassis"), c.chassis)}${kv(t("fEngine"), c.engine)}${kv(t("fRegNo"), regOf(c))}${kv(t("fRegister"), fmtDate(c.registerDate))}${kv(t("followUp"), fmtDate(c.followUp))}</div>
  <div class="sec">${t("personal")}</div>
  <div class="card">${kv(t("fAddr"), c.address)}${kv(t("fIc"), c.ic || (c.icLast4 ? "••••••-••-****" : ""))}</div>
  ${isActive(c) ? `<button class="btn" data-done="${c.id}">✓ ${t("doneFollow")}</button>` : ""}
  ${c.registerDate ? `<button class="btn" data-calone="${c.id}">📅 ${t("calOne")}</button>` : ""}
  ${(c.logs || []).length ? `<div class="sec">${t("history")}</div><div class="card">${c.logs.slice(0, 15).map(l => `<div class="log">${fmtDate(l.t.slice(0, 10))} · ${esc(l.text)}</div>`).join("")}</div>` : ""}`;
  SHEET = { mode: "detail", id: c.id };
  openSheet(t("customers").replace(/s$/, ""), body, { label: t("close"), fn: closeSheet }, { label: t("edit"), fn: () => openForm(c.id) });
}

function carOpts(c) {
  const lc = s => String(s || "").trim().toLowerCase();
  const isT = /^toyota$/i.test((c.brand || "Toyota").trim());
  const m = isT && CARS.find(x => lc(x.name) === lc(c.model)) || null;
  const g = m && m.grades.find(x => lc(x.name) === lc(c.variant) || lc(x.name) === lc(m.name + " " + c.variant)) || null;
  return { m, g };
}
function focusReg() { setTimeout(() => { const i = document.querySelector('#sheet input[name="regNo"], input[name="regNo"]'); if (i) { i.scrollIntoView({ block: "center", behavior: "smooth" }); i.focus({ preventScroll: true }); i.classList.add("need"); i.addEventListener("input", () => i.classList.remove("need"), { once: true }); } }, 80); }
function openForm(id) {
  const ex = id ? DB.customers.find(x => x.id === id) : null;
  let c = ex ? JSON.parse(JSON.stringify(ex)) : { status: "pdoc", brand: "Toyota", payment: "loan", followUp: addDays(todayISO(), 1), banks: [], docs: {} };
  if (!ex && CARS[0]) { c.model = CARS[0].name; c.variant = CARS[0].grades[0].name; }
  dealerFill(c);
  // Wan 8 Dec 12:53: Year Make diprefill tahun semasa bila belum pernah diisi; boleh dipadam dan ditaip sendiri (dikosongkan = kekal kosong).
  if (c.yearMake === undefined) c.yearMake = String(new Date().getFullYear());
  // Wan 8 Dec: draf auto-simpan dipulihkan (kecuali rekod customer telah dikemas kini selepas draf, cth dari phone lain).
  const dr = drafts()[id || "new"], restored = !!dr && (!ex || !ex.updatedAt || dr.t >= Date.parse(ex.updatedAt));
  if (restored) c = dr.c;
  SHEET = { mode: "form", id, c, restored };
  openSheet(ex ? t("editCust") : t("newCust"), formHTML(c), { label: t("cancel"), fn: () => ex ? openDetail(ex.id) : closeSheet() }, { label: t("save"), fn: saveForm });
}
// Senarai pilihan untuk medan kereta (jenama, model, variant, warna) ikut keadaan semasa borang.
function carLists(c) {
  const { m, g } = carOpts(c);
  const isT = /^toyota$/i.test((c.brand || "Toyota").trim());
  const short = n => (m && n.startsWith(m.name + " ") ? n.slice(m.name.length + 1) : n);
  return {
    // Wan 5 Dis: senarai jenama dan model disusun A-Z dalam pemilih (CARS asal tidak disusun semula; lalai jenama kekal Toyota, model lalai Vios).
    brand: [...CAR_BRANDS].sort((x, y) => x.localeCompare(y)).map(b => [b, b]),
    model: isT ? [...CARS].sort((x, y) => x.name.localeCompare(y.name)).map(x => [x.name, x.name]) : [],
    variant: m ? m.grades.map(x => [x.name, short(x.name)]) : [],
    colour: g && g.colours.length ? g.colours.map(x => [x[0], x[0], x[1]]) : []
  };
}
// Papar senarai pilihan penuh (lembaran dari bawah). Pilihan diisi ke medan dan laluan 'change' biasa dijalankan.
function openPicker(name) {
  if (!SHEET || SHEET.mode !== "form") return;
  readForm();
  const list = carLists(SHEET.c)[name] || [];
  const input = $("#sheetBody").querySelector(`[name=${name}]`);
  if (!input || !list.length) return;
  const title = { brand: t("fBrand"), model: t("fModel"), variant: t("fVariant"), colour: t("fColour") }[name];
  const cur = input.value.trim().toLowerCase();
  closePicker();
  const ov = document.createElement("div"); ov.id = "pick"; ov.className = "pick-ov";
  ov.innerHTML = `<div class="pick-box" role="listbox"><div class="pick-h"><b>${esc(title)}</b><button type="button" class="pick-x" data-pickx aria-label="${t("cancel")}">${t("cancel")}</button></div><div class="pick-l">${name !== "brand" ? `<button type="button" class="pick-i own" data-picktype><span>✎ ${esc(t("typeOwn"))}</span></button>` : ""}${list.map(([v, l, sw]) =>
    `<button type="button" class="pick-i ${v.toLowerCase() === cur ? "on" : ""}" data-pickv="${esc(v)}">${sw ? `<span class="sw" style="background:${esc(sw)}"></span>` : ""}<span>${esc(l)}</span>${v.toLowerCase() === cur ? "<i>✓</i>" : ""}</button>`).join("")}</div></div>`;
  ov.addEventListener("click", e => {
    if (e.target === ov || e.target.closest("[data-pickx]")) return closePicker();
    if (e.target.closest("[data-picktype]")) { // kosongkan medan dan buka papan kekunci untuk taip sendiri
      closePicker(); input.value = ""; if (name === "variant") input.placeholder = t("typeOwnPh");
      input.focus(); input.scrollIntoView({ block: "center" }); scheduleDraft(); return;
    }
    const it = e.target.closest("[data-pickv]"); if (!it) return;
    input.value = it.dataset.pickv; closePicker();
    input.dispatchEvent(new Event("change", { bubbles: true }));
  });
  document.body.appendChild(ov);
  const on = ov.querySelector(".pick-i.on"); if (on) on.scrollIntoView({ block: "center" });
}
function closePicker() { const o = $("#pick"); if (o) o.remove(); }

// ---- Add Data From VSO (Wan 5 Dec 2026) ----
// App VSO Order simpan order dalam localStorage "vso.orders.v1" = [{id, updated, data:{name, ic, email, tel_mobile, model_desc, colour_desc, ...}}].
// Kedua-dua app di mohdridzuan87.github.io (asal sama), jadi browser yang sama boleh baca terus. Tiada data dihantar ke mana-mana.
const VSO_KEY = "vso.orders.v1";
function vsoOrders() {
  try {
    const a = JSON.parse(localStorage.getItem(VSO_KEY) || "[]");
    return (Array.isArray(a) ? a : []).filter(o => o && o.data && (o.data.name || o.data.ic || o.data.tel_mobile))
      .sort((x, y) => (y.updated || 0) - (x.updated || 0));
  } catch (e) { return []; }
}
// "HILUX D/CAB 2.4V AT 4X4" dan "Hilux Double Cab 2.4V AT 4WD" jadi senarai perkataan yang sama untuk dipadankan.
const vsoNorm = s => String(s || "").toUpperCase()
  .replace(/\bD\/CAB\b/g, "DOUBLE CAB").replace(/\bS\/CAB\b/g, "SINGLE CAB")
  .replace(/\bA\/T\b/g, "AT").replace(/\bM\/T\b/g, "MT").replace(/\b4X4\b/g, "4WD")
  .replace(/\bGR[- ]?S\b/g, "GR SPORT").replace(/(\d)GR\b/g, "$1 GR")
  .replace(/[^A-Z0-9.]+/g, " ").trim().split(" ").map(w => w.replace(/\.+$/, "")).filter(Boolean);
const VSO_FLAGS = new Set(["HEV", "BEV", "GR", "SPORT", "ROGUE", "SRZ", "VRZ", "EXECUTIVE", "SINGLE"]);
const VSO_UP = new Set(["AT", "MT", "HEV", "BEV", "GR", "SLWB", "SRZ", "VRZ", "SUV", "CVT", "MC", "SE", "4WD"]);
const vsoTok = w => /\d/.test(w) || VSO_UP.has(w) ? w : w.charAt(0) + w.slice(1).toLowerCase();
const vsoOverlap = (a, b) => a.filter(w => b.includes(w)).length / (new Set([...a, ...b]).size || 1);
// model_desc + colour_desc VSO -> model, variant, warna dalam senarai loan calculator (jika tiada padanan, guna teks VSO supaya tidak hilang).
function vsoCar(d) {
  const out = { model: "", variant: "", colour: "" }, dt = vsoNorm(d.model_desc);
  let m = null, mt = [], g = null;
  CARS.forEach(x => { const n = vsoNorm(x.name); if (n.length <= dt.length && n.every((w, i) => w === dt[i]) && n.length > mt.length) { m = x; mt = n; } });
  if (m) {
    const rest = dt.slice(mt.length), fl = a => a.filter(w => VSO_FLAGS.has(w)).sort().join();
    let best = 0;
    m.grades.forEach(x => { const gt = vsoNorm(x.name).slice(mt.length); if (fl(gt) !== fl(rest)) return; const sc = vsoOverlap(gt, rest); if (sc > best) { best = sc; g = x; } });
    out.model = m.name;
    out.variant = g ? g.name : (m.name + " " + rest.map(vsoTok).join(" ")).trim();
  } else if (dt.length) {
    let n = dt.findIndex(w => /\d/.test(w)); if (n < 1) n = n === 0 ? 1 : dt.length;
    out.model = dt.slice(0, n).map(vsoTok).join(" "); out.variant = (out.model + " " + dt.slice(n).map(vsoTok).join(" ")).trim();
  }
  const ct = vsoNorm(d.colour_desc);
  if (ct.length) {
    const pool = g ? g.colours : m ? m.grades.flatMap(x => x.colours) : [];
    let hit = null, hs = 0.5;
    pool.forEach(([n]) => { const sc = vsoOverlap(vsoNorm(n), ct); if (sc >= hs && (!hit || sc > hs)) { hit = n; hs = sc; } });
    out.colour = hit || String(d.colour_desc).trim().split(/([\s-]+)/).map(w => /\d/.test(w) || VSO_UP.has(w.toUpperCase()) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join("");
  }
  return out;
}
// Nombor telefon Malaysia (sama seperti VSO): 0123456789 -> 012-345 6789, 01112345678 -> 011-1234 5678, 0312345678 -> 03-1234 5678, +60 12... -> 012...
// Selain itu (sambungan, huruf, panjang pelik) kekal seperti ditaip.
function fmtTel(v) {
  const s = String(v === undefined || v === null ? "" : v).trim();
  if (!s || !/^[0-9\s\-+().]+$/.test(s)) return s;
  let d = s.replace(/\D/g, "");
  if (/^\+?\s*\(?60/.test(s) && d.indexOf("60") === 0) d = "0" + d.slice(2);
  if (d.charAt(0) !== "0") return s;
  if (/^01/.test(d)) {
    if (d.length === 10) return d.slice(0, 3) + "-" + d.slice(3, 6) + " " + d.slice(6);
    if (d.length === 11) return d.slice(0, 3) + "-" + d.slice(3, 7) + " " + d.slice(7);
    return s;
  }
  if (/^08[2-9]/.test(d) && d.length === 9) return d.slice(0, 3) + "-" + d.slice(3, 6) + " " + d.slice(6);
  if (d.length === 10) return d.slice(0, 2) + "-" + d.slice(2, 6) + " " + d.slice(6);
  if (d.length === 9) return d.slice(0, 2) + "-" + d.slice(2, 5) + " " + d.slice(5);
  return s;
}
function applyVso(o) {
  readForm();
  const d = o.data || {}, c = SHEET.c, car = vsoCar(d), s = v => String(v === undefined || v === null ? "" : v).trim();
  // Order VSO yang dipilih menggantikan nama, telefon, IC dan email (medan kosong dalam VSO dikosongkan, supaya tidak bercampur dengan customer lain).
  if (s(d.name)) c.name = properCase(d.name);
  c.phone = fmtTel(s(d.tel_mobile) || s(d.tel_home) || s(d.tel_office));
  applyIc(c, d.ic);
  c.email = s(d.email);
  // Wan 8 Dec: alamat dari VSO (address + postcode; postcode ditambah jika belum ada dalam alamat).
  const pc = s(d.postcode); let ad = s(d.address).replace(/\s*\n\s*/g, ", ");
  if (pc && !ad.includes(pc)) ad = ad ? ad.replace(/[,\s]+$/, "") + ", " + pc : pc;
  c.address = ad;
  // Wan 5 Dec: "Submitted to bank" diisi automatik dengan tarikh order VSO (jika ada).
  if (/^\d{4}-\d{2}-\d{2}$/.test(s(d.date))) c.submitDate = s(d.date);
  if (car.model) { c.brand = "Toyota"; c.model = car.model; c.variant = car.variant; }
  // Wan 8 Dec: model_desc VSO = nama rasmi (sama dengan PDF price list), dipakai terus dalam e-Hak selagi variant tidak ditukar.
  if (s(d.model_desc)) { c.vsoModel = s(d.model_desc).toUpperCase().replace(/\s+/g, " "); c.vsoFor = c.variant || ""; } else { delete c.vsoModel; delete c.vsoFor; }
  if (car.colour) c.colour = car.colour;
  // Wan 5 Dis: data dari VSO bermakna customer sudah serah dokumen: customer BAHARU terus Pending Processing (Pending Documents ditukar manual jika dokumen tak lengkap).
  if (!SHEET.id && c.status === "pdoc") c.status = "pproc";
  rerenderForm(); toast(t("vsoDone"));
}
// Salinan dari VSO: butang "Follow Up" dalam VSO salin "VSO1:" + JSON ke clipboard. Berfungsi walaupun storan dua app berasingan (cth dua app Home Screen iPhone).
function parseVso(txt) {
  const m = String(txt || "").trim().match(/^VSO1:\s*(\{[\s\S]*\})$/);
  if (!m) return null;
  try { const d = JSON.parse(m[1]); return d && typeof d === "object" && !Array.isArray(d) ? d : null; } catch (e) { return null; }
}
function openVso() {
  if (!SHEET || SHEET.mode !== "form") return;
  readForm();
  const list = vsoOrders();
  closePicker();
  const ov = document.createElement("div"); ov.id = "pick"; ov.className = "pick-ov";
  ov.innerHTML = `<div class="pick-box" role="listbox"><div class="pick-h"><b>${esc(t("vsoTitle"))}</b><button type="button" class="pick-x" data-pickx aria-label="${t("cancel")}">${t("cancel")}</button></div><div class="pick-l">
    <button type="button" class="pick-i vso-paste" data-vsopaste><span><b>📋 ${esc(t("vsoPaste"))}</b></span></button>
    <div class="vso-man" hidden><textarea rows="3" placeholder="${esc(t("vsoPasteHere"))}"></textarea></div>
    ${list.length ? "" : `<div class="vso-none mut">${esc(t("vsoNone"))}</div>`}
    ${list.map((o, i) => {
      const d = o.data, sub = [d.model_desc, d.orderno, d.date ? fmtDate(d.date) : ""].filter(Boolean).join(" · ");
      return `<button type="button" class="pick-i" data-vsoi="${i}"><span><b>${esc(properCase(d.name) || maskIc(d.ic) || d.tel_mobile)}</b>${sub ? `<br><small class="mut">${esc(sub)}</small>` : ""}</span></button>`;
    }).join("")}</div></div>`;
  const man = ov.querySelector(".vso-man"), ta = man.querySelector("textarea");
  const use = txt => { const d = parseVso(txt); if (!d) return false; closePicker(); applyVso({ data: d }); return true; };
  ta.addEventListener("input", () => { use(ta.value); });
  ov.addEventListener("click", e => {
    if (e.target === ov || e.target.closest("[data-pickx]")) return closePicker();
    if (e.target.closest("[data-vsopaste]")) {
      const manual = () => { man.hidden = false; ta.focus(); toast(t("vsoNoClip")); };
      if (!navigator.clipboard || !navigator.clipboard.readText) return manual();
      return navigator.clipboard.readText().then(txt => { if (!use(txt)) manual(); }).catch(manual);
    }
    const it = e.target.closest("[data-vsoi]"); if (!it) return;
    closePicker(); applyVso(list[+it.dataset.vsoi]);
  });
  document.body.appendChild(ov);
}
/* ---------- V.O.C (Sijil Pemilikan Kenderaan JPJ) -> isi borang (Wan 28 Dis 2026) ---------- */
// Untuk customer yang tidak beli dari Wan (cth hubungi melalui social media untuk renew insurans). Gambar/PDF V.O.C dibaca DALAM phone dengan OCR percuma (Tesseract.js + PDF.js dalam vendor/ocr); tiada gambar atau data dihantar keluar. Telefon ditaip sendiri.
const OCR_DIR = new URL("vendor/ocr/", location.href).href;
const loadScriptOnce = src => new Promise((ok, no) => {
  if (document.querySelector(`script[data-src="${src}"]`)) return ok();
  const s = document.createElement("script"); s.src = src; s.dataset.src = src; s.onload = ok; s.onerror = () => no(new Error("load " + src)); document.head.appendChild(s);
});
function vocBusy(msg) {
  let el = $("#vocBusy");
  if (!msg) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement("div"); el.id = "vocBusy"; el.className = "vocbusy"; document.body.appendChild(el); }
  el.innerHTML = `<div class="vocbox"><div class="vocspin"></div><div>${esc(msg)}</div></div>`;
}
// Halaman -> canvas lebar 1800 px (PDF dirender dengan PDF.js, gambar dilukis semula ikut orientasi EXIF).
async function vocPage(file, no) {
  const W = 1800, cv = document.createElement("canvas"), g = cv.getContext("2d", { willReadFrequently: true });
  g.fillStyle = "#fff";
  if (/pdf/i.test(file.type) || /\.pdf$/i.test(file.name)) {
    await loadScriptOnce(OCR_DIR + "pdf.min.js");
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = OCR_DIR + "pdf.worker.min.js";
    const pdf = await window.pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
    const page = await pdf.getPage(no), v1 = page.getViewport({ scale: 1 }), vp = page.getViewport({ scale: W / v1.width });
    cv.width = Math.round(vp.width); cv.height = Math.round(vp.height); g.fillRect(0, 0, cv.width, cv.height);
    await page.render({ canvasContext: g, viewport: vp }).promise;
    return { canvas: cv, pages: pdf.numPages };
  }
  let im;
  try { im = await createImageBitmap(file, { imageOrientation: "from-image" }); }
  catch (e) { im = await new Promise((ok, no2) => { const x = new Image(); x.onload = () => ok(x); x.onerror = no2; x.src = URL.createObjectURL(file); }); }
  const w = im.width || im.naturalWidth, h = im.height || im.naturalHeight;
  cv.width = W; cv.height = Math.round(h * W / w); g.fillRect(0, 0, cv.width, cv.height); g.drawImage(im, 0, 0, cv.width, cv.height);
  return { canvas: cv, pages: 1 };
}
// Kelabu + regang kontras (1%-99%) + ambang hitam putih: buang corak sekuriti JPJ di latar supaya huruf jelas. thr 0 = Otsu.
function vocBinarize(src, thr) {
  const cv = document.createElement("canvas"); cv.width = src.width; cv.height = src.height;
  const g = cv.getContext("2d", { willReadFrequently: true }); g.drawImage(src, 0, 0);
  const im = g.getImageData(0, 0, cv.width, cv.height), d = im.data, n = d.length / 4, gr = new Uint8Array(n), hist = new Uint32Array(256);
  for (let i = 0; i < n; i++) { const v = (d[i * 4] * 77 + d[i * 4 + 1] * 150 + d[i * 4 + 2] * 29) >> 8; gr[i] = v; hist[v]++; }
  let acc = 0, lo = 0, hi = 255;
  for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= n * 0.01) { lo = v; break; } }
  acc = 0; for (let v = 255; v >= 0; v--) { acc += hist[v]; if (acc >= n * 0.01) { hi = v; break; } }
  if (hi - lo < 20) { lo = 0; hi = 255; }
  const sh = new Uint32Array(256);
  for (let i = 0; i < n; i++) { const s = Math.max(0, Math.min(255, Math.round((gr[i] - lo) * 255 / (hi - lo)))); gr[i] = s; sh[s]++; }
  let T = thr;
  if (!T) { // Otsu
    let sum = 0; for (let v = 0; v < 256; v++) sum += v * sh[v];
    let wB = 0, sB = 0, best = -1; T = 128;
    for (let v = 0; v < 256; v++) { wB += sh[v]; if (!wB) continue; const wF = n - wB; if (!wF) break; sB += v * sh[v]; const mB = sB / wB, mF = (sum - sB) / wF, vr = wB * wF * (mB - mF) * (mB - mF); if (vr > best) { best = vr; T = v; } }
  }
  for (let i = 0; i < n; i++) { const v = gr[i] >= T ? 255 : 0; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0);
  return cv;
}
// Teks OCR -> medan. Label dibaca longgar kerana OCR kadang tersalah huruf (Nema, Bugtan). Hanya medan yang pasti diisi; yang lain dibiar kosong untuk Wan taip.
function parseVoc(text) {
  const lines = String(text || "").split(/\r?\n/).map(s => s.replace(/\s+/g, " ").trim()).filter(Boolean), out = {};
  const after = s => { const m = s.match(/^[^:©]*[:©]\s*(.*)$/); return m ? m[1] : null; };
  const junk = s => s.replace(/[~_|=]+.*$/, "").trim();
  // IC: 12 digit yang tarikh lahirnya sah (bulan 01-12, hari 01-31). Jika OCR tersilap bilangan digit, dibiar kosong (jangan teka).
  for (const l of lines) {
    const m = l.match(/(?<!\d)(\d{6})[- ]?(\d{2})[- ]?(\d{4})(?!\d)/);
    if (m && +m[1].slice(2, 4) >= 1 && +m[1].slice(2, 4) <= 12 && +m[1].slice(4) >= 1 && +m[1].slice(4) <= 31) { out.ic = m[1] + m[2] + m[3]; break; }
  }
  if (!out.ic) { // passport / no. syarikat: nilai selepas label "No. ID" jika ada huruf
    const l = lines.find(x => /^\W*n[o0]\.?\s*[i1l]\s*d\b/i.test(x)), v = l && after(l);
    if (v && /^[A-Z0-9-]{6,20}$/.test(v.trim().toUpperCase()) && /[A-Z]/i.test(v)) out.ic = v.trim().toUpperCase();
  }
  const iName = lines.findIndex(l => /pemu|berdaf/i.test(l));
  if (iName >= 0) {
    let v = after(lines[iName]); if (v === null) v = lines[iName].replace(/^.*berdaftar/i, "");
    // Huruf "I" huruf besar sering dibaca sebagai | ! 1 l (cth NASRI -> NASR|): betulkan sebelum "|" dibuang sebagai sampah.
    v = v.replace(/([A-Z]{2})[|!1l\]\[](?=\s|$)/g, "$1I").replace(/(?<=[A-Z])[|!](?=[A-Z])/g, "I");
    v = junk(v).replace(/\bBINT[\]\[|!1lI]/g, "BINTI").replace(/[^A-Za-z '/@.-]/g, " ").replace(/^[^A-Za-z]+/, "").replace(/\s+/g, " ").trim();
    const tk = v.split(" "), up = tk.filter(w => w !== w.toLowerCase());
    v = (up.length ? tk.filter(w => w !== w.toLowerCase() || w.length > 4) : tk).join(" ").trim();
    if (v.replace(/[^A-Za-z]/g, "").length >= 3) out.name = properCase(v);
    // Alamat: baris selepas nama sehingga baris No. Chasis / No. Enjin (maks 4 baris)
    const rows = []; let k = iName + 1;
    for (; k < lines.length && rows.length < 6; k++) { if (/chas|enjin|engin/i.test(lines[k])) break; rows.push(lines[k]); }
    const adr = rows.map((r, i) => {
      if (i === 0) { const a = after(r); if (a !== null) r = a; else r = r.replace(/^[^\s]{4,7}\s+(?=\S)/, m0 => /^a[l1i]a?[mn]\w{1,3}\s$/i.test(m0) ? "" : m0); }
      return junk(r).replace(/[^A-Za-z0-9 ,./()'-]/g, " ").replace(/^[^A-Za-z0-9]+/, "").replace(/\s+/g, " ").trim().split(" ").filter((w, j, a) => !(w === w.toLowerCase() && /^[a-z]+$/.test(w) && w.length <= 4 && (j === a.length - 1 || j === 0))).join(" ").toUpperCase();
    }).filter(r => r.length > 3);
    if (adr.length) out.address = adr.join(", ").replace(/^(HO|N0|NG)\b(?=\s*\d)/, "NO").replace(/[,\s]+$/, "");
  }
  // Buatan / Nama Model: "TOYOTA / COROLLA CROSS 1.8 HEV A/T"
  const iCar = lines.findIndex(l => /n[ae]m[ae]\s*mod/i.test(l) && !/pemu/i.test(l));
  if (iCar >= 0) {
    let v = after(lines[iCar]); if (v === null) v = lines[iCar].replace(/^.*mod\w*\W*/i, "");
    // "A|T" / "A\T" = A/T yang tersalah baca: baiki dan lindungi SEBELUM junk() (ia membuang semua selepas "|"). "/" dalam A/T bukan pemisah jenama/model.
    v = v.replace(/\b([AM])\s*[\/|\\!]\s*T\b/g, "$1\u00a6T").replace(/\bHE[\\|!]/g, "HEV"); // "HE\" / "HE|" = HEV (V dibaca simbol)
    v = junk(v).replace(/['"’`]/g, "").replace(/\bHEY\b/gi, "HEV").replace(/\s+/g, " ").trim().toUpperCase();
    const tr = v.match(/^(.*?\b(?:A\u00a6T|M\u00a6T|CVT|DCT|DSG|AT|MT))\b/); if (tr) v = tr[1];
    const sl = v.indexOf("/");
    if (sl > 0) { out.brandRaw = v.slice(0, sl).trim(); out.modelRaw = v.slice(sl + 1).trim(); }
    else if (v.includes(" ")) { out.brandRaw = v.split(" ")[0]; out.modelRaw = v.slice(v.indexOf(" ") + 1).trim(); }
    if (out.modelRaw) out.modelRaw = out.modelRaw.replace(/\u00a6/g, "/"); // teks PENUH dari sijil, cth "COROLLA CROSS 1.8 HEV A/T"
    if (!out.modelRaw) delete out.brandRaw;
  }
  // No. Pendaftaran (plat): "VNK2204". Bukan "Tarikh Pendaftaran" / "Syarat Pendaftaran". Hanya diisi jika bentuknya plat (huruf + nombor).
  const iPl = lines.findIndex(l => /n[o0]\.?\s*pendaftaran/i.test(l) && !/tarikh|syarat/i.test(l));
  if (iPl >= 0) {
    const v = (after(lines[iPl]) || lines[iPl].replace(/^.*pendaftaran\W*/i, "")).toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (/^[A-Z]{1,3}\d{1,4}[A-Z]?$/.test(v)) out.reg = v;
  }
  // No. Chasis / No. Enjin: "PN1BF8CY902046762 / 2NR0R63899". Chasis = 17 aksara (VIN tiada I, O, Q: OCR sering tersalah O dengan 0). Hanya diisi jika panjang betul.
  const iCh = lines.findIndex(l => /chas/i.test(l) && /enj|engin/i.test(l));
  if (iCh >= 0) {
    // Nilai = teks selepas label "No. Enjin" yang TERAKHIR (jika OCR tersalah baca simbol depan sebagai ":" label "Chasis" tidak boleh dianggap nombor enjin)
    const v = lines[iCh].replace(/^.*enj\w*\W*/i, "");
    const tk = v.toUpperCase().split(/[\s\/|\\]+/).map(x => x.replace(/[^A-Z0-9]/g, "")).filter(x => x.length >= 5);
    const ch = tk.find(x => x.length === 17) || tk.find(x => x.length >= 15 && x.length <= 18);
    // Wan 28 Dis: OCR baca "PN1..." sebagai "PH1...". Awalan WMI Malaysia ialah PN (Toyota PN1), tiada "PH", jadi H kedua dibetulkan kepada N.
    if (ch) { const f = vinFix(ch); if (f) out.chassis = f; }
    const en = tk.filter(x => x !== ch && /\d/.test(x))[0]; // nombor enjin mesti ada digit
    if (en && en.length >= 6 && en.length <= 12) out.engine = en.replace(/O/g, "0");
  }
  // Tarikh Pendaftaran (dd/mm/yyyy) dan Tahun Dibuat
  const iDt = lines.findIndex(l => /tarikh/i.test(l) && !/syarat/i.test(l));
  if (iDt >= 0) {
    const m = lines[iDt].match(/(\d{1,2})\s*[\/.-]\s*(\d{1,2})\s*[\/.-]\s*((?:19|20)\d{2})/);
    if (m) { const dd = +m[1], mm = +m[2], yy = +m[3]; if (dd >= 1 && dd <= 31 && mm >= 1 && mm <= 12 && yy >= 1980 && yy <= new Date().getFullYear() + 1) out.date = `${yy}-${String(mm).padStart(2, "0")}-${String(dd).padStart(2, "0")}`; }
  }
  const iYr = lines.findIndex(l => /tahun|badan/i.test(l)), ym = iYr >= 0 && (after(lines[iYr]) || lines[iYr]).match(/((?:19|20)\d{2})\s*$/);
  if (ym) out.year = ym[1];
  return out;
}
/* ---- Zum (Wan 28 Dis): ralat OCR bukan hanya PH/PN tetapi aksara rawak. Baris kritikal (nama, IC, chasis/enjin, plat, tarikh) dipotong,
   dibesarkan dan dibaca semula banyak kali dengan senarai aksara terhad, kemudian diundi aksara demi aksara. Fungsi di bawah tulen (diuji dalam scripts/test-voc-parse.mjs). ---- */
const vinFix = ch => { const f = String(ch || "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/[OQ]/g, "0").replace(/I/g, "1").replace(/^PH(?=\d)/, "PN"); return f.length === 17 ? f : ""; }; // VIN tiada I/O/Q; WMI Malaysia PN (bukan PH)
const engFix = e => { e = String(e || "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/O/g, "0"); return e.length >= 6 && e.length <= 12 && /\d/.test(e) ? e : ""; };
// Plat Malaysia: huruf (1-3) + nombor (1-4) + huruf pilihan. Huruf "O" tidak digunakan pada plat (disalah baca daripada Q): O -> Q; dalam bahagian nombor O -> 0, I/L -> 1.
const plateFix = s => { const m = String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "").match(/^([A-Z]{1,3})([0-9OIL]{1,4})([A-Z]?)$/); return m ? m[1].replace(/O/g, "Q") + m[2].replace(/O/g, "0").replace(/[IL]/g, "1") + m[3] : ""; };
const icFix = s => { const d = String(s || "").replace(/\D/g, ""); return d.length === 12 && +d.slice(2, 4) >= 1 && +d.slice(2, 4) <= 12 && +d.slice(4, 6) >= 1 && +d.slice(4, 6) <= 31 ? d : ""; };
const dateFix = s => { const m = String(s || "").match(/(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*((?:19|20)\d{2})/); if (!m) return ""; const dd = +m[1], mm = +m[2], yy = +m[3]; return dd >= 1 && dd <= 31 && mm >= 1 && mm <= 12 && yy >= 1980 && yy <= new Date().getFullYear() + 1 ? `${yy}-${String(mm).padStart(2, "0")}-${String(dd).padStart(2, "0")}` : ""; };
const nameFix = s => { const v = String(s || "").toUpperCase().replace(/[^A-Z '/@.-]/g, " ").replace(/\s+/g, " ").replace(/^[^A-Z]+|[^A-Z.]+$/g, "").trim(); return v.replace(/[^A-Z]/g, "").length >= 3 ? properCase(v) : ""; };
// Undi aksara demi aksara antara bacaan: ambil panjang paling biasa, kemudian aksara paling ramai pada setiap kedudukan.
function vocConsensus(reads, keepSpace) {
  const norm = x => { x = String(x || "").toUpperCase(); return keepSpace ? x.replace(/\s+/g, " ").trim() : x.replace(/\s+/g, ""); };
  const ns = reads.map(norm).filter(Boolean); if (!ns.length) return "";
  const cnt = {}; ns.forEach(x => { cnt[x.length] = (cnt[x.length] || 0) + 1; });
  const L = +Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a] || b - a)[0], same = ns.filter(x => x.length === L); let out = "";
  for (let i = 0; i < L; i++) { const t = {}; same.forEach(x => { t[x[i]] = (t[x[i]] || 0) + 1; }); out += Object.keys(t).sort((a, b) => t[b] - t[a])[0]; }
  return out;
}
// Keputusan zum (rentetan konsensus setiap medan) -> medan sah sahaja. cur = bacaan penuh sedia ada: nama zum diterima hanya jika panjangnya hampir sama (potongan salah tidak menggantikan nama penuh).
function vocZoomMerge(z, cur) {
  const out = {}; z = z || {}; cur = cur || {};
  if (z.chassis) {
    const parts = z.chassis.split(/[\/\s]+/).filter(x => x.length >= 5), ch = parts.find(x => vinFix(x)), en = parts.find(x => x !== ch && engFix(x));
    if (ch) out.chassis = vinFix(ch); if (en) out.engine = engFix(en);
  }
  const reg = plateFix(z.reg); if (reg) out.reg = reg;
  const ic = icFix(z.ic); if (ic) out.ic = ic;
  const date = dateFix(z.date); if (date) out.date = date;
  if (z.model) { // model penuh: terima bacaan zum hanya jika ada kod transmisi (A/T, M/T, CVT...) dan bacaan sedia ada tiada
    const TR = /\b(?:A\/T|M\/T|CVT|DCT|DSG|AT|MT)\s*$/, pm = parseVoc("Buatan/Nama Model : TOYOTA / " + z.model);
    if (pm.modelRaw && TR.test(pm.modelRaw) && !TR.test(cur.modelRaw || "")) { out.modelRaw = pm.modelRaw; if (pm.brandRaw) out.brandRaw = pm.brandRaw; }
  }
  const nm = nameFix(z.name);
  if (nm && (!cur.name || Math.abs(nm.length - cur.name.length) <= Math.max(3, cur.name.length * 0.25))) out.name = nm;
  return out;
}
const vocFull = o => !!(o.name && o.ic && o.modelRaw && o.date && o.chassis);
// Kata kunci label V.O.C dalam teks OCR: bilangan padanan menunjukkan sama ada arah gambar betul.
const vocHits = txt => (String(txt).match(/pendaftaran|pemunya|berdaftar|alamat|chasis|enjin|kenderaan|jabatan|pengangkutan/gi) || []).length;
// Putar canvas ikut darjah (0/90/180/270, ikut jam) dan skala semula ke lebar 1800 px.
function vocRotate(cv, deg, W) {
  W = W || 1800;
  if (!deg && cv.width === W) return cv;
  const swap = deg === 90 || deg === 270, rw = swap ? cv.height : cv.width, rh = swap ? cv.width : cv.height, k = W / rw;
  const o = document.createElement("canvas"); o.width = W; o.height = Math.round(rh * k);
  const g = o.getContext("2d", { willReadFrequently: true });
  g.translate(o.width / 2, o.height / 2); g.rotate(deg * Math.PI / 180); g.scale(k, k); g.drawImage(cv, -cv.width / 2, -cv.height / 2);
  return o;
}
// Beberapa bacaan (ambang berbeza) -> undi setiap medan pendek (nama, IC, model, tarikh, tahun); alamat dari bacaan yang paling lengkap (OCR kadang tersalah satu dua huruf, undian membetulkannya).
function voteVoc(list) {
  const out = {}, norm = v => String(v).toUpperCase().replace(/\s+/g, " ");
  ["name", "ic", "brandRaw", "modelRaw", "date", "year", "chassis", "engine", "reg"].forEach(k => {
    const tally = {}; list.forEach((o, i) => { if (o[k]) { const n = norm(o[k]); (tally[n] = tally[n] || { v: o[k], n: 0, i }).n++; } });
    // Chasis: aksara ke-9 ialah digit semak, mesti angka atau X; bacaan dengan huruf di situ (cth "GE" ganti "G6") kalah walaupun sama banyak undi.
    const okVin = o => /^[0-9X]$/.test(String(o.v).charAt(8)) ? 1 : 0;
    const best = Object.values(tally).sort((x, y) => (k === "chassis" ? okVin(y) - okVin(x) : 0) || y.n - x.n || (k === "name" ? String(y.v).length - String(x.v).length : 0) || x.i - y.i)[0]; if (best) out[k] = best.v;
  });
  const sc = o => ["name", "ic", "modelRaw", "date", "address"].filter(k => o[k]).length;
  const bestAdr = list.filter(o => o.address).sort((x, y) => sc(y) - sc(x))[0]; if (bestAdr) out.address = bestAdr.address;
  return out;
}
// Model dari V.O.C -> jenama, model, variant. Toyota: padan senarai loan calculator (sama seperti VSO). Jenama lain: model = perkataan sebelum nombor enjin pertama.
function vocCar(o) {
  const bn = String(o.brandRaw || "").replace(/[^A-Z]/g, ""), hit = CAR_BRANDS.find(b => b.toUpperCase().replace(/[^A-Z]/g, "") === bn);
  const brand = hit || properCase(o.brandRaw || "");
  if (hit === "Toyota" || (!hit && /^toyota$/i.test(brand))) { const r = vsoCar({ model_desc: o.modelRaw }); return { brand: "Toyota", model: r.model, variant: r.variant }; }
  const dt = vsoNorm(o.modelRaw);
  let n = dt.findIndex(w => /\d/.test(w)); if (n < 1) n = n === 0 ? 1 : dt.length;
  const model = dt.slice(0, n).map(vsoTok).join(" ");
  return { brand, model, variant: (model + " " + dt.slice(n).join(" ")).trim() }; // variant JPJ kekal HURUF BESAR (AV, TGDI, X)
}
function applyVoc(o, kept) {
  readForm();
  const c = SHEET.c, missing = [];
  if (o.name) c.name = o.name; else missing.push(t("fName"));
  if (o.ic) applyIc(c, o.ic); else missing.push(t("fIc"));
  if (o.address) c.address = o.address; else missing.push(t("fAddr"));
  if (o.modelRaw) {
    const car = vocCar(o), was = c.model;
    c.brand = car.brand || "Toyota"; c.model = car.model; c.variant = String(o.modelRaw).trim().toUpperCase(); // variant = teks PENUH sijil (Wan 28 Dis)
    if (was !== c.model) c.colour = "";
    delete c.vsoModel; delete c.vsoFor;
  } else missing.push(t("fModel"));
  if (o.reg) { c.regNo = o.reg; delete c.plate; } else missing.push(t("fRegNo"));
  if (!SHEET.id || c.voc) { // customer baharu dari V.O.C = beli insurans sahaja, bukan kereta: borang ringkas, status Insurance Only, catatan automatik
    c.voc = true; c.status = "ins";
    if (!/toyota insurance package/i.test(c.notes || "")) c.notes = ((c.notes || "").trim() ? c.notes.trim() + "\n" : "") + "Toyota Insurance Package";
  }
  if (o.chassis) c.chassis = o.chassis; else missing.push(t("fChassis"));
  if (o.engine) c.engine = o.engine; else missing.push(t("fEngine"));
  c.yearMake = o.year || ""; // tahun dibuat hanya jika dibaca dari sijil (jangan guna tahun semasa lalai)
  if (o.date) {
    c.registerDate = o.date; c.regAuto = "";
    // Wan 28 Dis: Next Follow Up diisi automatik = 30 hari sebelum ulang tahun register seterusnya (roadtax & insurans renew tahunan, sama jendela dengan peringatan renewal). Jika renewal kurang 30 hari lagi, kekalkan tarikh follow up sedia ada.
    const today = todayISO(), md = o.date.slice(5, 10); let nx = "";
    for (let y = +today.slice(0, 4); y <= +today.slice(0, 4) + 2 && !nx; y++) { const d = isoOf(y, md); if (d > today) nx = d; }
    const fu = nx && addDays(nx, -30); if (fu && fu > today) c.followUp = fu;
  } else missing.push(t("fRegister"));
  if (kept && kept.fields) Object.assign(c, kept.fields);
  rerenderForm();
  toast((missing.length ? t("vocMiss") + missing.join(", ") : t("vocDone")) + (kept && kept.note ? " " + kept.note : ""));
  clearTimeout(toast.t); toast.t = setTimeout(() => { const el = $("#toast"); if (el) el.hidden = true; }, 7000);
}
function openVoc() {
  if (!SHEET || SHEET.mode !== "form") return;
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = "application/pdf,image/*";
  inp.addEventListener("change", () => { const f = inp.files && inp.files[0]; if (f) runVoc(f); });
  inp.click();
}
// Potong baris (kotak dari bacaan penuh) dan besarkan ke tinggi H px dengan jidar putih.
function vocCropZoom(src, box, H) {
  const k = H / box.h, c = document.createElement("canvas"); c.width = Math.round(box.w * k) + 60; c.height = H + 40;
  const g = c.getContext("2d", { willReadFrequently: true }); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(src, box.x, box.y, box.w, box.h, 30, 20, Math.round(box.w * k), H);
  return c;
}
const VOC_WL = { name: "ABCDEFGHIJKLMNOPQRSTUVWXYZ '/.-@", chassis: "ABCDEFGHJKLMNPRSTUVWXYZ0123456789/ ", reg: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", model: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789./ -", ic: "0123456789-", date: "0123456789/" };
// Bacaan zum untuk nama, IC, chasis/enjin, plat, tarikh. lines = baris + kotak dari bacaan penuh pada canvas yang sama (cv).
async function vocZoom(worker, cv, lines, cur) {
  const find = (re, not) => lines.find(l => re.test(l.text) && !(not && not.test(l.text)));
  const specs = [["chassis", find(/chas/i), /enj/i], ["reg", find(/pendaftaran/i, /tarikh|syarat/i), /pendaftaran/i], ["ic", find(/\bi.?d\b/i, /pendaftaran|pemu/i), /^\W*i.?d\W*$/i],
    ["date", find(/tarikh/i, /syarat/i), /pendaftaran/i], ["name", find(/pemu|berdaftar/i), /berdaftar/i], ["model", find(/n[ae]m[ae]\s*mod/i), /mod\w*$/i]], P = window.Tesseract.PSM, z = {};
  for (const [key, ln, lab] of specs) {
    if (!ln || !ln.words || !ln.words.length) continue;
    let idx = -1; ln.words.forEach((x, i) => { if (lab.test(x.text)) idx = i; });
    const bb = ln.bbox, vx = Math.max(0, (ln.words[idx + 1] ? ln.words[idx + 1].bbox.x0 : bb.x0 + (bb.x1 - bb.x0) * 0.5) - 14), vy = Math.max(0, bb.y0 - 10);
    const box = { x: vx, y: vy, w: Math.min(cv.width - vx, bb.x1 + 14 - vx), h: Math.min(cv.height - vy, bb.y1 - bb.y0 + 20) };
    if (box.w < 40 || box.h < 10) continue;
    await worker.setParameters({ tessedit_pageseg_mode: P.SINGLE_LINE, tessedit_char_whitelist: VOC_WL[key] });
    const reads = [];
    for (const H of [110, 150]) { const zc = vocCropZoom(cv, box, H); for (const thr of [-1, 0, 110, 130, 150]) reads.push((await worker.recognize(thr < 0 ? zc : vocBinarize(zc, thr))).data.text); }
    z[key] = vocConsensus(reads, key === "name");
  }
  await worker.setParameters({ tessedit_pageseg_mode: P.AUTO, tessedit_char_whitelist: "" });
  return vocZoomMerge(z, cur);
}
/* ---- Salinan V.O.C (Wan 28 Dis): gambar tegak disimpan dalam phone (IndexedDB) untuk lampiran PDF, fail asal dimuat naik ke
   Google Drive (folder "Follow Up Customer App", dicipta app jika belum ada). Jika Drive belum bersambung, fail asal menunggu
   dalam phone (vocPend) dan dimuat naik kemudian. Phone lain boleh ambil semula dari Drive guna vocFileId + putaran vocRot. ---- */
const IDBN = "fuc-files";
function idbOpen() { return new Promise((ok, no) => { const r = indexedDB.open(IDBN, 1); r.onupgradeneeded = () => r.result.createObjectStore("f"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); }
async function idbPut(k, v) { const d = await idbOpen(); return new Promise((ok, no) => { const tx = d.transaction("f", "readwrite"); tx.objectStore("f").put(v, k); tx.oncomplete = ok; tx.onerror = () => no(tx.error); }); }
async function idbGet(k) { const d = await idbOpen(); return new Promise((ok, no) => { const q = d.transaction("f").objectStore("f").get(k); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); }
async function idbDel(k) { try { const d = await idbOpen(); d.transaction("f", "readwrite").objectStore("f").delete(k); } catch (e) {} }
const cvBlob = cv => new Promise(ok => cv.toBlob(ok, "image/jpeg", 0.82));
const vocDriveOn = () => !!(SET.driveOn && window.Drive && Drive.connected());
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("timeout")), ms))]);
// Muat naik fail asal yang menunggu (key + ":o") ke Drive; berjaya = vocFileId diisi dan salinan menunggu dibuang.
async function vocUpload(key) {
  const o = await idbGet(key + ":o"); if (!o) return null;
  const j = await withTimeout(Drive.upload(o.name, o.blob, o.mime), 45000);
  await idbDel(key + ":o");
  return { id: j.id, name: j.name || o.name };
}
async function vocKeep(res, file, cv, rot, pg) {
  const out = { fields: {}, note: "" };
  try {
    const jpg = await cvBlob(cv), key = "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    await idbPut(key, jpg);
    const pdf = /pdf/i.test(file.type) || /\.pdf$/i.test(file.name), big = file.size > 4.5e6; // had multipart Drive ±5 MB: jika terlalu besar = muat naik gambar tegak (JPEG) sahaja
    const ext = big ? "jpg" : pdf ? "pdf" : ((file.name.match(/\.(\w{2,5})$/) || [])[1] || (file.type.split("/")[1] || "jpg")).toLowerCase();
    const name = fileSafe(["VOC", res.name || "Customer", res.reg || ""].filter(Boolean).join(" ")) + "." + ext;
    await idbPut(key + ":o", { blob: big ? jpg : file, name, mime: big ? "image/jpeg" : (file.type || (pdf ? "application/pdf" : "image/jpeg")) });
    Object.assign(out.fields, { vocImg: key, vocRot: big ? 0 : rot, vocPg: big ? 1 : pg, vocFileId: "", vocFileName: name, vocPend: true });
    if (vocDriveOn()) {
      try { const u = await vocUpload(key); if (u) { Object.assign(out.fields, { vocFileId: u.id, vocFileName: u.name, vocPend: false }); out.note = t("vocSavedDrive"); } }
      catch (e) { console.warn(e); out.note = t("vocPendNote"); }
    } else out.note = t("vocPendNote");
  } catch (e) { console.warn(e); out.fields = {}; }
  return out;
}
// Muat naik semula salinan V.O.C yang menunggu (dipanggil bila app dibuka dan Drive bersambung).
async function vocFlush() {
  if (!vocDriveOn()) return;
  let n = 0;
  for (const c of live()) {
    if (!c.vocPend || !c.vocImg) continue;
    try { const u = await vocUpload(c.vocImg); if (u) { c.vocFileId = u.id; c.vocFileName = u.name; c.vocPend = false; touch(c); n++; } } catch (e) { console.warn(e); break; }
  }
  if (n) saveDB();
}
// Gambar V.O.C tegak (JPEG) untuk PDF: dari phone ini, jika tiada ambil dari Drive (fail asal + putaran disimpan) dan simpan semula.
async function vocImageFor(c) {
  if (!c.vocImg && !c.vocFileId) return null;
  let b = c.vocImg ? await idbGet(c.vocImg).catch(() => null) : null;
  if (!b && c.vocFileId && vocDriveOn()) {
    try {
      const orig = await withTimeout(Drive.download(c.vocFileId), 45000);
      const pg = await vocPage(new File([orig], c.vocFileName || "voc", { type: orig.type }), c.vocPg || 1);
      b = await cvBlob(vocRotate(pg.canvas, c.vocRot || 0, 1800));
      if (c.vocImg) idbPut(c.vocImg, b).catch(() => {});
    } catch (e) { console.warn(e); }
  }
  if (!b) return null;
  const data = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); });
  const im = await createImageBitmap(b);
  return { data, w: im.width, h: im.height };
}
async function runVoc(file) {
  let worker = null;
  try {
    vocBusy(t("vocLoad"));
    await loadScriptOnce(OCR_DIR + "tesseract.min.js");
    let tries = 0; // nombor bacaan, dipapar supaya jelas app tidak tersangkut
    worker = await window.Tesseract.createWorker("eng", 1, { workerPath: OCR_DIR + "worker.min.js", corePath: OCR_DIR, langPath: OCR_DIR, logger: m => { if (m.status === "recognizing text") vocBusy(t("vocRead") + (tries > 1 ? " (" + tries + ")" : "") + " " + Math.round(m.progress * 100) + "%"); } });
    const read = async (cv, thr) => { tries++; return (await worker.recognize(vocBinarize(cv, thr))).data.text; };
    let res = {}, pages = 1, keep = null;
    for (let p = 1; p <= Math.min(pages, 3) && !vocFull(res); p++) {
      const pg = await vocPage(file, p); pages = pg.pages;
      // Wan 28 Dis: gambar tangkap skrin MyJPJ selalu PUTAR sisi. Cuba arah ikut bentuk gambar (landskap: 0/180, potret: 90/270); berhenti sebaik kata kunci V.O.C jumpa, jadi sijil biasa hanya satu bacaan.
      const order = pg.canvas.width >= pg.canvas.height ? [0, 180, 90, 270] : [90, 270, 0, 180];
      let best = { deg: 0, hits: -1 };
      for (const deg of order) { // probe kecil (900 px, ±1 s) untuk cari arah; bacaan penuh hanya sekali
        const hits = vocHits((await worker.recognize(vocBinarize(vocRotate(pg.canvas, deg, 900), 120))).data.text);
        if (hits > best.hits) best = { deg, hits };
        if (hits >= 3) break;
      }
      if (best.hits < 2) continue; // bukan muka depan V.O.C: cuba halaman seterusnya (PDF)
      best.cv = vocRotate(pg.canvas, best.deg, 1800);
      const list = [parseVoc(await read(best.cv, 120))];
      for (const thr of [150, 0]) { // sahkan dengan ambang lain: berhenti bila dua bacaan terakhir sama (nama/IC/chasis/enjin/plat/tarikh/model), jika tidak undi 3 bacaan
        list.push(parseVoc(await read(best.cv, thr)));
        const x = list[list.length - 2], y = list[list.length - 1];
        if (["name", "ic", "modelRaw", "date", "chassis", "engine", "reg"].every(k => x[k] === y[k])) break;
      }
      let nv = voteVoc(list);
      try { // Zum (Wan 28 Dis): baca semula baris penting dibesarkan, kemudian timpa hanya dengan nilai yang sah formatnya
        vocBusy(t("vocZoom"));
        const lines = ((await worker.recognize(vocBinarize(best.cv, 120), {}, { blocks: true })).data.blocks || []).flatMap(b => b.paragraphs.flatMap(q => q.lines));
        const zm = await vocZoom(worker, best.cv, lines, nv);
        nv = Object.assign({}, nv, zm);
      } catch (e) { console.warn("zum V.O.C", e); }
      if (Object.keys(nv).length >= Object.keys(res).length) { res = nv; keep = { cv: best.cv, rot: best.deg, pg: p }; } // halaman kemudian (cth cukai jalan) tidak menimpa halaman V.O.C
    }
    if (!res.name && !res.ic && !res.modelRaw && !res.date) { vocBusy(); toast(t("vocNone")); return; }
    let kept = null;
    if (keep) { vocBusy(t("vocSaving")); kept = await vocKeep(res, file, keep.cv, keep.rot, keep.pg); }
    vocBusy();
    applyVoc(res, kept);
  } catch (e) { console.error(e); vocBusy(); toast(t("vocFail")); }
  finally { vocBusy(); if (worker) worker.terminate().catch(() => {}); }
}
// Model dan variant digabung dalam satu medan (Wan 28 Dis): variant dari V.O.C sudah mengandungi nama model ("Vios 1.5G AT").
const vocModelText = c => { const m = (c.model || "").trim(), v = (c.variant || "").trim(); return v ? (m && !v.toUpperCase().startsWith(m.toUpperCase()) ? m + " " + v : v) : m; };
function formHTMLVoc(c) {
  const lists = carLists(c);
  const cb = (name, label, val, ph) => `<label class="f cb"><span>${label}</span><input name="${name}" value="${esc(val || "")}" placeholder="${esc(ph)}" autocomplete="off">${lists[name].length ? `<button type="button" class="cbb" data-pick="${name}" aria-label="${esc(label)}"></button>` : ""}</label>`;
  return `<div class="sec secrow"><span>${t("secCust")}</span><span class="vsobs"><button type="button" class="vsob" data-voc>${t("vocBtn")}</button></span></div>
  <div class="fg">
    <label class="f"><span>${t("fName")}</span><input name="name" placeholder="Wan Jasni" value="${esc(c.name || "")}" autocomplete="off"></label>
    <div class="f2"><label class="f"><span>${t("fPhone")}</span><input name="phone" type="tel" inputmode="tel" placeholder="012-345 6789" value="${esc(c.phone || "")}"></label>
      <label class="f"><span>${t("fIc")}</span><input name="ic" autocapitalize="characters" autocomplete="off" placeholder="${c.icLast4 && !c.ic ? "••••••-••-****" : t("ic12")}" value="${esc(c.ic || "")}" maxlength="30"></label></div>
    <label class="f"><span>${t("fAddr")}</span><textarea name="address" rows="3" placeholder="${t("optional")}">${esc(c.address || "")}</textarea></label>
  </div>
  <div class="sec">${t("secCar")}</div>
  <div class="fg">
    ${cb("brand", t("fBrand"), c.brand, "Toyota")}
    ${cb("variant", t("fModel"), vocModelText(c), t("typeOrPick"))}
    <div class="f2"><label class="f"><span>${t("fChassis")}</span><input name="chassis" placeholder="PM7LRNC1WSCP05102" value="${esc(c.chassis || "")}" autocapitalize="characters" autocomplete="off"></label>
      <label class="f"><span>${t("fEngine")}</span><input name="engine" placeholder="4A91KCR9902" value="${esc(c.engine || "")}" autocapitalize="characters" autocomplete="off"></label></div>
    <label class="f"><span>${t("fRegNo")}</span><input name="regNo" placeholder="${t("optional")}" value="${esc(regOf(c))}" autocapitalize="characters" autocomplete="off"></label>
    <label class="f"><span>${t("fRegister")}</span><input name="registerDate" type="date" value="${esc(c.registerDate || "")}"></label>
  </div>
  <div class="sec">${t("followUp")}</div>
  <div class="fg">
    <label class="f"><span>${t("fNext")}</span><input name="followUp" type="date" value="${esc(c.followUp || "")}"></label>
    <label class="f"><span>${t("fNotes")}</span><textarea name="notes" placeholder="${t("notesPh")}">${esc(c.notes || "")}</textarea></label>
  </div>
  <button class="btn" data-saveform>${t("save")}</button>
  <button type="button" class="link" style="display:block;margin:14px auto" data-vocoff>${t("vocFullBtn")}</button>
  ${SHEET.id ? `<button class="btn danger" data-delete="${SHEET.id}">${t("del")}</button>` : ""}`;
}
function formHTML(c) {
  if (c.voc) return formHTMLVoc(c);
  const draftBar = SHEET.restored ? `<div class="draftbar"><span>↺ ${t("draftOn")}</span><button type="button" class="link" data-discard>${t("draftDiscard")}</button></div>` : "";
  // Wan 4 Dec: jenama, model, variant, warna boleh ditaip sendiri; senarai loan calculator jadi cadangan sahaja.
  const { m, g } = carOpts(c);
  const opt = (v, l, cur) => `<option value="${esc(v)}" ${v === cur ? "selected" : ""}>${esc(l)}</option>`;
  // Wan 4 Dec: menu pilihan (anak panah) dipulihkan; senarai penuh sentiasa keluar, dan taip sendiri masih boleh.
  const lists = carLists(c);
  const cb = (name, label, val, ph) => `<label class="f cb"><span>${label}</span><input name="${name}" value="${esc(val || "")}" placeholder="${esc(ph)}" autocomplete="off">${lists[name].length ? `<button type="button" class="cbb" data-pick="${name}" aria-label="${esc(label)}"></button>` : ""}</label>`;
  const isT = /^toyota$/i.test((c.brand || "Toyota").trim());
  const short = n => (m && n.startsWith(m.name + " ") ? n.slice(m.name.length + 1) : n);
  const colours = g && g.colours.length ? g.colours : [];
  const typeHint = t("typeOrPick");
  return `${draftBar}
  <div class="sec secrow"><span>${t("secCust")}</span><span class="vsobs"><button type="button" class="vsob" data-voc>${t("vocBtn")}</button><button type="button" class="vsob" data-vso>${t("vsoBtn")}</button></span></div>
  <div class="fg">
    <label class="f"><span>${t("fName")}</span><input name="name" placeholder="Wan Jasni" value="${esc(c.name || "")}" autocomplete="off"></label>
    <div class="f2"><label class="f"><span>${t("fPhone")}</span><input name="phone" type="tel" inputmode="tel" placeholder="012-345 6789" value="${esc(c.phone || "")}"></label>
      <label class="f"><span>${t("fIc")}</span><input name="ic" autocapitalize="characters" autocomplete="off" placeholder="${c.icLast4 && !c.ic ? "••••••-••-****" : t("ic12")}" value="${esc(c.ic ? maskIc(c.ic) : "")}" data-full="${esc(c.ic || "")}" maxlength="30"></label></div>
    <label class="f"><span>${t("fEmail")}</span><input name="email" type="email" inputmode="email" autocapitalize="none" autocomplete="off" placeholder="nama@email.com" value="${esc(c.email || "")}"></label>
    <label class="f"><span>${t("fAddr")}</span><textarea name="address" rows="3" placeholder="${t("optional")}">${esc(c.address || "")}</textarea></label>
    <label class="f sel"><span>${t("fJob")}</span><select name="job">${opt("", t("notChosen"), c.job || "")}${JOBS.map(j => opt(j.k, L(j), c.job)).join("")}</select></label>
  </div><p class="note">${t("icNote")}</p>
  <div class="sec">${t("secCar")}</div>
  <div class="fg">
    <div class="f2">${cb("brand", t("fBrand"), c.brand, "Toyota")}${cb("model", t("fModel"), c.model, typeHint)}</div>
    ${cb("variant", t("fVariant"), c.variant, typeHint)}
    <label class="f"><span>${t("fYear")}</span><input name="yearMake" inputmode="numeric" maxlength="4" placeholder="${t("fYearPh")}" value="${esc(c.yearMake || "")}" autocomplete="off"></label>
    ${cb("colour", t("fColour"), c.colour, typeHint)}
    ${colours.length ? `<div class="cchips">${colours.map(x => `<button type="button" class="cchip ${x[0] === c.colour ? "on" : ""}" data-colour="${esc(x[0])}"><span class="sw" style="background:${esc(x[1])}"></span>${esc(x[0])}</button>`).join("")}</div>` : ""}
    <label class="f"><span>${t("fLouRef")}</span><input name="louRef" placeholder="BRM/72(137137)/V106/NW/25/2914080" value="${esc(c.louRef || "")}" autocapitalize="characters" autocomplete="off"></label>
    <label class="f"><span>${t("fLouDate")}</span><input name="louDate" type="date" value="${esc(c.louDate || "")}"></label>
    <div class="f2"><label class="f"><span>${t("fChassis")}</span><input name="chassis" placeholder="PM7LRNC1WSCP05102" value="${esc(c.chassis || "")}" autocapitalize="characters" autocomplete="off"></label>
      <label class="f"><span>${t("fEngine")}</span><input name="engine" placeholder="4A91KCR9902" value="${esc(c.engine || "")}" autocapitalize="characters" autocomplete="off"></label></div>
    <label class="f"><span>${t("fClaim")}</span><input name="claim" placeholder="${t("fClaimPh")}" value="${esc(c.claim || "")}" autocapitalize="characters" autocomplete="off"></label>
    <label class="f"><span>${t("fRegNo")}</span><input name="regNo" placeholder="${t("optional")}" value="${esc(regOf(c))}" autocapitalize="characters" autocomplete="off"></label>
  </div>
  <div class="sec">${t("secDealer")}</div>
  <div class="fg">
    <label class="f"><span>${t("dCo")}</span><input name="dealerCo" value="${esc(c.dealerCo || "")}" autocapitalize="characters"></label>
    <label class="f"><span>${t("dAddr")}</span><textarea name="dealerAddr" rows="4">${esc(c.dealerAddr || "")}</textarea></label>
    <div class="f2"><label class="f"><span>${t("dFax")}</span><input name="dealerFax" type="tel" value="${esc(c.dealerFax || "")}"></label>
      <label class="f"><span>${t("dPhone")}</span><input name="dealerPhone" type="tel" value="${esc(c.dealerPhone || "")}"></label></div>
    <label class="f"><span>${t("dBy")}</span><input name="dealerBy" value="${esc(c.dealerBy || "")}" autocapitalize="words"></label>
  </div>
  <div class="sec">${t("secSale")}</div>
  <div class="fg">
    ${carOn(c) ? `<div class="f2">` : ""}<label class="f sel"><span>${t("fStatus")}</span><select name="status">${STATUS.filter(s => condOk(c, s)).map(s => opt(s.k, L(s), c.status)).join("")}</select></label>
      ${carOn(c) ? `<label class="f sel"><span>${t("carStatus")}</span><select name="carstat">${(cs => opt("", "–", cs) + opt("allocating", L(ALLOCING), cs) + opt("allocated", L(ALLOC), cs))(c.allocated ? "allocated" : c.allocating ? "allocating" : "")}</select></label>` : ""}${carOn(c) ? "</div>" : ""}
    <label class="f sel"><span>${t("fSource")}</span><select name="source">${opt("", t("choose"), c.source || "")}${SOURCES.map(s => opt(s[0], SET.lang === "en" ? s[2] : s[1], c.source)).join("")}</select></label>
    <label class="f"><span>${t("fNext")}</span><input name="followUp" type="date" value="${esc(c.followUp || "")}"></label>
  </div>
  <div class="sec">${t("fPay")}</div>
  <div class="fg">
    <div class="cchips"><button type="button" class="cchip ${c.payment !== "cash" ? "on" : ""}" data-pay="loan">${t("loan")}</button><button type="button" class="cchip ${c.payment === "cash" ? "on" : ""}" data-pay="cash">${t("cash")}</button></div>
    ${c.payment !== "cash" ? `<label class="f cb"><span>${t("fBanks")}</span><input data-bankadd placeholder="${esc(t("typeOrPick"))}" autocomplete="off" enterkeyhint="done"><button type="button" class="cbb" data-pickbank aria-label="${esc(t("fBanks"))}"></button></label>
    ${(c.banks || []).length ? `<div class="cchips">${[...c.banks].sort(bankCmp).map(b => `<button type="button" class="cchip on" data-bank="${esc(b)}">${esc(b)} ✕</button>`).join("")}</div>` : ""}
    <div class="f2"><label class="f sel"><span>${t("fApproved")}</span><select name="bankApproved">${opt("", t("notFilled"), c.bankApproved || "")}${bankList(c).map(b => opt(b, b, c.bankApproved)).join("")}</select></label>
      ${bankerField(c)}</div>
    <label class="f"><span>${t("fBankAddr")}</span><textarea name="bankAddr" rows="4" placeholder="Level 3, Menara Contoh,&#10;Jalan Sultan Ismail,&#10;50250 Kuala Lumpur.">${esc(c.bankAddr || "")}</textarea></label>
    <label class="f"><span>${t("fSubmit")}</span><input name="submitDate" type="date" value="${esc(c.submitDate || "")}"></label>` : ""}
    <div class="f2"><label class="f"><span>${t("fRegister")}</span><input name="registerDate" type="date" value="${esc(c.registerDate || "")}"></label>
      <label class="f"><span>${t("fRenew")}</span><input name="renewDate" type="date" value="${esc(c.renewDate || "")}" title="${t("fRenewPh")}"></label></div>
    <label class="f"><span>${t("fNotes")}</span><textarea name="notes" placeholder="${t("notesPh")}">${esc(c.notes || "")}</textarea></label>
  </div>
  <button class="btn" data-saveform>${t("save")}</button>
  ${SHEET.id ? `<button class="btn danger" data-delete="${SHEET.id}">${t("del")}</button>` : ""}`;
}
// Wan 4 Dec: simpan & papar penuh; IC Malaysia (12 digit) atau passport warga asing (apa-apa format)
// Papar IC bertopeng (Wan 5 Dec 2026): 8 digit depan sahaja, 4 digit akhir ****. Passport: semua kecuali 4 aksara akhir.
function maskIc(ic) {
  const v = String(ic || "").trim(); if (!v) return "";
  const d = v.replace(/\D/g, "");
  if (/^[\d\s-]+$/.test(v) && d.length === 12) return `${d.slice(0, 6)}-${d.slice(6, 8)}-****`;
  return v.length > 4 ? v.slice(0, -4) + "****" : "****";
}
function applyIc(c, raw) {
  const v = String(raw || "").trim().toUpperCase().replace(/\s+/g, " ");
  if (!v) { if (c.ic) { c.ic = ""; c.icDob = ""; c.icLast4 = ""; } return; } // kosong: rekod lama (4 digit sahaja) tidak diusik
  const d = v.replace(/\D/g, "");
  if (/^[\d\s-]+$/.test(v) && d.length === 12) {
    const yy = +d.slice(0, 2), cy = new Date().getFullYear() % 100, y = (yy > cy ? 1900 : 2000) + yy;
    c.ic = `${d.slice(0, 6)}-${d.slice(6, 8)}-${d.slice(8)}`;
    c.icDob = `${y}-${d.slice(2, 4)}-${d.slice(4, 6)}`; c.icLast4 = d.slice(8);
  } else { c.ic = v; c.icDob = ""; c.icLast4 = ""; } // passport: tiada tarikh lahir dari nombor
}
function readForm(draft) {
  const c = SHEET.c, f = $("#sheetBody");
  f.querySelectorAll("input[name],select[name],textarea[name]").forEach(el => {
    const n = el.name;
    if (n === "brand") { const v = el.value.trim().replace(/\s+/g, " "); c.brand = !v || /^toyota$/i.test(v) ? "Toyota" : v; return; }
    if (n === "ic") { if (el.dataset.full && el.value === maskIc(el.dataset.full)) return; applyIc(c, el.value); return; } // nilai bertopeng (belum disentuh): jangan ubah IC
    if (n === "bankerId") { const b = DB.bankers.find(x => x.id === el.value); const had = c.bankerId; c.bankerId = el.value; if (b) c.banker = b.name; else if (!el.value && had) c.banker = ""; return; }
    if (n === "carstat") { c.allocated = el.value === "allocated"; c.allocating = el.value === "allocating"; return; }
    if (n === "yearMake") { c.yearMake = el.value.replace(/\D/g, "").slice(0, 4); return; }
    if (n === "chassis" || n === "engine") { c[n] = el.value.toUpperCase().replace(/[^A-Z0-9-]/g, ""); return; } // sama seperti e-Hak
    if (n === "regNo") { c.regNo = el.value.trim().toUpperCase(); delete c.plate; return; }
    if (n === "louRef" || n === "claim" || n === "dealerCo") { c[n] = el.value.trim().toUpperCase(); return; }
    c[n] = n === "name" ? properCase(el.value) : el.value.trim();
  });
  // Borang V.O.C: satu medan Model + Variant disimpan sebagai variant; model diterbitkan semula daripadanya.
  if (c.voc && c.variant && f.querySelector("[name=variant]") && !f.querySelector("[name=model]")) { const r = vocCar({ brandRaw: String(c.brand || "Toyota").toUpperCase(), modelRaw: c.variant.toUpperCase() }); if (r.model) c.model = r.model; }
  // Bank submit yang baru ditaip (belum ditekan Enter) turut dimasukkan sebelum simpan/render semula.
  const ba = f.querySelector("[data-bankadd]"); if (!draft && ba && ba.value.trim()) { addBank(c, ba.value); ba.value = ""; }
}
// Pemilih bank submit (pilih banyak, A-Z): ketik untuk tanda/buang; "Tutup" kembali ke borang.
function openBankPicker() {
  if (!SHEET || SHEET.mode !== "form") return;
  readForm();
  const c = SHEET.c, sel = () => (c.banks || []).map(x => x.toLowerCase());
  closePicker();
  const ov = document.createElement("div"); ov.id = "pick"; ov.className = "pick-ov";
  const row = b => { const on = sel().includes(b.toLowerCase()); return `<button type="button" class="pick-i ${on ? "on" : ""}" data-bkv="${esc(b)}"><span>${esc(b)}</span>${on ? "<i>✓</i>" : ""}</button>`; };
  ov.innerHTML = `<div class="pick-box" role="listbox"><div class="pick-h"><b>${esc(t("fBanks"))}</b><button type="button" class="pick-x" data-pickx>${t("close")}</button></div><div class="pick-l">${bankList(c).map(row).join("")}</div></div>`;
  const done = () => { closePicker(); rerenderForm(); };
  ov.addEventListener("click", e => {
    if (e.target === ov || e.target.closest("[data-pickx]")) return done();
    const it = e.target.closest("[data-bkv]"); if (!it) return;
    const b = c.banks = c.banks || [], v = it.dataset.bkv, i = b.findIndex(x => x.toLowerCase() === v.toLowerCase());
    i < 0 ? b.push(v) : b.splice(i, 1);
    const on = i < 0; it.classList.toggle("on", on);
    const mark = it.querySelector("i"); if (on && !mark) it.insertAdjacentHTML("beforeend", "<i>✓</i>"); else if (!on && mark) mark.remove();
  });
  document.body.appendChild(ov);
}
function rerenderForm() {
  const top = $("#sheetBody").scrollTop;
  $("#sheetBody").innerHTML = formHTML(SHEET.c);
  $("#sheetBody").scrollTop = top;
  scheduleDraft();
}
function saveForm() {
  if (!SHEET || SHEET.mode !== "form") return;
  readForm();
  const c = SHEET.c;
  if (!c.name) { toast(t("needName")); return; }
  const was = SHEET.id && DB.customers.find(x => x.id === SHEET.id);
  if (c.status === "deliver" && !regOf(c) && (!was || was.status !== "deliver")) { toast(t("needReg")); focusReg(); return; }
  if (CAR_CODE[c.variant]) c.carCode = CAR_CODE[c.variant];
  else { const o = SHEET.id && DB.customers.find(x => x.id === SHEET.id); if (!o || o.variant !== c.variant) delete c.carCode; }
  const now = new Date().toISOString();
  if (SHEET.id) {
    const i = DB.customers.findIndex(x => x.id === SHEET.id), old = DB.customers[i];
    if (old.status !== c.status) { log(c, t("logStatus", { s: L(stat(c.status)) })); markDelivered(c); }
    if (!!old.allocated !== !!c.allocated || !!old.allocating !== !!c.allocating) log(c, t("carStatus") + ": " + (c.allocated ? L(ALLOC) : c.allocating ? L(ALLOCING) : "–"));
    c.updatedAt = now; DB.customers[i] = c;
  } else {
    markDelivered(c); c.id = uid(); c.createdAt = now; c.updatedAt = now; log(c, t("logCreated")); DB.customers.push(c);
  }
  dropDraft(SHEET.id || "new"); saveDB(); syncAfterSave(); toast(t("saved")); openDetail(c.id);
}
/* ---------- Draf borang auto-simpan (Wan 8 Dec 2026) ----------
   Setiap kali menaip/memilih dalam borang customer, isian disimpan sebagai draf dalam phone (localStorage "fuc.drafts",
   satu draf bagi customer baharu dan satu bagi setiap customer yang disunting). Terkeluar tanpa sengaja / app ditutup:
   buka semula borang (+ atau Edit) dan isian kembali. Draf dibuang bila Save, Delete atau "Discard draft". Draf > 30 hari dibuang. */
function drafts() {
  const d = load(LS.drafts, {}), now = Date.now();
  Object.keys(d).forEach(k => { if (!d[k] || !d[k].c || now - d[k].t > 30 * 864e5) delete d[k]; });
  return d;
}
function dropDraft(key) { const d = drafts(); if (d[key]) { delete d[key]; localStorage.setItem(LS.drafts, JSON.stringify(d)); } }
let draftTimer = null;
function scheduleDraft() { clearTimeout(draftTimer); draftTimer = setTimeout(saveDraftNow, 400); }
function saveDraftNow() {
  clearTimeout(draftTimer);
  if (!SHEET || SHEET.mode !== "form" || !$("#sheetBody").querySelector("[name]")) return;
  const keep = SHEET.c; SHEET.c = JSON.parse(JSON.stringify(keep));
  let snap; try { readForm(true); snap = SHEET.c; } finally { SHEET.c = keep; }
  const d = drafts(); d[SHEET.id || "new"] = { t: Date.now(), c: snap };
  try { localStorage.setItem(LS.drafts, JSON.stringify(d)); } catch (e) { /* storan penuh: abaikan */ }
}
document.addEventListener("input", e => { if (SHEET && SHEET.mode === "form" && e.target.closest && e.target.closest("#sheetBody")) scheduleDraft(); });
document.addEventListener("change", e => { if (SHEET && SHEET.mode === "form" && e.target.closest && e.target.closest("#sheetBody")) scheduleDraft(); });
document.addEventListener("input", e => { const el = e.target; if (el.name === "yearMake") { const v = el.value.replace(/D/g, "").slice(0, 4); if (v !== el.value) el.value = v; } }); // Year Make: 4 digit sahaja
window.addEventListener("pagehide", () => { if (draftTimer) saveDraftNow(); });
document.addEventListener("visibilitychange", () => { if (document.hidden && draftTimer) saveDraftNow(); });

/* ---------- Sync Google Drive ---------- */
let syncTimer = null, syncing = false, syncState = "";
function scheduleSync() { if (!SET.driveOn) return; clearTimeout(syncTimer); syncTimer = setTimeout(() => syncNow(false), 2500); }
// Wan 4 Dec: sync terus selepas tekan Simpan dan selepas tukar status (tidak tunggu 2.5 s).
// Jika sync sedang berjalan, sync sekali lagi sebaik ia selesai supaya perubahan terbaru tidak tertinggal.
let syncAgain = false;
function syncAfterSave() {
  if (!SET.driveOn) return;
  clearTimeout(syncTimer);
  if (syncing) { syncAgain = true; return; }
  syncNow(false);
}
function merge(a, b) {
  const m = new Map();
  [...(a || []), ...(b || [])].forEach(c => { const o = m.get(c.id); if (!o || (c.updatedAt || "") > (o.updatedAt || "")) m.set(c.id, c); });
  return [...m.values()];
}
function updateSyncDot() {
  const d = $("#syncDot"); if (!d) return;
  d.className = "sync-dot " + (!SET.driveOn ? "" : syncState === "busy" ? "busy" : syncState === "err" ? "err" : Drive.connected() ? "on" : "");
  d.title = !SET.driveOn ? t("driveOff") : syncState === "err" ? t("syncErr") : t("driveOn");
}
async function syncNow(interactive, quiet) {
  if (syncing) return; syncing = true; syncState = "busy"; updateSyncDot();
  try {
    // Kunci kekal (Wan 4 Dec): token akses baru diminta senyap melalui Worker, tanpa tetingkap Google.
    if (!Drive.hasToken()) {
      if (!interactive && !Drive.canRefresh()) throw new Error("NEED_SIGNIN");
      await Drive.getToken(interactive && !SET.driveEmail, SET.driveEmail, interactive);
    }
    // Wan 4 Dec: phone baru TIDAK boleh tulis ganti data dalam Drive. Data digabung (bukan diganti),
    // fail yang tak boleh dibaca tidak ditulis, dan sambungan pertama buat salinan sandaran dahulu.
    let fileId = SET.driveFileId, remote = null, firstLink = false;
    const valid = d => d && Array.isArray(d.customers);
    // Fail dipadam (404) atau dalam Trash: cari fail lain, jika tiada cipta fail baru dari data dalam phone (Wan 4 Dec).
    if (fileId) { try { const m = await Drive.meta(fileId); if (m.trashed) fileId = ""; else remote = await Drive.read(fileId); } catch (e) { if (/404/.test(e.message)) fileId = ""; else throw e; } }
    if (!fileId) {
      firstLink = true;
      const files = await Drive.findFiles(); let best = null, bestN = -1;
      remote = { customers: [], bankers: [] };
      for (const f of files) {
        const d = await Drive.read(f.id);
        if (!valid(d)) throw new Error("REMOTE_UNREADABLE");
        remote.customers = merge(remote.customers, d.customers); remote.bankers = merge(remote.bankers, d.bankers || []);
        if (d.customers.length > bestN) { best = f; bestN = d.customers.length; }
      }
      if (best) fileId = best.id; else remote = null;
    }
    if (fileId && !valid(remote)) throw new Error("REMOTE_UNREADABLE");
    if (remote) {
      DB.customers = fixStatus(merge(DB.customers, remote.customers)); DB.bankers = merge(DB.bankers, remote.bankers || []);
      const have = new Set(DB.customers.map(c => c.id));
      if (remote.customers.some(c => !have.has(c.id))) throw new Error("MERGE_GUARD"); // tidak sepatutnya berlaku; jangan tulis
      // Wan 9 Dec 2026: satu fail data sahaja, tiada lagi salinan "(backup tarikh)" bila phone link kali pertama.
    }
    const payload = { app: "Follow Up Cust", version: 2, updatedAt: new Date().toISOString(), customers: DB.customers, bankers: DB.bankers };
    if (fileId) await Drive.update(fileId, payload); else fileId = (await Drive.create(payload)).id;
    // Wan 5 Dec: fail data dan salinan sandaran disimpan dalam folder "App Follow Up Customer - Wan Jasni" (fail lama dipindah sekali).
    if (SET.driveFolderFor !== fileId) { try { await Drive.toFolder(fileId); SET.driveFolderFor = fileId; } catch (e) { if (e.message === "AUTH_EXPIRED") throw e; } }
    SET.driveFileId = fileId; SET.lastSync = new Date().toISOString();
    if (!SET.driveEmail) SET.driveEmail = await Drive.email();
    saveSet(); saveDB(false); syncState = "";
    if (interactive && !quiet) toast(t("syncOk"));
  } catch (e) {
    syncState = e.message === "NEED_SIGNIN" ? "" : "err";
    if (interactive) toast(e.message === "NO_CLIENT_ID" ? t("noClientId") : /REMOTE_UNREADABLE|MERGE_GUARD/.test(e.message) ? t("syncSafe") : t("syncErr") + e.message);
  } finally { syncing = false; if (!SHEET) render(); else updateSyncDot(); if (syncAgain) { syncAgain = false; setTimeout(() => syncNow(false), 200); } }
}
async function signIn() {
  SET.driveOn = true; saveSet();
  await syncNow(true);
  if (!Drive.connected()) { SET.driveOn = false; saveSet(); render(); }
  else { SET.driveEmail = await Drive.email(); saveSet(); render(); }
}

/* ---------- Eksport / import ---------- */
function download(name, text, type) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function exportCSV(rows) {
  const cols = [["name", t("fName")], ["phone", t("fPhone")], ["ic", t("fIc")], ["email", t("fEmail")], ["address", t("fAddr")], ["status", t("fStatus")], ["carstat", t("carStatus")], ["brand", t("fBrand")], ["model", t("fModel")], ["variant", t("fVariant")], ["yearMake", t("fYear")], ["colour", t("fColour")], ["louRef", t("fLouRef")], ["louDate", t("fLouDate")], ["chassis", t("fChassis")], ["engine", t("fEngine")], ["claim", t("fClaim")], ["regNo", t("fRegNo")], ["source", t("fSource")], ["followUp", t("fNext")], ["payment", t("fPay")], ["banks", t("fBanks")], ["bankApproved", t("fApproved")], ["bankAddr", t("fBankAddr")], ["banker", t("fBanker")], ["submitDate", t("fSubmit")], ["registerDate", t("fRegister")], ["renewDate", t("fRenew")], ["job", t("fJob")], ["docs", t("docs")], ["notes", t("fNotes")], ["createdAt", t("created")]];
  const val = (c, k) => k === "status" ? L(stat(c.status)) : k === "carstat" ? (c.allocated ? L(ALLOC) : c.allocating ? L(ALLOCING) : "") : k === "source" ? srcName(c.source) : k === "job" ? L(jobOf(c.job)) : k === "banks" ? (c.banks || []).join(" / ") : k === "payment" ? (c.payment === "cash" ? t("cash") : t("loan")) : k === "docs" ? (c.job ? docCount(c).done + "/" + docCount(c).total : "") : k === "createdAt" ? (c.createdAt || "").slice(0, 10) : k === "brand" ? (c.brand || "Toyota") : (c[k] || "");
  const q = s => `"${String(s).replace(/"/g, '""')}"`;
  const csv = "﻿" + [cols.map(c => q(c[1])).join(","), ...(rows || live()).map(c => cols.map(([k]) => q(val(c, k))).join(","))].join("\r\n");
  download(`${rows ? "Laporan" : "Data"} Follow Up Customer ${todayISO()}.csv`, csv, "text/csv");
}
/* ---------- PDF customer + Google Contacts (Wan 8 Dec 2026) ---------- */
// jsPDF (vendor, sama seperti VSO) dimuat bila butiran customer dibuka, supaya butang Share PDF terus buka
// lembaran kongsi (iPhone perlukan sentuhan pengguna yang masih "segar"; muat skrip dahulu akan menghilangkannya).
let jsPdfP = null;
function loadJsPdf() {
  if (window.jspdf) return Promise.resolve(window.jspdf);
  const js = src => new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = () => rej(new Error(src)); document.head.appendChild(s); });
  // Wan 8 Dec: font Inter (paling hampir SF Pro apple.com, lesen OFL) Regular + SemiBold, subset Latin.
  return jsPdfP = jsPdfP || Promise.all([js("jspdf.umd.min.js?v=83"), window.INTER_SB ? 0 : js("inter-pdf.js?v=83")]).then(() => window.jspdf).catch(e => { jsPdfP = null; throw e; });
}
const fileSafe = s => String(s || "Customer").replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim();
const dobOf = c => c.icDob ? `${+c.icDob.slice(8, 10)} ${MONTHS_FULL[+c.icDob.slice(5, 7) - 1]} ${c.icDob.slice(0, 4)}` : "";
// Wan 8 Dec: SEMUA medan dipapar (kosong = "–"); tiada "Prepared by"/tarikh. [label, nilai, lebar penuh?]
function pdfRows(c, opts = {}) {
  // Wan 28 Dis: customer V.O.C (insurance sahaja): tiada Maklumat Jualan; telefon ikut pilihan semasa kongsi; hanya medan sijil.
  if (c.voc) return {
    personal: [[t("fName"), c.name, 1], ...(opts.phone ? [[t("fPhone"), c.phone]] : []), [t("fIc"), c.ic, opts.phone ? 0 : 1], [t("fAddr"), c.address, 1]],
    car: [[t("fBrand"), c.brand || "Toyota"], [t("fRegNo"), regOf(c)], [t("fModel"), vocModelText(c), 1], [t("fChassis"), c.chassis], [t("fEngine"), c.engine], [t("fRegister"), fmtDate(c.registerDate)]],
    sale: null };
    // IC/passport PENUH dalam PDF (untuk bank/insurans; keputusan Wan 8 Dec); di skrin app kekal bertopeng.
  const personal = [[t("fName"), c.name, 1], [t("fPhone"), c.phone], [t("fIc"), c.ic], [t("fDob"), dobOf(c)], [t("fJob"), c.job ? L(jobOf(c.job)) : ""], [t("fEmail"), c.email, 1], [t("fAddr"), c.address, 1]];
  const car = [[t("fBrand"), c.brand || "Toyota"], [t("fModel"), c.model], [t("fVariant"), c.variant, 1], [t("fYear"), c.yearMake], [t("fCode"), carCodeOf(c)], [t("fColour"), c.colour], [t("fRegNo"), regOf(c)],
    [t("fChassis"), c.chassis], [t("fEngine"), c.engine], [t("fClaim"), c.claim, 1], [t("fLouRef"), c.louRef], [t("fLouDate"), fmtDate(c.louDate)],
    [t("carStatus"), c.allocated ? L(ALLOC) : c.allocating ? L(ALLOCING) : ""], [t("fRegister"), fmtDate(c.registerDate)], [t("fRenew"), fmtDate(c.renewDate)]];
  const loan = c.payment !== "cash";
  const sale = [[t("fStatus"), L(stat(c.status))], [t("fPay"), loan ? t("loan") : t("cash")],
    ...(loan ? [[t("fBanks"), (c.banks || []).join(", "), 1], [t("fApproved"), c.bankApproved], [t("fBankAddr"), c.bankAddr, 1], [t("fBanker"), c.banker], [t("fSubmit"), fmtDate(c.submitDate)]] : [])];
  return { personal, car, sale };
}
// Gaya apple.com: putih, teks #1d1d1f, label #6e6e73, kad #f5f5f7 bucu bulat, garis halus #d2d2d7, font Inter.
function buildPdf(c, opts) {
  const { jsPDF } = window.jspdf, doc = new jsPDF({ unit: "mm", format: "a4" });
  const F = window.INTER_SB;
  doc.addFileToVFS("Inter-Regular.ttf", F.Regular); doc.addFont("Inter-Regular.ttf", "Inter", "normal");
  doc.addFileToVFS("Inter-SemiBold.ttf", F.SemiBold); doc.addFont("Inter-SemiBold.ttf", "Inter", "bold");
  const INK = [29, 29, 31], GREY = [110, 110, 115], CARD = [245, 245, 247], LINE = [210, 210, 215];
  const W = 210, M = 16, CW = W - 2 * M, PX = 7, GAP = 8, COL = (CW - 2 * PX - GAP) / 2;
  const font = (w, size, col) => { doc.setFont("Inter", w); doc.setFontSize(size); doc.setTextColor(...col); };
  const val = v => String(v || "").trim();
  let y = 24;
  font("bold", 11, GREY); doc.text(t("pdfTitle"), M, y);
  y += 12; font("bold", 28, INK); doc.setCharSpace(-0.12);
  const nm = doc.splitTextToSize(val(c.name) || "–", CW); doc.text(nm, M, y); doc.setCharSpace(0); y += (nm.length - 1) * 11;
  const sub = [c.variant || c.model ? [c.brand || "Toyota", c.variant || c.model].join(" ") : "", c.colour].filter(Boolean).join(" · ");
  if (sub) { y += 8; font("normal", 12, GREY); doc.text(sub, M, y); }
  y += 6;
  // Susun baris: dua kolum, medan "penuh" satu baris sendiri. RB = tinggi baris; dikecilkan (11 > 9 mm) supaya muat satu halaman A4.
  let RB = 11;
  const layout = items => {
    const rows = []; let cur = [];
    items.forEach(it => { if (it[2]) { if (cur.length) rows.push(cur); rows.push([it]); cur = []; } else { cur.push(it); if (cur.length === 2) { rows.push(cur); cur = []; } } });
    if (cur.length) rows.push(cur);
    font("normal", 11.5, INK);
    return rows.map(r => { const lines = r.map(([, v, full]) => doc.splitTextToSize(val(v) || "–", full ? CW - 2 * PX : COL)); return { r, lines, h: RB + (Math.max(...lines.map(l => l.length)) - 1) * 5 }; });
  };
  const { personal, car, sale } = pdfRows(c, opts);
  const secs = [[t("pdfPersonal"), personal], [t("pdfCar"), car], ...(sale ? [[t("pdfSale"), sale]] : [])];
  // Dengan salinan V.O.C: SATU halaman sahaja (Wan 28 Dis). Cuba baris lebih tinggi dahulu, gambar sekurang-kurangnya 95 mm; jika tidak muat kecilkan baris/gambar.
  const ir = opts && opts.img ? opts.img.h / opts.img.w : 0;
  let imgH = 0;
  outer: for (const rb of [11, 10.5, 10, 9.5, 9]) {
    RB = rb; const need = y + secs.reduce((a, [, it]) => a + 16 + layout(it).reduce((s, x) => s + x.h, 0), 0);
    if (!ir) { if (need <= 285) break; continue; }
    for (const ih of [125, 110, 95]) { const h = Math.min(ih, CW * ir); if (need + 16 + h <= 285) { imgH = h; break outer; } }
  }
  if (ir && !imgH) imgH = Math.max(50, Math.min(CW * ir, 285 - (y + secs.reduce((a, [, it]) => a + 16 + layout(it).reduce((s, x) => s + x.h, 0), 0)) - 16));
  const section = (title, items) => {
    const lay = layout(items);
    const cardH = lay.reduce((a, x) => a + x.h, 0) + 2;
    if (y + 14 + cardH > 285) { doc.addPage(); y = 20; }
    y += 10; font("bold", 15, INK); doc.text(title, M, y);
    y += 4; doc.setFillColor(...CARD); doc.roundedRect(M, y, CW, cardH, 4, 4, "F");
    let ry = y + 1;
    lay.forEach((x, i) => {
      if (i) { doc.setDrawColor(...LINE); doc.setLineWidth(0.2); doc.line(M + PX, ry, M + CW - PX, ry); }
      x.r.forEach(([k, v], j) => {
        const cx = M + PX + j * (COL + GAP);
        font("normal", 9, GREY); doc.text(k, cx, ry + RB * 0.44);
        font("normal", 11.5, val(v) ? INK : [174, 174, 178]); doc.text(x.lines[j], cx, ry + RB * 0.86);
      });
      ry += x.h;
    });
    y += cardH;
  };
  secs.forEach(([title, items]) => section(title, items));
  if (opts && opts.img && imgH) { // salinan V.O.C di bawah maklumat, halaman yang sama (gambar sudah ditegakkan semasa import)
    const { data, w, h } = opts.img, k = Math.min(CW / w, imgH / h), iw = w * k, ih = h * k;
    y += 10; font("bold", 15, INK); doc.text(t("pdfVocTitle"), M, y);
    y += 4; const ix = M + (CW - iw) / 2;
    doc.addImage(data, "JPEG", ix, y, iw, ih);
    doc.setDrawColor(...LINE); doc.setLineWidth(0.2); doc.roundedRect(ix, y, iw, ih, 1.5, 1.5, "S");
  }
  return doc.output("blob");
}
// Pilihan PDF customer V.O.C: sertakan no. telefon? lampirkan salinan V.O.C? (pilihan terakhir diingat). null = batal.
function askPdfOpts(c) {
  const last = (() => { try { return JSON.parse(localStorage.getItem("fuc.pdfOpts") || "{}"); } catch (e) { return {}; } })();
  const hasVoc = !!(c.vocImg || c.vocFileId);
  return new Promise(res => {
    const o = document.createElement("div");
    o.style.cssText = "position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;justify-content:center;padding:12px";
    const row = (id, label, on) => `<label style="display:flex;align-items:center;gap:12px;padding:12px 0;border-top:1px solid var(--line);font-size:16px"><input type="checkbox" id="${id}" ${on ? "checked" : ""} style="width:22px;height:22px;flex:none"><span>${label}</span></label>`;
    const btn = (label, v, pri) => `<button type="button" data-v="${v}" style="width:100%;border:0;border-radius:14px;padding:15px;font-size:16px;font-weight:600;margin-top:8px;background:${pri ? "#0a84ff" : "var(--card2)"};color:${pri ? "#fff" : "var(--txt)"}">${label}</button>`;
    o.innerHTML = `<div style="width:100%;max-width:420px;background:var(--card);color:var(--txt);border-radius:18px;padding:18px"><div style="font-size:17px;font-weight:700">${t("pdfPhoneQ")}</div><div style="font-size:13px;color:var(--mut);margin:4px 0 8px">${t("pdfPhoneSub")}</div>${row("pdfoPhone", t("pdfPhoneYes"), last.phone)}${hasVoc ? row("pdfoVoc", t("pdfVocOpt"), last.voc !== false) : ""}${btn(t("pdfGo"), "1", 1)}${btn(t("cancel"), "x")}</div>`;
    o.addEventListener("click", e => {
      const b = e.target.closest("[data-v]"); if (!b && e.target !== o) return;
      const v = b && b.dataset.v === "1" ? { phone: o.querySelector("#pdfoPhone").checked, voc: hasVoc && o.querySelector("#pdfoVoc").checked } : null;
      if (v) try { localStorage.setItem("fuc.pdfOpts", JSON.stringify(v)); } catch (er) {}
      o.remove(); res(v);
    });
    document.body.appendChild(o);
  });
}
async function sharePdf(c) {
  if (!c) return;
  let blob, opts = {};
  if (c.voc) {
    const o = await askPdfOpts(c); if (!o) return;
    opts.phone = o.phone;
    if (o.voc) { toast(t("pdfVocLoad")); try { opts.img = await vocImageFor(c); } catch (e) { console.warn(e); } if (!opts.img) toast(t("pdfVocNone")); }
  }
  try { await loadJsPdf(); blob = buildPdf(c, opts); } catch (e) { return toast(t("pdfErr") + e.message); }
  const name = `${fileSafe(c.name)} - ${t("pdfTitle")}.pdf`, file = new File([blob], name, { type: "application/pdf" });
  // Lembaran kongsi phone (pilih WhatsApp). Tiada sokongan / disekat: muat turun PDF.
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name }); return; } catch (e) { if (e.name === "AbortError") return; }
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast(t("pdfSaved"));
}
/* ---------- Surat e-Hak (Wan 8 Dec 2026) ----------
   Kod surat DISALIN TEPAT dari app e-Hak (ehak/ehak-pdf.js, jana dengan scripts/ehak-sync.mjs) bersama fon Inter + Moon Dance
   yang sama, jadi PDF 100% sama seperti https://mohdridzuan87.github.io/e-Hak/. Medan From (Dealer) diisi lalai. */
const DEALER = { dealerCo: "PANGLIMA CITY MOTOR SDN. BHD.", dealerAddr: "Lot 7159, 8, Jln Klang Banting,\nTaman Perwira,\n42500 Telok Panglima Garang,\nSelangor.",
  dealerFax: "03-3122 0582", dealerBy: "Ridzuan Jasni", dealerPhone: "016-331 3607" };
function dealerFill(c) { Object.keys(DEALER).forEach(k => { if (c[k] === undefined) c[k] = k === "dealerPhone" && SET.phone ? SET.phone : DEALER[k]; }); }
let ehakP = null;
function loadEhak() {
  if (window.EHAK && window.SIGNATURE_PDF) return loadJsPdf();
  const js = src => new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = () => rej(new Error(src)); document.head.appendChild(s); });
  // fon e-Hak juga guna window.INTER_PDF (Regular/Bold/Italic) - berbeza dengan fon PDF customer (window.INTER_SB).
  return ehakP = ehakP || Promise.all([loadJsPdf(), js("ehak/inter-pdf.js?v=83"), js("ehak/signature-pdf.js?v=83"), js("ehak/ehak-pdf.js?v=83")]).catch(e => { ehakP = null; throw e; });
}
// Data customer -> borang e-Hak (kunci sama seperti app e-Hak). Tarikh surat = hari ini, Year Make = ditaip sendiri (Wan 8 Dec: wajib, tiada lalai tahun semasa).
// Wan 8 Dec: Vehicle Make/Model dalam e-Hak = model PENUH, cth "Corolla Cross 1.8V AT" (sama seperti senarai model app e-Hak).
// Variant yang ditaip tanpa nama model ("1.8V AT") disambung dengan model; jenama bukan Toyota didahulukan.
// Wan 8 Dec (12:23): e-Hak untuk bank/JPJ, jadi "Vehicle Make/Model" MESTI sama 100% dengan nama dalam PDF price list rasmi
// toyota.com.my/en/price-and-model-tools/price-list.html (baris "TOYOTA <MODEL>" + baris variant, ejaan dan huruf seperti dalam PDF).
// Disemak 8 Dec 2026 dengan: node scraper/pdf-headers.mjs (repo toyota-price-list). Bila Toyota keluarkan PDF / variant baharu, jalankan semula dan kemas kini jadual ini.
// Kunci = nama variant dalam loan calculator / app ini.
const EHAK_FULL = {
  "Vios 1.5E AT": "TOYOTA VIOS 1.5E AT", "Vios 1.5G AT": "TOYOTA VIOS 1.5G AT",
  "Vios 1.5 HEV AT": "TOYOTA VIOS 1.5 HEV AT", "Vios 1.5 HEV GR Sport": "TOYOTA VIOS 1.5 HEV GR-S AT",
  "Yaris 1.5E AT": "TOYOTA YARIS 1.5E AT", "Yaris 1.5G AT": "TOYOTA YARIS 1.5G AT", // "Old Yaris" dibuang "Old" dahulu (lihat fullModel)
  "Yaris Cross 1.5S": "TOYOTA YARIS CROSS 1.5S", "Yaris Cross 1.5S HEV": "TOYOTA YARIS CROSS 1.5S HEV",
  "Corolla 1.8G": "TOYOTA COROLLA 1.8G A/T", "Corolla GR Sport": "TOYOTA COROLLA 1.8GR Sport A/T",
  "Corolla Cross 1.8V AT": "TOYOTA COROLLA CROSS 1.8V A/T", "Corolla Cross HEV": "TOYOTA COROLLA CROSS 1.8 HEV A/T",
  "Corolla Cross HEV GR Sport": "TOYOTA COROLLA CROSS 1.8 HEV GR-S A/T",
  "Camry 2.5V AT": "TOYOTA CAMRY 2.5V A/T", "Camry 2.5 HEV": "TOYOTA CAMRY 2.5 HEV",
  "Veloz 1.5 AT": "TOYOTA VELOZ 1.5 A/T",
  "Innova Zenix 2.0V": "TOYOTA INNOVA ZENIX 2.0V", "Innova Zenix 2.0 HEV": "TOYOTA INNOVA ZENIX 2.0 HEV",
  "Fortuner 2.4 AT 4WD": "TOYOTA FORTUNER 2.4 A/T 4x4", "Fortuner 2.8 VRZ AT 4WD": "TOYOTA FORTUNER 2.8 VRZ A/T 4x4",
  "Fortuner 2.7 SRZ AT 4WD": "TOYOTA FORTUNER 2.7 SRZ A/T 4x4",
  "Hilux Single Cab 2.4 MT 4WD": "TOYOTA HILUX S/CAB 2.4 MT 4x4", "Hilux Double Cab 2.4E MT 4WD": "TOYOTA HILUX D/CAB 2.4E MT 4x4",
  "Hilux Double Cab 2.4E AT 4WD": "TOYOTA HILUX D/CAB 2.4E AT 4x4", "Hilux Double Cab 2.4V AT 4WD": "TOYOTA HILUX D/CAB 2.4V AT 4x4",
  "Hilux Double Cab 2.8 Rogue AT 4WD": "TOYOTA HILUX D/CAB 2.8 Rogue AT 4x4",
  "Hilux GR Sport 2.8 AT 4WD": "TOYOTA HILUX D/CAB 2.8 GR-S AT 4x4", "Hilux GR Sport": "TOYOTA HILUX D/CAB 2.8 GR-S AT 4x4",
  "Hilux BEV": "TOYOTA HILUX D/CAB BEV 4x4",
  "Hiace Panel Van 3.0 Turbo Diesel": "Toyota Hiace Panel Van 3.0 D M/T",
  "Hiace SLWB 2.8 Turbo Diesel": "HIACE SLWB 2.8D AT WINDOW VAN", // Wan 8 Dec: ikut PDF tepat, TANPA "TOYOTA"
  "Harrier 2.5 HEV": "TOYOTA HARRIER 2.5 HEV",
  "Alphard 2.4T Executive Lounge": "TOYOTA ALPHARD 2.4T AT EXECUTIVE LOUNGE",
  "Vellfire 2.5": "TOYOTA VELLFIRE 2.5 AT", "Vellfire 2.5 HEV Executive Lounge": "TOYOTA VELLFIRE 2.5 HEV AT EXECUTIVE LOUNGE",
  "bZ4X": "TOYOTA bZ4X", "Urban Cruiser": "TOYOTA URBAN CRUISER",
  "GR86 2.4 M/T": "TOYOTA GR86 2.4 M/T", "GR86 2.4 A/T": "TOYOTA GR86 2.4 A/T",
  "GR Corolla 1.6 M/T": "TOYOTA GR COROLLA 1.6T M/T", "GR Corolla 1.6 A/T": "TOYOTA GR COROLLA 1.6T A/T",
  "GR Yaris 1.6 M/T": "TOYOTA GR YARIS 1.6L M/T", "GR Yaris 1.6 A/T": "TOYOTA GR YARIS 1.6L A/T"
};
// Sumber nama: "vso" (model_desc order VSO), "pl" (jadual price list di atas) atau "own" (teks model/variant yang ditaip).
function fullModelSrc(c) {
  const b = String(c.brand || "Toyota").trim(), isT = /^toyota$/i.test(b), v = String(c.variant || "").trim();
  const up = x => String(x).toUpperCase().replace(/\s+/g, " ").trim();
  if (isT && c.vsoModel && (c.vsoFor || "") === v) {
    // Nama VSO + "TOYOTA", kecuali PDF price list sendiri tulis tanpa TOYOTA (cth HIACE SLWB 2.8D AT WINDOW VAN): ikut PDF.
    const pl = Object.values(EHAK_FULL).map(up);
    const name = /^TOYOTA\b/.test(c.vsoModel) || pl.includes(c.vsoModel) ? c.vsoModel : "TOYOTA " + c.vsoModel;
    return { name, src: "vso" };
  }
  const unOld = x => isT ? String(x || "").trim().replace(/^Old\s+/i, "") : String(x || "").trim(); // "Old Yaris 1.5E AT" = YARIS 1.5E AT
  const m = unOld(c.model), vv = unOld(v);
  const out = !vv ? m : !m || vv.toLowerCase().startsWith(m.toLowerCase()) ? vv : m + " " + vv;
  if (!out) return { name: "", src: "own" };
  if (isT) {
    const hit = Object.keys(EHAK_FULL).find(k => k.toLowerCase() === out.toLowerCase());
    if (hit) return { name: up(EHAK_FULL[hit]), src: "pl" };
    return { name: up(/^toyota\b/i.test(out) ? out : "Toyota " + out), src: "own" };
  }
  return { name: up(out.toLowerCase().startsWith(b.toLowerCase()) ? out : b + " " + out), src: "own" };
}
const fullModel = c => fullModelSrc(c).name;
function ehakData(c) {
  dealerFill(c);
  return { date: todayISO(), bank: String(c.bankApproved || "").toUpperCase(), bankaddr: c.bankAddr || "", hirer: String(c.name || "").toUpperCase(), nirc: c.ic || "",
    lou: c.louRef || "", loud: c.louDate || "", model: fullModel(c), year: c.yearMake || "",
    chassis: c.chassis || "", engine: c.engine || "", reg: regOf(c), claim: c.claim || "",
    co: c.dealerCo, addr: c.dealerAddr, fax: c.dealerFax, confirm: c.dealerBy };
}
// Wan 8 Dec: no. telefon Sales Advisor dicetak di bawah "Confirmed by" (gaya sama: Inter 9 pt, warna 20, x = margin kiri surat).
// Ini SATU-SATUNYA beza dengan surat app e-Hak; kod surat asal (ehak/ehak-pdf.js) tidak diubah.
function ehakPhone(doc, phone) {
  const p = String(phone || "").trim(); if (!p) return doc;
  const u = 210 / 1240;
  doc.setFont("Inter", "normal"); doc.setFontSize(9); doc.setTextColor(20);
  doc.text("Phone : " + p, 107 * u, 1377 * u, { baseline: "middle" });
  return doc;
}
async function genEhak(c) {
  if (!c) return;
  const d = ehakData(c);
  // 8 medan wajib seperti app e-Hak.
  const need = [[t("fApproved"), d.bank], [t("fName"), d.hirer], [t("fIc"), d.nirc], [t("fLouRef"), d.lou], [t("fLouDate"), d.loud], [t("fVariant"), c.variant], [t("fYear"), d.year], [t("fChassis"), d.chassis], [t("fEngine"), d.engine]].filter(([, v]) => !String(v).trim()).map(([k]) => k);
  if (need.length) return toast(t("ehakNeed") + need.join(", "));
  let blob;
  try { await loadEhak(); blob = ehakPhone(window.EHAK.buildPdf(d), c.dealerPhone || SET.phone).output("blob"); } catch (e) { return toast(t("pdfErr") + e.message); }
  const name = window.EHAK.fileName(d), file = new File([blob], name, { type: "application/pdf" });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name, text: window.EHAK.summary(d) }); return; } catch (e) { if (e.name === "AbortError") return; }
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast(t("ehakSaved"));
}
// Google Contacts: fail vCard (.vcf). Android: buka fail > Contacts > simpan ke akaun Google. iPhone: Add to Contacts.
// Nota: semua maklumat customer yang diisi (IC, kereta, chasis, enjin, tarikh, status, catatan dll) dalam Notes kenalan.
function vcfOf(c) {
  const e = s => String(s || "").replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([,;])/g, "\\$1");
  const car = [c.brand && !/^toyota$/i.test(c.brand) ? c.brand : "Toyota", c.variant || c.model].filter(Boolean).join(" ");
  // Wan 28 Dis: semua maklumat customer yang diisi masuk dalam Notes kenalan (setiap medan satu baris, yang kosong dilangkau).
  const pairs = [["IC", c.ic], ["Birthday", c.icDob ? fmtDate(c.icDob) : ""], ["Address", c.address], ["Email", c.email], ["Job", c.job ? L(jobOf(c.job) || {}) : ""],
    ["Status", L(stat(c.status))], ["Source", srcName(c.source)],
    ["Car", c.model || c.variant ? car + (c.model && c.variant && !c.variant.startsWith(c.model) ? " (" + c.model + ")" : "") : ""], ["Year Make", c.yearMake], ["Colour", c.colour],
    ["Chassis No.", c.chassis], ["Engine No.", c.engine], ["Reg No.", regOf(c)], ["Registered Date", c.registerDate ? fmtDate(c.registerDate) : ""], ["Renewal Date", c.renewDate ? fmtDate(c.renewDate) : ""],
    ...(c.voc ? [] : [["LOU Ref", c.louRef], ["LOU Date", c.louDate ? fmtDate(c.louDate) : ""], ["Claim", c.claim],
    ["Payment", c.payment === "cash" ? "Cash" : c.payment === "loan" ? "Loan" : ""], ["Banks", (c.banks || []).join(", ")], ["Bank Approved", c.bankApproved], ["Banker", c.banker], ["Submit Date", c.submitDate ? fmtDate(c.submitDate) : ""]]),
    ["Next Follow Up", c.followUp ? fmtDate(c.followUp) : ""], ["Notes", (c.notes || "").trim()]];
  const note = pairs.filter(x => x[1]).map(x => x[0] + ": " + x[1]).join("\n");
  const L2 = ["BEGIN:VCARD", "VERSION:3.0", `N:;${e(c.name)};;;`, `FN:${e(c.name)}`];
  if (c.phone) L2.push(`TEL;TYPE=CELL:+${waNum(c.phone)}`);
  if (c.email) L2.push(`EMAIL;TYPE=INTERNET:${e(c.email)}`);
  if (c.address) { const pc = (String(c.address).match(/(?:^|\D)(\d{5})(?!\d)/g) || []).pop(); L2.push(`ADR;TYPE=HOME:;;${e(c.address)};;;${pc ? pc.replace(/\D/g, "") : ""};Malaysia`); }
  if (note) L2.push(`NOTE:${e(note)}`);
  L2.push("END:VCARD");
  return L2.join("\r\n") + "\r\n";
}
function exportContact(c) {
  if (!c) return;
  download(`${fileSafe(c.name)}.vcf`, vcfOf(c), "text/vcard");
  toast(t("vcfDone"));
}
function exportJSON() { download(`Data Follow Up Customer ${todayISO()}.json`, JSON.stringify({ app: "Follow Up Cust", version: 2, customers: DB.customers, bankers: DB.bankers }, null, 1), "application/json"); }
function importJSON(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const j = JSON.parse(r.result), arr = Array.isArray(j) ? j : j.customers;
      if (!Array.isArray(arr)) throw new Error("format");
      const before = live().length; DB.customers = fixStatus(merge(DB.customers, arr.filter(c => c && c.id)));
      if (Array.isArray(j.bankers)) DB.bankers = merge(DB.bankers, j.bankers.filter(b => b && b.id)); saveDB();
      toast(t("imported", { n: Math.max(0, live().length - before) || arr.length })); render();
    } catch (e) { toast("⚠ " + e.message); }
  };
  r.readAsText(file);
}

/* ---------- Event ---------- */
document.addEventListener("click", e => {
  const el = e.target.closest("button,[data-open],[data-close],a,label"); if (!el) return;
  const d = el.dataset;
  if (el.classList.contains("tab") && d.tab) return setTab(d.tab);
  if (el.id === "addBtn") return openForm(null);
  if (el.id === "langBtn") { SET.lang = SET.lang === "en" ? "ms" : "en"; saveSet(); if (SHEET && SHEET.mode === "detail") openDetail(SHEET.id); else if (SHEET && SHEET.mode === "form") { readForm(); rerenderForm(); } render(); return; }
  if (d.close !== undefined) return closeSheet();
  if (d.go) return setTab(d.go);
  if (d.docs !== undefined) { const s = $("#docsSec"); if (s) s.scrollIntoView({ behavior: "smooth" }); return; }
  if (d.filter && !SHEET) { FILTER = d.filter; if (TAB !== "customers") setTab("customers"); else render(); return; }
  if (d.open) return openDetail(d.open);
  if (d.done) { markFollowed(d.done); if (SHEET && SHEET.mode === "detail") openDetail(SHEET.id); else render(); return; }
  if (d.edit) return openForm(d.edit);
  if (d.pdf) return sharePdf(DB.customers.find(x => x.id === d.pdf));
  if (d.vcf) return exportContact(DB.customers.find(x => x.id === d.vcf));
  if (d.ehak) return genEhak(DB.customers.find(x => x.id === d.ehak));
  if (d.status && SHEET && SHEET.mode === "detail") {
    const c = DB.customers.find(x => x.id === SHEET.id);
    // Wan 9 Dec: Delivered perlu Registration No. dahulu; buka borang terus ke medan itu.
    if (d.status === "deliver" && c.status !== "deliver" && !regOf(c)) { toast(t("needReg")); openForm(c.id); return focusReg(); }
    if (c.status !== d.status) { c.status = d.status; log(c, t("logStatus", { s: L(stat(c.status)) })); if (syncRegDate(c)) toast(t("fRegister") + ": " + fmtDate(c.registerDate)); markDelivered(c); touch(c); saveDB(); syncAfterSave(); }
    return openDetail(c.id);
  }
  if (d.alloc && SHEET && SHEET.mode === "detail") {
    const c = DB.customers.find(x => x.id === SHEET.id), k = d.alloc === "allocating" ? "allocating" : "allocated"; c[k] = !c[k]; if (c[k]) c[k === "allocated" ? "allocating" : "allocated"] = false; log(c, L(k === "allocated" ? ALLOC : ALLOCING) + ": " + (c[k] ? "✓" : "✕")); touch(c); saveDB(); syncAfterSave();
    return openDetail(c.id);
  }
  if (d.doc && SHEET && SHEET.mode === "detail") {
    const c = DB.customers.find(x => x.id === SHEET.id); c.docs = c.docs || {}; c.docs[d.doc] = !c.docs[d.doc]; touch(c); saveDB();
    const top = $("#sheetBody").scrollTop; openDetail(c.id); $("#sheetBody").scrollTop = top; return;
  }
  if (SHEET && SHEET.mode === "form") {
    if (d.colour !== undefined) { readForm(); SHEET.c.colour = SHEET.c.colour === d.colour ? "" : d.colour; return rerenderForm(); }
    if (d.pay) { readForm(); SHEET.c.payment = d.pay; return rerenderForm(); }
    if (d.bank) { readForm(); const b = SHEET.c.banks = SHEET.c.banks || []; const i = b.indexOf(d.bank); i < 0 ? b.push(d.bank) : b.splice(i, 1); return rerenderForm(); }
    if (d.saveform !== undefined) return saveForm();
    if (d.discard !== undefined) { clearTimeout(draftTimer); draftTimer = null; dropDraft(SHEET.id || "new"); return openForm(SHEET.id); }
    if (d.delete) {
      if (!confirm(t("delAsk"))) return;
      const c = DB.customers.find(x => x.id === d.delete);
      Object.keys(c).forEach(k => { if (!["id", "createdAt"].includes(k)) delete c[k]; });
      c.deleted = true; touch(c); dropDraft(d.delete); saveDB(); toast(t("deleted")); return closeSheet();
    }
  }
  if (d.set) { SET[d.set] = d.val; saveSet(); return render(); }
  if (d.signin !== undefined) return signIn();
  if (d.sync !== undefined || d.reconnect !== undefined) return syncNow(true);
  if (d.pick !== undefined) return openPicker(d.pick);
  if (d.pickbank !== undefined) return openBankPicker();
  if (d.vso !== undefined) return openVso();
  if (d.voc !== undefined) return openVoc();
  if (d.vocoff !== undefined) { readForm(true); SHEET.c.voc = false; return rerenderForm(); }
  if (d.keyon !== undefined) return Drive.grantKey(SET.driveEmail).then(() => { toast(Drive.canRefresh() ? t("keyOk") : t("keyNone")); syncNow(false); }).catch(e => toast(t("syncErr") + e.message));
  if (d.signout !== undefined) { Drive.signOut(); SET.driveOn = false; SET.driveFileId = ""; SET.driveFolderFor = ""; SET.driveEmail = ""; SET.lastSync = ""; saveSet(); return render(); }
  if (d.csv !== undefined) return exportCSV();
  if (d.rcsv !== undefined) return exportCSV(reportRows());
  if (d.rclear !== undefined) { RF = { month: "", model: "", status: "", source: "", bank: "", approved: "" }; return render(); }
  if (d.renewdone) { const c = DB.customers.find(x => x.id === d.renewdone); c.renewDone = d.cycle; log(c, t("renewDoneT")); touch(c); saveDB(); toast(t("renewDoneT")); return render(); }
  if (d.bdaydone) { const c = DB.customers.find(x => x.id === d.bdaydone); c.bdayWished = d.year; log(c, t("bdayDoneT")); touch(c); saveDB(); toast(t("bdayDoneT")); return render(); }
  if (d.addbanker !== undefined) return openBankerForm(null);
  if (d.notifon !== undefined) return enableNotif();
  if (d.notifoff !== undefined) { SET.notifOn = false; saveSet(); writeReminders(); pushOff().then(() => { saveSet(); render(); }); return render(); }
  if (d.notiftest !== undefined) return testNotif();
  if (d.calall !== undefined) return exportICS(live());
  if (d.calone) return exportICS(live().filter(c => c.id === d.calone));
  if (d.banker) return openBankerForm(d.banker);
  if (d.savebanker !== undefined) return saveBanker();
  if (d.pickcontact !== undefined) { navigator.contacts.select(["name", "tel"], { multiple: false }).then(([p]) => { if (!p) return; const f = $("#sheetBody"); if (p.name && p.name[0]) f.querySelector("[name=b_name]").value = properCase(p.name[0]); if (p.tel && p.tel[0]) f.querySelector("[name=b_phone]").value = p.tel[0].replace(/\s/g, "").replace(/^\+?60/, "0"); }).catch(() => {}); return; }
  if (d.delbanker) { if (!confirm(t("delBankerAsk"))) return; const b = DB.bankers.find(x => x.id === d.delbanker); Object.keys(b).forEach(k => { if (k !== "id") delete b[k]; }); b.deleted = true; b.updatedAt = new Date().toISOString(); saveDB(); toast(t("deleted")); return closeSheet(); }
  if (d.json !== undefined) return exportJSON();
  if (d.cars !== undefined) return refreshCars(true);
});
// Medan IC dalam borang: bertopeng secara lalai; nilai penuh dipaparkan hanya semasa disunting.
document.addEventListener("focusin", e => { const el = e.target; if (el && el.name === "ic" && el.dataset && el.dataset.full && el.value === maskIc(el.dataset.full)) el.value = el.dataset.full; });
document.addEventListener("focusout", e => { const el = e.target; if (el && el.name === "ic" && el.dataset && el.dataset.full && el.value === el.dataset.full) el.value = maskIc(el.dataset.full); });
document.addEventListener("change", e => {
  const el = e.target;
  if (el.id === "imp" && el.files[0]) return importJSON(el.files[0]);
  if (el.id === "saName" || el.id === "saPhone") {
    if (el.id === "saName") SET.name = el.value.trim(); else { SET.phone = fmtTel(el.value.trim()); el.value = SET.phone; }
    saveSet(); el.closest("label").classList.toggle("miss", !el.value.trim()); return;
  }
  if (SHEET && SHEET.mode === "form" && el.name === "name") { el.value = properCase(el.value); return; }
  if (el.id === "saTarget") { SET.target = Math.max(1, +el.value || 6); saveSet(); return; }
  if (el.dataset.rf) { RF[el.dataset.rf] = el.value; return render(); }
  if (el.id === "notifHour") { SET.notifMin = +el.value; saveSet(); writeReminders(); return; }
  if (SHEET && SHEET.mode === "form" && el.name === "status") {
    readForm(); syncRegDate(SHEET.c);
    return rerenderForm();
  }
  if (SHEET && SHEET.mode === "form" && el.name === "bankerId") { readForm(); return rerenderForm(); }
  if (SHEET && SHEET.mode === "form" && el.dataset.bankadd !== undefined) { readForm(); return rerenderForm(); }
  if (SHEET && SHEET.mode === "form" && ["brand", "model", "variant", "payment", "colour"].includes(el.name)) {
    readForm();
    const c = SHEET.c;
    // Senarai hanya cadangan: teks yang ditaip sendiri kekal. Padanan dengan senarai dibetulkan ejaannya,
    // dan variant/warna dari senarai lama dikosongkan bila tidak sepadan lagi.
    const knownGrade = v => CARS.some(x => x.grades.some(gr => gr.name === v));
    const knownColour = v => CARS.some(x => x.grades.some(gr => gr.colours.some(k => k[0] === v)));
    // Tukar ke jenama bukan Toyota: buang model/variant/warna Toyota lama (yang ditaip sendiri kekal).
    if (el.name === "brand" && !/^toyota$/i.test(c.brand) && CARS.some(x => x.name === c.model)) { c.model = ""; c.variant = ""; c.colour = ""; }
    const { m, g } = carOpts(c);
    if (el.name === "model" && m) { c.model = m.name; if (!c.variant || (knownGrade(c.variant) && !m.grades.some(x => x.name === c.variant))) c.variant = m.grades[0].name; }
    if (el.name === "variant" && g) c.variant = g.name;
    const g2 = carOpts(c).g;
    if (["brand", "model", "variant"].includes(el.name) && c.colour && knownColour(c.colour) && !(g2 && g2.colours.some(x => x[0] === c.colour))) c.colour = "";
    if (el.name === "colour" && g2) { const k = g2.colours.find(x => x[0].toLowerCase() === c.colour.toLowerCase()); if (k) c.colour = k[0]; }
    rerenderForm();
  }
});
document.addEventListener("input", e => {
  if (e.target.id === "q") { QUERY = e.target.value; const pos = e.target.selectionStart; render(); const q = $("#q"); q.focus(); q.setSelectionRange(pos, pos); }
});
document.addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.dataset && e.target.dataset.bankadd !== undefined) { e.preventDefault(); if (SHEET && SHEET.mode === "form") { readForm(); rerenderForm(); } return; }
  if (e.key === "Escape" && SHEET) closeSheet();
});
matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => SET.theme === "auto" && applyTheme());
// Sync antara phone/tablet: tarik data terkini dari Drive bila app dibuka semula dan setiap minit.
// Wan 4 Dec: token tamat bila app ditutup lama. Sentuhan pertama pada app menyambung semula secara senyap
// (akaun sama, tiada pilih akaun) dan terus sync; banner hanya kekal jika Google menolak.
let silentTry = 0;
document.addEventListener("click", e => {
  if (!SET.driveOn || !SET.driveEmail || Drive.connected() || syncing || Date.now() - silentTry < 60000) return;
  if (e.target.closest("[data-reconnect],[data-sync],[data-signin],[data-signout]")) return;
  silentTry = Date.now();
  Drive.getToken(false, SET.driveEmail).then(() => syncNow(false)).catch(() => {});
}, true);
const autoPull = () => { if (SET.driveOn && Drive.connected() && !document.hidden && !syncing) syncNow(false); };
document.addEventListener("visibilitychange", autoPull);
setInterval(autoPull, 60000);

/* ---------- Mula ---------- */
const h = location.hash.slice(1);
if (["home", "customers", "followup", "more", ...SUBS].includes(h)) TAB = h;
if (!SET._langSet) { SET._langSet = true; saveSet(); } // Wan 5 Dec: bahasa lalai English (tidak lagi ikut bahasa peranti)
render();
if (SET.notifOn) writeReminders(true);
if (SET.driveOn && Drive.canRefresh()) setTimeout(autoPull, 800);
setTimeout(() => vocFlush().catch(() => {}), 6000); // muat naik salinan V.O.C yang menunggu // kunci kekal: tarik data terkini terus bila app dibuka
if (!CARS_META || CARS_META < todayISO()) refreshCars(false).then(() => { if (!SHEET) render(); });
/* ---------- Teks gradient neon gaya apple.com (Wan 8 Dec 2026) ----------
   Tajuk (jenama, tajuk skrin, tajuk lembaran, nama customer) dan label bahagian: gradient 2 warna neon,
   campur-padan, setiap tajuk pada skrin pasangan warna BERBEZA. Tema gelap = neon terang; tema cerah = versi lebih pekat supaya mudah dibaca. */
const NEON_D = ["#FF2D95", "#00F0FF", "#B3FF00", "#FFF500", "#FF6B00", "#A855FF", "#00FF9C", "#3D8BFF", "#FF3B5C", "#FF00E6"];
const NEON_L = ["#E6007A", "#0096C7", "#4C9A00", "#D99A00", "#F05A00", "#7A2CFF", "#00A86B", "#0060FF", "#E0002A", "#C800B4"];
const NEON_PAIRS = (() => {
  const all = []; for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) if (a !== b) all.push([a, b]);
  let seed = 20261208; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  // susun supaya pasangan bersebelahan tiada warna yang sama
  const out = [all.shift()];
  while (all.length) { const p = out[out.length - 1]; let k = all.findIndex(q => !q.includes(p[0]) && !q.includes(p[1])); if (k < 0) k = 0; out.push(all.splice(k, 1)[0]); }
  return out;
})();
const GT_SEL = ".brand span, main h1, .sheet-head h2, .dhead h3, .sec";
function paintGradients() {
  document.querySelectorAll(GT_SEL).forEach((el, i) => {
    const t = el.classList.contains("secrow") ? el.querySelector("span") : el; if (!t) return;
    const [a, b] = NEON_PAIRS[i % NEON_PAIRS.length];
    t.classList.add("gt");
    t.style.setProperty("--g1d", NEON_D[a]); t.style.setProperty("--g2d", NEON_D[b]);
    t.style.setProperty("--g1l", NEON_L[a]); t.style.setProperty("--g2l", NEON_L[b]);
  });
}
let gtQueued = false;
new MutationObserver(() => { if (gtQueued) return; gtQueued = true; requestAnimationFrame(() => { gtQueued = false; paintGradients(); }); })
  .observe(document.body, { childList: true, subtree: true });
paintGradients();
/* Swipe kiri/kanan untuk tukar tab (Wan, 13 Dis 2026): seret ke kiri = tab seterusnya, ke kanan = tab sebelumnya. Tiada pusingan di hujung.
   Diabaikan bila bermula pada input/slider, kawasan yang boleh skrol ke tepi, kanvas, dialog/overlay, atau teks sedang dipilih. */
const SwipeNav = {
  init(o) {
    let s = null;
    const blocked = el => {
      for (let n = el; n && n !== document.body; n = n.parentElement) {
        if (/^(INPUT|TEXTAREA|SELECT|IFRAME)$/.test(n.tagName) || n.isContentEditable) return true;
        if (n.matches && n.matches('[role="dialog"],.fv,.sheet,.sheet-wrap,.modal,.ov,dialog')) return true;
        const cs = getComputedStyle(n);
        if (/(auto|scroll)/.test(cs.overflowX) && n.scrollWidth > n.clientWidth + 4) return true;
      }
      return false;
    };
    addEventListener("touchstart", e => {
      if (e.touches.length !== 1 || (o.enabled && !o.enabled()) || blocked(e.target)) { s = null; return; }
      const t = e.touches[0]; s = { x: t.clientX, y: t.clientY, t: Date.now() };
    }, { passive: true });
    addEventListener("touchend", e => {
      if (!s) return; const t = e.changedTouches[0], dx = t.clientX - s.x, dy = t.clientY - s.y, dt = Date.now() - s.t; s = null;
      if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.6 || dt > 700) return;
      const sel = getSelection && getSelection(); if (sel && String(sel).length > 0) return;
      const order = o.order(), i = order.indexOf(o.current()), j = i + (dx < 0 ? 1 : -1);
      if (i < 0 || j < 0 || j >= order.length) return;
      o.go(order[j]);
    }, { passive: true });
  }
};
SwipeNav.init({ order: () => ['home', 'customers', 'followup', 'more'], current: () => TAB, go: setTab, enabled: () => !SHEET && !SUBS.includes(TAB) });
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
})();
