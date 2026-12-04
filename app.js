/* Follow Up Cust: CRM ringkas Sales Advisor. Data dalam peranti (localStorage) + pilihan simpan ke Google Drive sendiri. */
(function () {
"use strict";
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
    tabHome: "Utama", tabCustomers: "Customer", tabFollow: "Follow up", tabMore: "Lagi",
    days: ["Ahad", "Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu"],
    morning: "Selamat pagi", noon: "Selamat tengah hari", evening: "Selamat petang", night: "Selamat malam",
    newThisMonth: "Customer baru bulan ini", newBadge: "Baru", lastMonth: "Bulan lepas", totalRec: "rekod keseluruhan",
    needFollow: "Perlu follow up", bySchedule: "Ikut jadual", docsPending: "Dokumen pending", waitCust: "Tunggu dari customer",
    score: "Skor prestasi", target: "Sasaran", units: "unit", outOf: "Daripada 100 mata · 4 kriteria",
    sExcellent: "Cemerlang", sGood: "Baik", sAvg: "Sederhana", sWeak: "Perlu usaha",
    cData: "Data customer lengkap", cDataD: "% rekod lengkap", cFollow: "Follow up ikut jadual", cFollowD: "% tiada yang lewat",
    cClose: "Kadar closing", cCloseD: "% sampai Delivered · penuh pada 40%", cTarget: "Sasaran bulan ini", cTargetD: "daripada {n} unit register",
    pipeline: "Pipeline aktif", all: "Semua", lostNote: "Lost · tidak dikira dalam pipeline",
    docsIncomplete: "Dokumen belum lengkap", docsAllOk: "Semua dokumen lengkap.", leadSource: "Sumber lead", noData: "Belum ada data.",
    customers: "Customer", ofRecords: "{a} daripada {b} rekod", search: "Cari nama, telefon, plat", noCust: "Tiada customer. Tekan + untuk tambah.",
    complete: "Dokumen", allDone: "Selesai", allDoneD: "Delivered: semua langkah dan dokumen selesai.", followUp: "Follow up", followHint: "Tekan ✓ bila dah hubungi. Peringatan seterusnya diset 3 hari lagi.",
    late: "Lewat", today: "Hari ini", next7: "7 hari", next7t: "7 hari akan datang", nothingFollow: "Tiada follow up dalam 7 hari.",
    more: "Lagi", newCust: "Customer baru", editCust: "Edit customer", cancel: "Batal", save: "Simpan", close: "Tutup", edit: "Edit",
    secCust: "Maklumat customer", fName: "Nama penuh", required: "Wajib", fPhone: "No. telefon", fIc: "No. IC", ic12: "12 digit",
    fJob: "Jenis pekerjaan", notChosen: "Belum pilih", icNote: "No. IC penuh tidak disimpan. Hanya tarikh lahir dan 4 digit akhir.",
    secCar: "Kereta", fBrand: "Jenama", otherBrand: "Jenama lain…", fModel: "Model", fVariant: "Variant", fColour: "Warna", optional: "Pilihan",
    fPlate: "No. plat", secSale: "Jualan", fStatus: "Status", fSource: "Sumber lead", choose: "Pilih", fNext: "Follow up seterusnya",
    fPay: "Bayaran", loan: "Pinjaman bank", cash: "Tunai", fBanks: "Bank submit", fApproved: "Bank lulus", fBanker: "Banker",
    fSubmit: "Submit ke bank", fRegister: "Register", fNotes: "Catatan", notesPh: "Contoh: tunggu slip gaji", del: "Padam customer",
    delAsk: "Padam customer ini?", deleted: "Customer dipadam", saved: "Disimpan", needName: "Isi nama customer dahulu",
    whatsapp: "WhatsApp", call: "Telefon", status: "Status", stepOf: "Langkah {a} daripada 5", ifRelevant: "Jika berkaitan",
    docs: "Dokumen", change: "Tukar", docsDone: "Dokumen lengkap", details: "Butiran", sale: "Jualan", personal: "Peribadi",
    birthday: "Birthday", created: "Dicipta", notFilled: "Belum diisi", doneFollow: "Dah follow up", followDone: "Follow up direkod. Seterusnya {d}",
    history: "Sejarah", logCreated: "Customer dicipta", logStatus: "Status: {s}", logFollow: "Follow up dibuat", chooseJob: "Pilih jenis pekerjaan untuk senarai dokumen.",
    secView: "Paparan", theme: "Tema", themeD: "Cerah, gelap atau ikut tetapan phone", light: "Cerah", dark: "Gelap", auto: "Ikut phone",
    lang: "Bahasa", langD: "Bahasa Malaysia atau English",
    secProfile: "Profil", saName: "Nama anda", saNamePh: "Contoh: Wan", monthTarget: "Sasaran unit sebulan",
    secDrive: "Google Drive", driveD: "Simpan data dalam Google Drive anda sendiri. Fail: ", driveOff: "Belum disambung",
    driveOn: "Disambung", signIn: "Sign in dengan Google", syncNow: "Sync sekarang", signOut: "Putuskan Google Drive",
    lastSync: "Sync terakhir", syncing: "Sedang sync…", syncOk: "Data disimpan ke Google Drive", syncErr: "Sync gagal: ",
    reconnect: "Sambung semula Google Drive untuk sync", driveRestore: "Phone hilang atau tukar phone/tablet? Sign in dengan akaun Google yang sama, semua data dimuat semula dan terus sync antara peranti.", clientId: "Google OAuth Client ID", clientIdPh: "xxxx.apps.googleusercontent.com",
    noClientId: "Client ID belum diisi. Ikut langkah di bawah (sekali sahaja).",
    setup: ["Buka console.cloud.google.com, cipta projek baharu.", "APIs & Services > Library: aktifkan Google Drive API.", "OAuth consent screen: External, isi nama app, tambah email anda sebagai Test user.", "Credentials > Create credentials > OAuth client ID > Web application.", "Authorized JavaScript origins: {o}", "Salin Client ID dan tampal di atas, tekan Simpan."],
    secData: "Data", exportCsv: "Salin ke Excel (CSV)", exportJson: "Backup fail (JSON)", importJson: "Import backup (JSON)",
    imported: "{n} customer diimport", carData: "Data model & warna", carSrc: "Dari Toyota loan calculator", refresh: "Kemas kini",
    carsUpdated: "Data model dikemas kini", models: "model", variants: "varian", localOnly: "Data disimpan dalam phone ini sahaja sehingga Google Drive disambung.",
    about: "Follow Up Cust · data anda, dalam phone dan Google Drive anda sendiri."
  },
  en: {
    tabHome: "Home", tabCustomers: "Customers", tabFollow: "Follow up", tabMore: "More",
    days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    morning: "Good morning", noon: "Good afternoon", evening: "Good evening", night: "Good night",
    newThisMonth: "New customers this month", newBadge: "New", lastMonth: "Last month", totalRec: "total records",
    needFollow: "Need follow up", bySchedule: "By schedule", docsPending: "Documents pending", waitCust: "Waiting on customer",
    score: "Performance score", target: "Target", units: "units", outOf: "Out of 100 points · 4 criteria",
    sExcellent: "Excellent", sGood: "Good", sAvg: "Average", sWeak: "Needs work",
    cData: "Customer data complete", cDataD: "% records complete", cFollow: "Follow up on schedule", cFollowD: "% none overdue",
    cClose: "Closing rate", cCloseD: "% reached Delivered · full at 40%", cTarget: "This month's target", cTargetD: "of {n} units registered",
    pipeline: "Active pipeline", all: "All", lostNote: "Lost · not counted in pipeline",
    docsIncomplete: "Documents incomplete", docsAllOk: "All documents complete.", leadSource: "Lead source", noData: "No data yet.",
    customers: "Customers", ofRecords: "{a} of {b} records", search: "Search name, phone, plate", noCust: "No customers yet. Tap + to add.",
    complete: "Documents", allDone: "All complete", allDoneD: "Delivered: all steps and documents complete.", followUp: "Follow up", followHint: "Tap ✓ once contacted. Next reminder is set 3 days later.",
    late: "Overdue", today: "Today", next7: "7 days", next7t: "Next 7 days", nothingFollow: "No follow ups in the next 7 days.",
    more: "More", newCust: "New customer", editCust: "Edit customer", cancel: "Cancel", save: "Save", close: "Close", edit: "Edit",
    secCust: "Customer details", fName: "Full name", required: "Required", fPhone: "Phone no.", fIc: "IC no.", ic12: "12 digits",
    fJob: "Employment type", notChosen: "Not chosen", icNote: "The full IC no. is not stored. Only date of birth and last 4 digits.",
    secCar: "Car", fBrand: "Brand", otherBrand: "Other brand…", fModel: "Model", fVariant: "Variant", fColour: "Colour", optional: "Optional",
    fPlate: "Plate no.", secSale: "Sale", fStatus: "Status", fSource: "Lead source", choose: "Choose", fNext: "Next follow up",
    fPay: "Payment", loan: "Bank loan", cash: "Cash", fBanks: "Banks submitted", fApproved: "Bank approved", fBanker: "Banker",
    fSubmit: "Submitted to bank", fRegister: "Register", fNotes: "Notes", notesPh: "Example: waiting for payslip", del: "Delete customer",
    delAsk: "Delete this customer?", deleted: "Customer deleted", saved: "Saved", needName: "Enter the customer's name first",
    whatsapp: "WhatsApp", call: "Call", status: "Status", stepOf: "Step {a} of 5", ifRelevant: "If relevant",
    docs: "Documents", change: "Change", docsDone: "Documents complete", details: "Details", sale: "Sale", personal: "Personal",
    birthday: "Birthday", created: "Created", notFilled: "Not filled", doneFollow: "Followed up", followDone: "Follow up logged. Next {d}",
    history: "History", logCreated: "Customer created", logStatus: "Status: {s}", logFollow: "Followed up", chooseJob: "Choose employment type for the document list.",
    secView: "Display", theme: "Theme", themeD: "Light, dark or follow phone setting", light: "Light", dark: "Dark", auto: "Phone",
    lang: "Language", langD: "Bahasa Malaysia or English",
    secProfile: "Profile", saName: "Your name", saNamePh: "Example: Wan", monthTarget: "Monthly unit target",
    secDrive: "Google Drive", driveD: "Save your data in your own Google Drive. File: ", driveOff: "Not connected",
    driveOn: "Connected", signIn: "Sign in with Google", syncNow: "Sync now", signOut: "Disconnect Google Drive",
    lastSync: "Last sync", syncing: "Syncing…", syncOk: "Data saved to Google Drive", syncErr: "Sync failed: ",
    reconnect: "Reconnect Google Drive to sync", driveRestore: "Lost or changed phone/tablet? Sign in with the same Google account, all data is loaded back and kept in sync across devices.", clientId: "Google OAuth Client ID", clientIdPh: "xxxx.apps.googleusercontent.com",
    noClientId: "Client ID not set. Follow the steps below (one time only).",
    setup: ["Open console.cloud.google.com and create a new project.", "APIs & Services > Library: enable Google Drive API.", "OAuth consent screen: External, enter the app name, add your email as a Test user.", "Credentials > Create credentials > OAuth client ID > Web application.", "Authorized JavaScript origins: {o}", "Copy the Client ID, paste it above and tap Save."],
    secData: "Data", exportCsv: "Copy to Excel (CSV)", exportJson: "Backup file (JSON)", importJson: "Import backup (JSON)",
    imported: "{n} customers imported", carData: "Model & colour data", carSrc: "From Toyota loan calculator", refresh: "Update",
    carsUpdated: "Model data updated", models: "models", variants: "variants", localOnly: "Data is stored on this phone only until Google Drive is connected.",
    about: "Follow Up Cust · your data, on your phone and in your own Google Drive."
  }
};
const STATUS = [
  { k: "prospect", ms: "Prospect", en: "Prospect", step: 1 },
  { k: "pdoc", ms: "Pending Dokumen", en: "Pending Documents", step: 2 },
  { k: "pproc", ms: "Pending Processing", en: "Pending Processing", step: 3 },
  { k: "lou", ms: "LOU", en: "LOU", step: 4 },
  { k: "allocate", ms: "Allocate", en: "Allocate", step: 4, extra: true },
  { k: "disburse", ms: "Disburse", en: "Disburse", step: 4, extra: true },
  { k: "deliver", ms: "Delivered", en: "Delivered", step: 5 },
  { k: "lost", ms: "Lost", en: "Lost", step: 0, extra: true }
];
const STATUS_COLOR = { prospect: "#a1a1aa", pdoc: "#fbbf24", pproc: "#f97316", lou: "#a78bfa", allocate: "#60a5fa", deliver: "#4ade80", disburse: "#2dd4bf", lost: "#f87171" };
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

