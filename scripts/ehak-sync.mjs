// Salin kod surat e-Hak (buildPdf, fileName, summary) + fon dari app e-Hak SECARA TEPAT supaya output PDF 100% sama.
// Jalankan semula setiap kali app e-Hak berubah:  node scripts/ehak-sync.mjs ["D:/Claude File/e-Hak"]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execSync } from 'node:child_process';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = process.argv[2] || 'D:/Claude File/e-Hak';
const app = fs.readFileSync(path.join(src, 'app.js'), 'utf8').replace(/\r\n/g, '\n');
const cut = (from, to) => {
  const a = app.indexOf(from), b = app.indexOf(to, a + 1);
  if (a < 0 || b < 0) throw new Error('Penanda tiada dalam e-Hak app.js: ' + (a < 0 ? from : to));
  return app.slice(a, b);
};
const parts = [
  cut('  var LONG_MONTHS', '\n  /* ---------- storage'),
  cut('  /* ---------- PDF (A4 portrait', '  function makeFile()'),
  cut('  function summary(d) {', '  function openSheet()')
];
const rev = (() => { try { return 'e-Hak commit ' + execSync('git rev-parse --short HEAD', { cwd: src }).toString().trim(); } catch (e) { return ''; } })();
const out = `/* e-Hak letter PDF: DISALIN TEPAT dari app e-Hak (mohdridzuan87/e-Hak app.js) oleh scripts/ehak-sync.mjs. Jangan ubah dengan tangan.
   Disalin: ${new Date().toISOString().slice(0, 10)} ${rev} */
(function () {
  "use strict";
${parts.join('\n')}
  window.EHAK = { buildPdf: buildPdf, fileName: fileName, summary: summary };
})();
`;
fs.mkdirSync(path.join(root, 'ehak'), { recursive: true });
fs.writeFileSync(path.join(root, 'ehak', 'ehak-pdf.js'), out);
for (const f of ['inter-pdf.js', 'signature-pdf.js', 'INTER-LICENSE.txt', 'SIGNATURE-OFL.txt']) fs.copyFileSync(path.join(src, 'vendor', f), path.join(root, 'ehak', f));
fs.copyFileSync(path.join(src, 'vendor', 'jspdf.umd.min.js'), path.join(root, 'jspdf.umd.min.js')); // jsPDF sama (dikongsi dengan PDF customer)
console.log('ehak/ehak-pdf.js', out.length, 'aksara; fon disalin');
