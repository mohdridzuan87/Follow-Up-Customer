// Semakan parseVoc (OCR V.O.C -> medan) dengan teks sampel REKAAN. Jalankan: node scripts/test-voc-parse.mjs
// Tiada data customer atau imej sijil sebenar dalam fail ini.
import fs from "fs";
const src = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8");
const a = src.indexOf("function parseVoc"), b = src.indexOf("const vocFull");
const properCase = v => String(v || "").trim().replace(/\s+/g, " ").toLowerCase().split(" ").map(w => w.replace(/(^|[-(\/.])(\p{L})/gu, (m, p, ch) => p + ch.toUpperCase())).join(" ");
const H = new Function("properCase", src.slice(a, b) + "; return { parseVoc, vocConsensus, vocZoomMerge, vinFix, plateFix, icFix, dateFix };")(properCase);
const { parseVoc, vocConsensus, vocZoomMerge, vinFix, plateFix, icFix, dateFix } = H;
const va = src.indexOf("function voteVoc"), vb = src.indexOf("// Model dari V.O.C");
const voteVoc = new Function(src.slice(va, vb) + "; return voteVoc;")();

const base = [
  "No. Pendaftaran : VAA1234", "No. ID : 900101145678", "Nama Pemunya Berdaftar : AHMAD BIN ALI",
  "Alamat : NO 1 JALAN CONTOH", ": 50000 KUALA LUMPUR",
];
const doc = (chas, model) => [...base, "No. Chasis / No. Enjin : " + chas, "Buatan / Nama Model : " + model, "Tarikh Pendaftaran : 26/11/2024"].join("\n");

let fail = 0;
const eq = (label, got, want) => { const ok = got === want; if (!ok) fail++; console.log((ok ? "OK   " : "GAGAL") + "  " + label + "  =>  " + JSON.stringify(got) + (ok ? "" : "  (jangkaan " + JSON.stringify(want) + ")")); };

const CH = "PN1BF8CY902046762", EN = "2NR0R63899";
eq("chasis betul kekal PN", parseVoc(doc(CH + " / " + EN, "TOYOTA / VIOS 1.5G A/T")).chassis, CH);
eq("chasis PH -> PN", parseVoc(doc("PH1BF8CY902046762 / " + EN, "TOYOTA / VIOS 1.5G A/T")).chassis, CH);
eq("chasis PHI (I jadi 1) -> PN1", parseVoc(doc("PHIBF8CY902046762 / " + EN, "TOYOTA / VIOS 1.5G A/T")).chassis, CH);
eq("enjin dipisah betul", parseVoc(doc("PH1BF8CY902046762 / " + EN, "TOYOTA / VIOS 1.5G A/T")).engine, EN);
eq("chasis O -> 0 dan PH -> PN", parseVoc(doc("PH1BF8CYO02046762 / " + EN, "TOYOTA / VIOS 1.5G A/T")).chassis, "PN1BF8CY002046762");
eq("model penuh Corolla Cross", parseVoc(doc(CH + " / " + EN, "TOYOTA / COROLLA CROSS 1.8 HEV A/T")).modelRaw, "COROLLA CROSS 1.8 HEV A/T");
eq("jenama dipisah", parseVoc(doc(CH + " / " + EN, "TOYOTA / COROLLA CROSS 1.8 HEV A/T")).brandRaw, "TOYOTA");
eq("tanpa '/' jenama: A/T tidak dipecah", parseVoc(doc(CH + " / " + EN, "TOYOTA COROLLA CROSS 1.8 HEV A/T")).modelRaw, "COROLLA CROSS 1.8 HEV A/T");
eq("OCR 'HEY' -> HEV", parseVoc(doc(CH + " / " + EN, "TOYOTA / COROLLA CROSS 1.8 HEY A/T")).modelRaw, "COROLLA CROSS 1.8 HEV A/T");
eq("sampah selepas A/T dibuang", parseVoc(doc(CH + " / " + EN, "TOYOTA / COROLLA CROSS 1.8 HEV A/T ~ _ xx")).modelRaw, "COROLLA CROSS 1.8 HEV A/T");
eq("A|T (/ dibaca |) kekal A/T", parseVoc(doc(CH + " / " + EN, "TOYOTA / COROLLA CROSS 1.8 HEV A|T")).modelRaw, "COROLLA CROSS 1.8 HEV A/T");
eq("A\\T (/ dibaca \\) kekal A/T", parseVoc(doc(CH + " / " + EN, "TOYOTA / COROLLA CROSS 1.8 HEV A\\T")).modelRaw, "COROLLA CROSS 1.8 HEV A/T");
eq("HE\\ -> HEV", parseVoc(doc(CH + " / " + EN, "TOYOTA / COROLLA CROSS 1.8 HE\\ A/T")).modelRaw, "COROLLA CROSS 1.8 HEV A/T");
eq("M/T", parseVoc(doc(CH + " / " + EN, "TOYOTA / HILUX 2.4 M/T")).modelRaw, "HILUX 2.4 M/T");
eq("CVT", parseVoc(doc(CH + " / " + EN, "TOYOTA / VIOS 1.5G CVT")).modelRaw, "VIOS 1.5G CVT");
// Undian: chasis dengan huruf di tempat digit semak (aksara ke-9) kalah walaupun undian sama
eq("undi chasis: digit semak menang seri", voteVoc([{ chassis: "PN1ZXAAGE00123456" }, { chassis: "PN1ZXAAG600123456" }]).chassis, "PN1ZXAAG600123456");
eq("undi chasis: digit semak menang walau kurang undi", voteVoc([{ chassis: "PN1ZXAAGE00123456" }, { chassis: "PN1ZXAAGE00123456" }, { chassis: "PN1ZXAAG600123456" }]).chassis, "PN1ZXAAG600123456");
eq("undi chasis: sama sah, ikut bilangan undi", voteVoc([{ chassis: "PN1ZXAAG600123456" }, { chassis: "PN1ZXAAG600123457" }, { chassis: "PN1ZXAAG600123457" }]).chassis, "PN1ZXAAG600123457");
// Enjin: label "Chasis" bukan nombor enjin; mesti ada digit
eq("enjin bukan perkataan label", parseVoc(["No. Chasis/No. Enjin : PN1ZXAAG600123456 / 2ZRZ111222", "x"].map(l => "\u00a9 Mo. " + l).join("\n")).engine, "2ZRZ111222");
// Zum: konsensus aksara demi aksara + pengesahan format
eq("konsensus: aksara rawak salah diundi keluar", vocConsensus(["PN1ZXAAG600123456", "PN1ZXAAGG00123456", "PH1ZXAAG600123456", "PN1ZXAAG600123456", "PNTZXAAG600123456"]), "PN1ZXAAG600123456");
eq("konsensus: panjang paling biasa dipilih", vocConsensus(["VAB1234", "VAB12345", "VAB1234", "VOB1234"]), "VAB1234");
eq("vinFix: O/Q/I dibetulkan", vinFix("PN1ZXAAGO00I23456"), "PN1ZXAAG000123456");
eq("vinFix: bukan 17 aksara ditolak", vinFix("PN1ZXAAG6001234"), "");
eq("plat: O ialah Q (VOE -> VQE)", plateFix("VOB1234"), "VQB1234");
eq("plat: O dalam nombor jadi 0", plateFix("VAB12O4"), "VAB1204");
eq("plat: tidak sah ditolak", plateFix("12345"), "");
eq("IC: bulan mustahil ditolak", icFix("900001145678"), "");
eq("IC: sah diterima", icFix("900101145678"), "900101145678");
eq("tarikh: DD/MM/YYYY -> ISO", dateFix("23/12/2025"), "2025-12-23");
eq("tarikh: sampah selepas tahun diabaikan", dateFix("23/12/2005x"), "2005-12-23");
const zm = vocZoomMerge({ chassis: "PN1ZXAAG600123456/2ZRZ111222", reg: "VOB1234", ic: "900101145678", date: "23/12/2025", name: "AHMAD BIN ALI" }, { name: "Ahmad Bin Ali" });
eq("gabung zum: chasis+enjin dipecah", zm.chassis + " " + zm.engine, "PN1ZXAAG600123456 2ZRZ111222");
eq("gabung zum: plat/IC/tarikh", zm.reg + " " + zm.ic + " " + zm.date, "VQB1234 900101145678 2025-12-23");
eq("gabung zum: potongan nama salah tidak ganti nama penuh", vocZoomMerge({ name: "ALI" }, { name: "Ahmad Bin Ali" }).name, undefined);
eq("gabung zum: model dipulihkan bila A/T hilang", vocZoomMerge({ model: "COROLLA CROSS 1.8 HEV A/T" }, { modelRaw: "COROLLA CROSS 1.8 HE" }).modelRaw, "COROLLA CROSS 1.8 HEV A/T");
eq("gabung zum: model sedia ada ada A/T tidak diganti", vocZoomMerge({ model: "COROLLA CROSS 1.8 HEV A/T" }, { modelRaw: "VIOS 1.5G A/T" }).modelRaw, undefined);
eq("gabung zum: nama bersih dari simbol depan", vocZoomMerge({ name: "- AHMAD BIN ALI" }, { name: "Ahmad Bin Ali" }).name, "Ahmad Bin Ali");
console.log(fail ? "\n" + fail + " GAGAL" : "\nSemua lulus");
process.exit(fail ? 1 : 0);