/* ---------- Simpanan ---------- */
const LS = { data: "fuc.data", set: "fuc.settings", cars: "fuc.cars" };
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
let DB = load(LS.data, { customers: [] });
let SET = Object.assign({ lang: "ms", theme: "auto", name: "", target: 6, driveOn: false, driveFileId: "", lastSync: "", driveEmail: "" }, load(LS.set, {}));
let CARS = (load(LS.cars, null) || {}).cars || window.CARS_FALLBACK || [];
let CARS_META = (load(LS.cars, null) || {}).at || "";
const saveSet = () => localStorage.setItem(LS.set, JSON.stringify(SET));
const saveDB = (sync = true) => { DB.updatedAt = new Date().toISOString(); localStorage.setItem(LS.data, JSON.stringify(DB)); if (sync) scheduleSync(); };
const live = () => DB.customers.filter(c => !c.deleted);

const t = (k, v) => { let s = (T[SET.lang] || T.ms)[k]; if (s == null) s = T.ms[k] || k; if (v && typeof s === "string") for (const x in v) s = s.replace("{" + x + "}", v[x]); return s; };
const L = o => o ? (SET.lang === "en" ? o.en : o.ms) : "";
const stat = k => STATUS.find(s => s.k === k) || STATUS[0];
const jobOf = k => JOBS.find(j => j.k === k);
const srcName = k => { const s = SOURCES.find(x => x[0] === k); return s ? (SET.lang === "en" ? s[2] : s[1]) : ""; };
const docList = c => (DOCS[c.job] || []).map(d => ({ k: d[0], n: SET.lang === "en" ? d[2] : d[1] }));
const docCount = c => { const l = docList(c); return { done: l.filter(d => c.docs && c.docs[d.k]).length, total: l.length }; };
const initials = n => (n || "?").trim().split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase();
const carLabel = c => [c.brand && c.brand !== "Toyota" ? c.brand : "Toyota", c.model].filter(Boolean).join(" ");
const waNum = p => { let d = String(p || "").replace(/\D/g, ""); if (d.startsWith("0")) d = "6" + d; return d; };
// Proper case nama: "AHMAD BIN ALI" -> "Ahmad bin Ali"
const LOWER_WORDS = ["bin", "binti", "bt", "bte", "a/l", "a/p", "@", "van", "de"];
const properCase = v => String(v || "").trim().replace(/\s+/g, " ").toLowerCase().split(" ").map((w, i) => i && LOWER_WORDS.includes(w) ? w : w.replace(/(^|[-(\/.])(\p{L})/gu, (m, p, ch) => p + ch.toUpperCase())).join(" ");
const isClosed = c => c.status === "deliver"; // Delivered = semua selesai
const markDelivered = c => { if (c.status !== "deliver") return; c.docs = c.docs || {}; docList(c).forEach(d => c.docs[d.k] = true); };
const isActive = c => c.status !== "lost" && !isClosed(c);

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
    CARS = src.map(c => ({ id: c.id, name: c.name, type: c.type, grades: c.grades.map(([g, fuel]) => ({ name: g, fuel, colours: ((col[g] || col[alias[g]] || {}).colours || []).map(x => [x.name, x.hex]) })) }));
    CARS_META = todayISO();
    localStorage.setItem(LS.cars, JSON.stringify({ at: CARS_META, cars: CARS }));
    if (manual) { toast(t("carsUpdated")); render(); }
  } catch (e) { if (manual) toast("⚠ " + e.message); }
}

/* ---------- UI asas ---------- */
let TAB = "home", FILTER = "all", QUERY = "";
function applyTheme() {
  const th = SET.theme === "auto" ? (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : SET.theme;
  document.documentElement.dataset.theme = th;
  document.querySelector('meta[name=theme-color]').content = th === "light" ? "#f4f4f5" : "#0b0b0c";
  document.documentElement.lang = SET.lang === "en" ? "en" : "ms";
}
function toast(msg) { const el = $("#toast"); el.textContent = msg; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => el.hidden = true, 2600); }
function setTab(tab) { TAB = tab; location.hash = tab; render(); window.scrollTo(0, 0); }
function render() {
  applyTheme();
  document.querySelectorAll("[data-i]").forEach(e => e.textContent = t(e.dataset.i));
  document.querySelectorAll(".tab[data-tab]").forEach(b => b.classList.toggle("on", b.dataset.tab === TAB));
  $("#langBtn").textContent = SET.lang === "en" ? "BM" : "EN";
  const v = $("#view");
  v.innerHTML = ({ home: viewHome, customers: viewCustomers, followup: viewFollow, more: viewMore }[TAB] || viewHome)();
  updateSyncDot();
}
const ICON = {
  chat: '<svg viewBox="0 0 24 24"><path d="M4 19l1.3-3.6A7.5 7.5 0 1 1 8.6 18.7z"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  phone: '<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
  pen: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  chev: '<svg viewBox="0 0 24 24" width="16" height="16" style="stroke:var(--dim);fill:none;stroke-width:2"><path d="M9 6l6 6-6 6"/></svg>',
  doc: '<svg viewBox="0 0 24 24" width="14" height="14" style="stroke:currentColor;fill:none;stroke-width:2;vertical-align:-2px"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/></svg>'
};

/* ---------- Utama ---------- */
function scoreData() {
  const all = live(), act = all.filter(c => c.status !== "lost"), today = todayISO(), ym = today.slice(0, 7);
  const filled = c => c.name && c.phone && c.model && c.source && (isActive(c) ? c.followUp : true);
  const dataPct = act.length ? act.filter(filled).length / act.length : 1;
  const fu = all.filter(isActive);
  const followPct = fu.length ? fu.filter(c => c.followUp && c.followUp >= today).length / fu.length : 1;
  const closeRate = all.length ? all.filter(isClosed).length / all.length : 0;
  const reg = all.filter(c => c.status !== "lost" && (c.registerDate || "").slice(0, 7) === ym).length;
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
  const pend = all.filter(c => c.status !== "lost" && !isClosed(c) && c.job && docCount(c).done < docCount(c).total);
  const h = now.getHours(), greet = h < 12 ? t("morning") : h < 15 ? t("noon") : h < 19 ? t("evening") : t("night");
  const s = scoreData(), lvl = s.total >= 80 ? t("sExcellent") : s.total >= 60 ? t("sGood") : s.total >= 40 ? t("sAvg") : t("sWeak");
  const crit = [[t("cData"), s.p[0], Math.round(s.dataPct * 100) + t("cDataD")], [t("cFollow"), s.p[1], Math.round(s.followPct * 100) + t("cFollowD")], [t("cClose"), s.p[2], Math.round(s.closeRate * 100) + t("cCloseD")], [t("cTarget"), s.p[3], s.reg + " " + t("cTargetD", { n: s.target })]];
  const cnt = k => all.filter(c => c.status === k).length;
  const src = {}; all.forEach(c => { if (c.source) src[c.source] = (src[c.source] || 0) + 1; });
  const srcMax = Math.max(1, ...Object.values(src));
  return `
  <p class="sub" style="margin:6px 0 0">${t("days")[now.getDay()]}, ${now.getDate()} ${MONTHS_FULL[now.getMonth()]}</p>
  <h1>${greet}${SET.name ? ", " + esc(SET.name) : ""}</h1>
  <div style="height:12px"></div>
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
  <div class="list">${STATUS.filter(x => x.k !== "lost").map(x => `<button class="item" data-filter="${x.k}"><span class="dot" style="background:${STATUS_COLOR[x.k]}"></span><span class="mid">${L(x)}</span><b>${cnt(x.k)}</b>${ICON.chev}</button>`).join("")}
    <button class="item" data-filter="lost"><span class="dot" style="background:${STATUS_COLOR.lost}"></span><span class="mid mut">${t("lostNote")}</span><b>${cnt("lost")}</b>${ICON.chev}</button></div>
  <div class="h2" id="docsSec">${t("docsIncomplete")}</div>
  ${pend.length ? `<div class="list">${pend.map(custRow).join("")}</div>` : `<div class="card mut">${t("docsAllOk")}</div>`}
  <div class="h2">${t("leadSource")}</div>
  <div class="card">${Object.keys(src).length ? Object.entries(src).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<div class="bar"><span class="t" style="font-size:14px">${esc(srcName(k))}</span><div class="track"><div class="fill" style="width:${n / srcMax * 100}%"></div></div><b style="width:30px;text-align:right">${n}</b></div>`).join("") : `<span class="mut">${t("noData")}</span>`}</div>`;
}
function driveBanner() {
  if (!Drive.clientId()) return "";
  if (SET.driveOn && !Drive.hasToken()) return `<button class="banner" data-reconnect><span>☁ ${t("reconnect")}</span>${ICON.chev}</button>`;
  if (!SET.driveOn) return `<button class="banner" data-go="more"><span>☁ ${t("localOnly")}</span>${ICON.chev}</button>`;
  return "";
}

/* ---------- Customer ---------- */
function custRow(c) {
  const d = docCount(c), st = stat(c.status);
  const right = isClosed(c) ? `<span class="ok">✓ ${t("allDone")}</span>` : !c.job ? "" : d.done === d.total ? `<span class="ok">✓ ${t("complete")}</span>` : `<span class="warn">${ICON.doc} ${d.done}/${d.total}</span>`;
  return `<button class="item" data-open="${c.id}"><span class="av">${esc(initials(c.name))}</span><span class="mid"><div class="nm">${esc(c.name)}</div><div class="ds"><span class="dot" style="background:${STATUS_COLOR[st.k]}"></span>${L(st)}${c.model ? " · " + esc(carLabel(c)) : ""}</div></span>${right}${ICON.chev}</button>`;
}
function viewCustomers() {
  const all = live(), q = QUERY.toLowerCase().trim(), qd = q.replace(/\D/g, "");
  let list = all.filter(c => FILTER === "all" || c.status === FILTER);
  if (q) list = list.filter(c => (c.name || "").toLowerCase().includes(q) || (c.plate || "").toLowerCase().replace(/\s/g, "").includes(q.replace(/\s/g, "")) || (qd && waNum(c.phone).includes(qd.replace(/^0/, ""))));
  list.sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
  const cnt = k => k === "all" ? all.length : all.filter(c => c.status === k).length;
  return `<h1>${t("customers")}</h1><p class="sub">${t("ofRecords", { a: list.length, b: all.length })}</p>
  <label class="search">${ICON.search}<input id="q" type="search" placeholder="${t("search")}" value="${esc(QUERY)}"></label>
  <div class="chips">${[{ k: "all", ms: t("all"), en: t("all") }, ...STATUS].map(s => `<button class="chip ${FILTER === s.k ? "on" : ""}" data-filter="${s.k}">${L(s)}<b>${cnt(s.k)}</b></button>`).join("")}</div>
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
  const connected = SET.driveOn && Drive.hasToken();
  return `<h1>${t("more")}</h1><div style="height:8px"></div>
  ${cid ? `  <div class="sec">${t("secDrive")}</div>
  <div class="card">
    <div class="row"><div class="lbl">☁ ${t("secDrive")}</div><span class="pill" style="${SET.driveOn ? "color:var(--green)" : ""}">${SET.driveOn ? t("driveOn") : t("driveOff")}</span></div>
    <p class="mut" style="margin:6px 0 0">${t("driveD")}<b>${esc(Drive.fileName())}</b></p>
    <p class="mut" style="margin:6px 0 0">${t("driveRestore")}</p>
    ${SET.driveOn ? `<p class="mut" style="margin:6px 0 0">${esc(SET.driveEmail)}${SET.lastSync ? " · " + t("lastSync") + ": " + new Date(SET.lastSync).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : ""}</p>` : ""}
    ${SET.driveOn ? `<button class="btn" data-sync>${connected ? t("syncNow") : t("reconnect")}</button><button class="btn danger" data-signout>${t("signOut")}</button>`
      : `<button class="btn" data-signin>${t("signIn")}</button>`}
  </div>
` : ""}
  <div class="sec">${t("secProfile")}</div>
  <div class="fg"><label class="f"><span>${t("saName")}</span><input id="saName" placeholder="${t("saNamePh")}" value="${esc(SET.name)}"></label>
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
  const st = stat(c.status), d = docCount(c), docs = docList(c);
  const kv = (k, v) => `<div class="kv"><span>${k}</span><span>${v ? esc(v) : `<span class="mut">${t("notFilled")}</span>`}</span></div>`;
  const banks = (c.banks || []).join(", ");
  const bday = c.icDob ? `${+c.icDob.slice(8, 10)} ${MONTHS_FULL[+c.icDob.slice(5, 7) - 1]}` : "";
  const body = `
  <div class="dhead"><div class="av">${esc(initials(c.name))}</div><h3>${esc(c.name)}</h3><div class="mut">${esc(c.phone || "")}</div>
    <div style="margin-top:8px"><span class="pill" style="color:${STATUS_COLOR[st.k]}">${L(st)}</span></div></div>
  <div class="acts">
    <a class="act" ${c.phone ? `href="https://wa.me/${waNum(c.phone)}" target="_blank" rel="noopener"` : ""}>${ICON.chat}${t("whatsapp")}</a>
    <a class="act" ${c.phone ? `href="tel:+${waNum(c.phone)}"` : ""}>${ICON.phone}${t("call")}</a>
    <button class="act" data-edit="${c.id}">${ICON.pen}${t("edit")}</button></div>
  <div class="card"><div class="row"><span class="lbl">${t("status")}</span><span class="mut">${st.step ? t("stepOf", { a: st.step }) + " · " : ""}${L(st)}</span></div>
    <div class="steps">${[1, 2, 3, 4, 5].map(i => `<i class="${st.step >= i ? "on" : ""}"></i>`).join("")}</div>
    <div class="sbtns">${STATUS.filter(x => !x.extra).map(x => `<button class="chip ${x.k === c.status ? "on" : ""}" data-status="${x.k}">${L(x)}</button>`).join("")}</div>
    <div class="mut" style="margin:10px 0 7px">${t("ifRelevant")}</div>
    <div class="sbtns">${STATUS.filter(x => x.extra).map(x => `<button class="chip ${x.k === c.status ? "on" : ""}" data-status="${x.k}">${L(x)}</button>`).join("")}</div>
    ${isClosed(c) ? `<div class="ok" style="margin-top:12px">✓ ${t("allDoneD")}</div>` : ""}</div>
  <div class="sec">${t("docs")}</div>
  <div class="card">${c.job ? `<div class="row"><span><b>${L(jobOf(c.job))}</b> · <button class="link" style="min-width:0" data-edit="${c.id}">${t("change")}</button></span>${d.done === d.total ? `<span class="pill" style="color:var(--green)">${t("docsDone")}</span>` : `<span class="mut">${d.done}/${d.total}</span>`}</div>
    <div class="steps"><i class="on" style="flex:none;width:${d.total ? d.done / d.total * 100 : 0}%;background:var(--green)"></i></div>
    ${docs.map(x => `<button class="chk ${c.docs && c.docs[x.k] ? "on" : ""}" data-doc="${x.k}"><span class="bx"></span>${esc(x.n)}</button>`).join("")}`
    : `<span class="mut">${t("chooseJob")}</span> <button class="link" data-edit="${c.id}">${t("edit")}</button>`}</div>
  <div class="sec">${t("details")}</div>
  <div class="card">${kv(t("fBrand"), c.brand || "Toyota")}${kv(t("fModel"), c.model)}${kv(t("fVariant"), c.variant)}${kv(t("fColour"), c.colour)}${kv(t("fPlate"), c.plate)}</div>
  <div class="sec">${t("sale")}</div>
  <div class="card">${kv(t("fSource"), srcName(c.source))}${kv(t("followUp"), fmtDate(c.followUp))}${kv(t("fPay"), c.payment === "cash" ? t("cash") : c.payment === "loan" ? t("loan") : "")}
    ${c.payment !== "cash" ? kv(t("fBanks"), banks) + kv(t("fApproved"), c.bankApproved) + kv(t("fBanker"), c.banker) + kv(t("fSubmit"), fmtDate(c.submitDate)) : ""}${kv(t("fRegister"), fmtDate(c.registerDate))}</div>
  <div class="sec">${t("personal")}</div>
  <div class="card">${kv(t("fIc"), c.icLast4 ? "•••• " + c.icLast4 : "")}${kv(t("birthday"), bday)}${kv(t("created"), fmtDate((c.createdAt || "").slice(0, 10)))}${kv(t("fNotes"), c.notes)}</div>
  ${isActive(c) ? `<button class="btn" data-done="${c.id}">✓ ${t("doneFollow")}</button>` : ""}
  ${(c.logs || []).length ? `<div class="sec">${t("history")}</div><div class="card">${c.logs.slice(0, 15).map(l => `<div class="log">${fmtDate(l.t.slice(0, 10))} · ${esc(l.text)}</div>`).join("")}</div>` : ""}`;
  openSheet(t("customers").replace(/s$/, ""), body, { label: t("close"), fn: closeSheet }, { label: t("edit"), fn: () => openForm(c.id) });
}

function carOpts(c) {
  const m = CARS.find(x => x.name === c.model) || null;
  const g = m && m.grades.find(x => x.name === c.variant) || null;
  return { m, g };
}
function openForm(id) {
  const ex = id ? DB.customers.find(x => x.id === id) : null;
  const c = ex ? JSON.parse(JSON.stringify(ex)) : { status: "prospect", brand: "Toyota", payment: "loan", followUp: addDays(todayISO(), 1), banks: [], docs: {} };
  if (!ex && CARS[0]) { c.model = CARS[0].name; c.variant = CARS[0].grades[0].name; }
  SHEET = { mode: "form", id, c };
  openSheet(ex ? t("editCust") : t("newCust"), formHTML(c), { label: t("cancel"), fn: () => ex ? openDetail(ex.id) : closeSheet() }, { label: t("save"), fn: saveForm });
}
function formHTML(c) {
  const isT = (c.brand || "Toyota") === "Toyota";
  const { m, g } = carOpts(c);
  const opt = (v, l, cur) => `<option value="${esc(v)}" ${v === cur ? "selected" : ""}>${esc(l)}</option>`;
  const models = CARS.map(x => opt(x.name, x.name, c.model)).join("") + (c.model && !m && isT ? opt(c.model, c.model, c.model) : "");
  const short = n => (m && n.startsWith(m.name + " ") ? n.slice(m.name.length + 1) : n);
  const grades = (m ? m.grades.map(x => opt(x.name, short(x.name), c.variant)).join("") : "") + (c.variant && !g ? opt(c.variant, c.variant, c.variant) : "");
  const colours = g && g.colours.length ? g.colours : [];
  return `
  <div class="sec">${t("secCust")}</div>
  <div class="fg">
    <label class="f"><span>${t("fName")}</span><input name="name" placeholder="${t("required")}" value="${esc(c.name || "")}" autocomplete="off"></label>
    <div class="f2"><label class="f"><span>${t("fPhone")}</span><input name="phone" type="tel" inputmode="tel" placeholder="012-345 6789" value="${esc(c.phone || "")}"></label>
      <label class="f"><span>${t("fIc")}</span><input name="ic" inputmode="numeric" placeholder="${c.icLast4 ? "•••• " + esc(c.icLast4) : t("ic12")}" maxlength="14"></label></div>
    <label class="f sel"><span>${t("fJob")}</span><select name="job">${opt("", t("notChosen"), c.job || "")}${JOBS.map(j => opt(j.k, L(j), c.job)).join("")}</select></label>
  </div><p class="note">${t("icNote")}</p>
  <div class="sec">${t("secCar")}</div>
  <div class="fg">
    <div class="f2"><label class="f sel"><span>${t("fBrand")}</span><select name="brandSel">${opt("Toyota", "Toyota", isT ? "Toyota" : "")}${opt("__other", t("otherBrand"), isT ? "" : "__other")}</select></label>
      ${isT ? `<label class="f sel"><span>${t("fModel")}</span><select name="model">${models}</select></label>` : `<label class="f"><span>${t("fBrand")}</span><input name="brand" value="${esc(c.brand || "")}" placeholder="Honda, Proton…"></label>`}</div>
    ${isT ? `<label class="f sel"><span>${t("fVariant")}</span><select name="variant">${grades}</select></label>
      <label class="f ${colours.length ? "sel" : ""}"><span>${t("fColour")}</span>${colours.length ? `<select name="colour">${opt("", t("optional"), c.colour || "")}${colours.map(x => opt(x[0], x[0], c.colour)).join("")}${c.colour && !colours.some(x => x[0] === c.colour) ? opt(c.colour, c.colour, c.colour) : ""}</select>` : `<input name="colour" placeholder="${t("optional")}" value="${esc(c.colour || "")}">`}</label>
      ${colours.length ? `<div class="cchips">${colours.map(x => `<button type="button" class="cchip ${x[0] === c.colour ? "on" : ""}" data-colour="${esc(x[0])}"><span class="sw" style="background:${esc(x[1])}"></span>${esc(x[0])}</button>`).join("")}</div>` : ""}`
    : `<div class="f2"><label class="f"><span>${t("fModel")}</span><input name="model" value="${esc(c.model || "")}"></label><label class="f"><span>${t("fVariant")}</span><input name="variant" value="${esc(c.variant || "")}" placeholder="${t("optional")}"></label></div>
      <label class="f"><span>${t("fColour")}</span><input name="colour" placeholder="${t("optional")}" value="${esc(c.colour || "")}"></label>`}
    <label class="f"><span>${t("fPlate")}</span><input name="plate" placeholder="${t("optional")}" value="${esc(c.plate || "")}" autocapitalize="characters"></label>
  </div>
  <div class="sec">${t("secSale")}</div>
  <div class="fg">
    <div class="f2"><label class="f sel"><span>${t("fStatus")}</span><select name="status">${STATUS.map(s => opt(s.k, L(s), c.status)).join("")}</select></label>
      <label class="f sel"><span>${t("fSource")}</span><select name="source">${opt("", t("choose"), c.source || "")}${SOURCES.map(s => opt(s[0], SET.lang === "en" ? s[2] : s[1], c.source)).join("")}</select></label></div>
    <label class="f"><span>${t("fNext")}</span><input name="followUp" type="date" value="${esc(c.followUp || "")}"></label>
  </div>
  <div class="sec">${t("fPay")}</div>
  <div class="fg">
    <div class="cchips"><button type="button" class="cchip ${c.payment !== "cash" ? "on" : ""}" data-pay="loan">${t("loan")}</button><button type="button" class="cchip ${c.payment === "cash" ? "on" : ""}" data-pay="cash">${t("cash")}</button></div>
    ${c.payment !== "cash" ? `<div class="f" style="padding-bottom:0"><span>${t("fBanks")}</span></div>
    ${BANK_GROUPS.map(g => `<div class="mut" style="padding:8px 14px 0;font-size:12px">${L(g)}</div><div class="cchips" style="padding-top:6px">${g.list.map(b => `<button type="button" class="cchip ${(c.banks || []).includes(b) ? "on" : ""}" data-bank="${esc(b)}">${esc(b)}</button>`).join("")}</div>`).join("")}
    <div class="f2"><label class="f sel"><span>${t("fApproved")}</span><select name="bankApproved">${opt("", t("notFilled"), c.bankApproved || "")}${BANK_GROUPS.map(g => `<optgroup label="${esc(L(g))}">${g.list.map(b => opt(b, b, c.bankApproved)).join("")}</optgroup>`).join("")}${c.bankApproved && !BANKS.includes(c.bankApproved) ? opt(c.bankApproved, c.bankApproved, c.bankApproved) : ""}</select></label>
      <label class="f"><span>${t("fBanker")}</span><input name="banker" placeholder="${t("optional")}" value="${esc(c.banker || "")}"></label></div>
    <label class="f"><span>${t("fSubmit")}</span><input name="submitDate" type="date" value="${esc(c.submitDate || "")}"></label>` : ""}
    <label class="f"><span>${t("fRegister")}</span><input name="registerDate" type="date" value="${esc(c.registerDate || "")}"></label>
    <label class="f"><span>${t("fNotes")}</span><textarea name="notes" placeholder="${t("notesPh")}">${esc(c.notes || "")}</textarea></label>
  </div>
  <button class="btn" data-saveform>${t("save")}</button>
  ${SHEET.id ? `<button class="btn danger" data-delete="${SHEET.id}">${t("del")}</button>` : ""}`;
}
function readForm() {
  const c = SHEET.c, f = $("#sheetBody");
  f.querySelectorAll("input[name],select[name],textarea[name]").forEach(el => {
    const n = el.name;
    if (n === "brandSel") { c.brand = el.value === "Toyota" ? "Toyota" : (c.brand && c.brand !== "Toyota" ? c.brand : ""); return; }
    if (n === "ic") {
      const d = el.value.replace(/\D/g, "");
      if (d.length === 12) {
        const yy = +d.slice(0, 2), cy = new Date().getFullYear() % 100, y = (yy > cy ? 1900 : 2000) + yy;
        c.icDob = `${y}-${d.slice(2, 4)}-${d.slice(4, 6)}`; c.icLast4 = d.slice(8);
      }
      return;
    }
    c[n] = n === "name" ? properCase(el.value) : el.value.trim();
  });
}
function rerenderForm() {
  const top = $("#sheetBody").scrollTop;
  $("#sheetBody").innerHTML = formHTML(SHEET.c);
  $("#sheetBody").scrollTop = top;
}
function saveForm() {
  if (!SHEET || SHEET.mode !== "form") return;
  readForm();
  const c = SHEET.c;
  if (!c.name) { toast(t("needName")); return; }
  const now = new Date().toISOString();
  if (SHEET.id) {
    const i = DB.customers.findIndex(x => x.id === SHEET.id), old = DB.customers[i];
    if (old.status !== c.status) { log(c, t("logStatus", { s: L(stat(c.status)) })); markDelivered(c); }
    c.updatedAt = now; DB.customers[i] = c;
  } else {
    markDelivered(c); c.id = uid(); c.createdAt = now; c.updatedAt = now; log(c, t("logCreated")); DB.customers.push(c);
  }
  saveDB(); toast(t("saved")); openDetail(c.id);
}

/* ---------- Sync Google Drive ---------- */
let syncTimer = null, syncing = false, syncState = "";
function scheduleSync() { if (!SET.driveOn) return; clearTimeout(syncTimer); syncTimer = setTimeout(() => syncNow(false), 2500); }
function merge(a, b) {
  const m = new Map();
  [...(a || []), ...(b || [])].forEach(c => { const o = m.get(c.id); if (!o || (c.updatedAt || "") > (o.updatedAt || "")) m.set(c.id, c); });
  return [...m.values()];
}
function updateSyncDot() {
  const d = $("#syncDot"); if (!d) return;
  d.className = "sync-dot " + (!SET.driveOn ? "" : syncState === "busy" ? "busy" : syncState === "err" ? "err" : Drive.hasToken() ? "on" : "");
  d.title = !SET.driveOn ? t("driveOff") : syncState === "err" ? t("syncErr") : t("driveOn");
}
async function syncNow(interactive, quiet) {
  if (syncing) return; syncing = true; syncState = "busy"; updateSyncDot();
  try {
    if (!Drive.hasToken()) { if (!interactive) throw new Error("NEED_SIGNIN"); await Drive.getToken(true); }
    let fileId = SET.driveFileId, remote = null;
    if (fileId) { try { remote = await Drive.read(fileId); } catch (e) { if (/404/.test(e.message)) fileId = ""; else throw e; } }
    if (!fileId) { const f = await Drive.findFile(); if (f) { fileId = f.id; remote = await Drive.read(fileId); } }
    if (remote && Array.isArray(remote.customers)) DB.customers = merge(DB.customers, remote.customers);
    const payload = { app: "Follow Up Cust", version: 1, updatedAt: new Date().toISOString(), customers: DB.customers };
    if (fileId) await Drive.update(fileId, payload); else fileId = (await Drive.create(payload)).id;
    SET.driveFileId = fileId; SET.lastSync = new Date().toISOString();
    if (!SET.driveEmail) SET.driveEmail = await Drive.email();
    saveSet(); saveDB(false); syncState = "";
    if (interactive && !quiet) toast(t("syncOk"));
  } catch (e) {
    syncState = e.message === "NEED_SIGNIN" ? "" : "err";
    if (interactive) toast(e.message === "NO_CLIENT_ID" ? t("noClientId") : t("syncErr") + e.message);
  } finally { syncing = false; if (!SHEET) render(); else updateSyncDot(); }
}
async function signIn() {
  SET.driveOn = true; saveSet();
  await syncNow(true);
  if (!Drive.hasToken()) { SET.driveOn = false; saveSet(); render(); }
  else { SET.driveEmail = await Drive.email(); saveSet(); render(); }
}

/* ---------- Eksport / import ---------- */
function download(name, text, type) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function exportCSV() {
  const cols = [["name", t("fName")], ["phone", t("fPhone")], ["status", t("fStatus")], ["brand", t("fBrand")], ["model", t("fModel")], ["variant", t("fVariant")], ["colour", t("fColour")], ["plate", t("fPlate")], ["source", t("fSource")], ["followUp", t("fNext")], ["payment", t("fPay")], ["banks", t("fBanks")], ["bankApproved", t("fApproved")], ["banker", t("fBanker")], ["submitDate", t("fSubmit")], ["registerDate", t("fRegister")], ["job", t("fJob")], ["docs", t("docs")], ["notes", t("fNotes")], ["createdAt", t("created")]];
  const val = (c, k) => k === "status" ? L(stat(c.status)) : k === "source" ? srcName(c.source) : k === "job" ? L(jobOf(c.job)) : k === "banks" ? (c.banks || []).join(" / ") : k === "payment" ? (c.payment === "cash" ? t("cash") : t("loan")) : k === "docs" ? (c.job ? docCount(c).done + "/" + docCount(c).total : "") : k === "createdAt" ? (c.createdAt || "").slice(0, 10) : k === "brand" ? (c.brand || "Toyota") : (c[k] || "");
  const q = s => `"${String(s).replace(/"/g, '""')}"`;
  const csv = "﻿" + [cols.map(c => q(c[1])).join(","), ...live().map(c => cols.map(([k]) => q(val(c, k))).join(","))].join("\r\n");
  download(`Data Follow Up Customer ${todayISO()}.csv`, csv, "text/csv");
}
function exportJSON() { download(`Data Follow Up Customer ${todayISO()}.json`, JSON.stringify({ app: "Follow Up Cust", version: 1, customers: DB.customers }, null, 1), "application/json"); }
function importJSON(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const j = JSON.parse(r.result), arr = Array.isArray(j) ? j : j.customers;
      if (!Array.isArray(arr)) throw new Error("format");
      const before = live().length; DB.customers = merge(DB.customers, arr.filter(c => c && c.id)); saveDB();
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
  if (d.status && SHEET && SHEET.mode === "detail") {
    const c = DB.customers.find(x => x.id === SHEET.id); if (c.status !== d.status) { c.status = d.status; log(c, t("logStatus", { s: L(stat(c.status)) })); markDelivered(c); touch(c); saveDB(); }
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
    if (d.delete) {
      if (!confirm(t("delAsk"))) return;
      const c = DB.customers.find(x => x.id === d.delete);
      Object.keys(c).forEach(k => { if (!["id", "createdAt"].includes(k)) delete c[k]; });
      c.deleted = true; touch(c); saveDB(); toast(t("deleted")); return closeSheet();
    }
  }
  if (d.set) { SET[d.set] = d.val; saveSet(); return render(); }
  if (d.signin !== undefined) return signIn();
  if (d.sync !== undefined || d.reconnect !== undefined) return syncNow(true);
  if (d.signout !== undefined) { Drive.signOut(); SET.driveOn = false; SET.driveFileId = ""; SET.driveEmail = ""; SET.lastSync = ""; saveSet(); return render(); }
  if (d.csv !== undefined) return exportCSV();
  if (d.json !== undefined) return exportJSON();
  if (d.cars !== undefined) return refreshCars(true);
});
document.addEventListener("change", e => {
  const el = e.target;
  if (el.id === "imp" && el.files[0]) return importJSON(el.files[0]);
  if (el.id === "saName") { SET.name = el.value.trim(); saveSet(); return; }
  if (SHEET && SHEET.mode === "form" && el.name === "name") { el.value = properCase(el.value); return; }
  if (el.id === "saTarget") { SET.target = Math.max(1, +el.value || 6); saveSet(); return; }
  if (SHEET && SHEET.mode === "form" && ["brandSel", "model", "variant", "payment", "colour"].includes(el.name)) {
    readForm();
    const c = SHEET.c;
    if (el.name === "brandSel" && el.value === "Toyota") { c.brand = "Toyota"; if (!CARS.some(x => x.name === c.model) && CARS[0]) { c.model = CARS[0].name; c.variant = CARS[0].grades[0].name; c.colour = ""; } }
    if (el.name === "brandSel" && el.value !== "Toyota") { c.brand = ""; c.model = ""; c.variant = ""; c.colour = ""; }
    if (el.name === "model") { const m = CARS.find(x => x.name === c.model); c.variant = m ? m.grades[0].name : ""; c.colour = ""; }
    if (el.name === "variant") { const { g } = carOpts(c); if (g && !g.colours.some(x => x[0] === c.colour)) c.colour = ""; }
    rerenderForm();
  }
});
document.addEventListener("input", e => {
  if (e.target.id === "q") { QUERY = e.target.value; const pos = e.target.selectionStart; render(); const q = $("#q"); q.focus(); q.setSelectionRange(pos, pos); }
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && SHEET) closeSheet(); });
matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => SET.theme === "auto" && applyTheme());
// Sync antara phone/tablet: tarik data terkini dari Drive bila app dibuka semula dan setiap minit.
const autoPull = () => { if (SET.driveOn && Drive.hasToken() && !document.hidden && !syncing) syncNow(false); };
document.addEventListener("visibilitychange", autoPull);
setInterval(autoPull, 60000);

/* ---------- Mula ---------- */
const h = location.hash.slice(1);
if (["home", "customers", "followup", "more"].includes(h)) TAB = h;
if (!SET._langSet) { SET.lang = (navigator.language || "").toLowerCase().startsWith("ms") ? "ms" : SET.lang; SET._langSet = true; saveSet(); }
render();
if (!CARS_META || CARS_META < todayISO()) refreshCars(false).then(() => { if (!SHEET) render(); });
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
})();
