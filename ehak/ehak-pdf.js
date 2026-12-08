/* e-Hak letter PDF: DISALIN TEPAT dari app e-Hak (mohdridzuan87/e-Hak app.js) oleh scripts/ehak-sync.mjs. Jangan ubah dengan tangan.
   Disalin: 2026-12-08 e-Hak commit 1f378c7 */
(function () {
  "use strict";
  var LONG_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  /* "2026-12-03" -> "3 December 2026" */
  function fmtLongDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ""); if (!m) return "";
    return parseInt(m[3], 10) + " " + LONG_MONTHS[parseInt(m[2], 10) - 1] + " " + m[1];
  }

  /* ---------- PDF (A4 portrait, laid out like the original letter) ---------- */
  function buildPdf(d) {
    var doc = new window.jspdf.jsPDF({ unit: "mm", format: "a4" });
    var F = "helvetica";
    if (window.INTER_PDF) {
      [["Regular", "normal"], ["Bold", "bold"], ["Italic", "italic"]].forEach(function (s) {
        doc.addFileToVFS("Inter-" + s[0] + ".ttf", window.INTER_PDF[s[0]]); doc.addFont("Inter-" + s[0] + ".ttf", "Inter", s[1]);
      });
      F = "Inter";
    }
    var SIG = false;
    if (window.SIGNATURE_PDF) {
      try { doc.addFileToVFS("MoonDance.ttf", window.SIGNATURE_PDF); doc.addFont("MoonDance.ttf", "Signature", "normal"); SIG = true; } catch (e) { SIG = false; }
    }
    var u = 210 / 1240;                               /* 1u = 1px of the original 1240px wide letter */
    var BODY = 9, INK = 20;
    doc.setTextColor(INK);
    function txt(s, x, y, o) {                        /* x,y in u; y is the vertical centre of the line */
      o = o || {};
      var size = o.size || BODY, maxW = o.maxW ? o.maxW * u : 0;
      doc.setFont(F, o.bold ? "bold" : "normal"); doc.setFontSize(size);
      while (maxW && size > 5 && doc.getTextWidth(s) > maxW) { size -= 0.25; doc.setFontSize(size); }
      doc.text(s, x * u, y * u, { baseline: "middle", align: o.align || "left" });
      return doc.getTextWidth(s);
    }
    var L = 107, VX = 294, LH = 26.7;

    txt("Date", L, 118); txt(":", 243, 118); txt(fmtLongDate(d.date), VX, 118);
    txt("To", L, 172); txt(":", 243, 172); txt(String(d.bank || ""), VX + 3, 172, { bold: true, maxW: 700 });
    String(d.bankaddr || "").split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 5)
      .forEach(function (s, i) { txt(s, VX + 3, 172 + LH * (i + 1), { maxW: 700 }); });
    txt("From", L, 334); txt(":", 243, 334);
    txt(String(d.co || ""), VX, 334, { bold: true, maxW: 760 });
    var lines = String(d.addr || "").split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 6);
    if (String(d.fax || "").trim()) lines = lines.slice(0, 5).concat(["Fax : " + String(d.fax).trim()]);
    lines.forEach(function (s, i) { txt(s, VX, 334 + LH * (i + 1), { maxW: 760 }); });

    txt("Dear Sir,", L, 524);
    var tw = txt("APPLICATION FORM FOR JPJ e-HAKMILIK", L, 577, { bold: true });
    doc.setDrawColor(INK); doc.setLineWidth(0.25); doc.line(L * u, 577 * u + 2.1, L * u + tw, 577 * u + 2.1);
    ["Kindly be informed that the following vehicle is ready for registration at", "JPJ and you may proceed to lodge your ownership claim through",
      "e-Hakmilik system.", "Details are as follow:-"].forEach(function (s, i) { txt(s, L, 631 + LH * i); });

    /* table */
    var X0 = 103, XM = 562, X1 = 1102, ys = [752, 806, 847, 900, 955, 1027, 1081, 1136, 1190, 1244];
    var labels = ["LOU Reference No.", "Date of LOU", "Name of Hirer", "NIRC/Passport/Company/BR No.", "Vehicle Make/Model", "Chassis No.", "Engine No.", "Registration No.", "Bank Ownership Claim No."];
    var vals = [d.lou, fmtLongDate(d.loud), d.hirer, d.nirc, null, d.chassis, d.engine, d.reg, d.claim];
    var cx = (XM + X1) / 2, cw = X1 - XM - 30;
    doc.setFillColor(230, 230, 230); doc.rect(565 * u, 955 * u, (1100 - 565) * u, (998 - 955) * u, "F");
    doc.setDrawColor(17); doc.setLineWidth(2 * u);
    doc.rect(X0 * u, ys[0] * u, (X1 - X0) * u, (ys[9] - ys[0]) * u, "S");
    for (var i = 1; i < 9; i++) doc.line(X0 * u, ys[i] * u, X1 * u, ys[i] * u);
    doc.line(XM * u, ys[0] * u, XM * u, ys[9] * u);
    labels.forEach(function (lb, i) {
      var mid = (ys[i] + ys[i + 1]) / 2;
      txt(lb, 107, mid);
      if (i === 4) {
        txt(String(d.model || ""), cx, 976, { align: "center", bold: true, size: 9.5, maxW: cw });
        txt("YEAR MAKE " + String(d.year || "").trim(), cx, 1012, { align: "center", bold: true, size: 9.5, maxW: cw });
      } else {
        /* every filled-in value in the table is bold, like Chassis / Engine */
        txt(String(vals[i] || ""), cx, mid, { align: "center", bold: true, size: 9.5, maxW: cw });
      }
    });

    txt("Thank you.", L, 1283);
    var cname = String(d.confirm || "").replace(/\s+/g, " ").trim();
    if (!cname) txt("Confirmed by : -", L, 1337);
    else {
      var lw = txt("Confirmed by :", L, 1337);
      var sx = L * u + lw + 3;                                  /* mm, just after the label */
      if (SIG) {
        var ssz = BODY * 1.73, smax = 1100 * u - sx;           /* about 15.5 pt (Moon Dance has a low x-height); only shrinks if the name is too long */
        doc.setFont("Signature", "normal"); doc.setFontSize(ssz);
        while (ssz > 5 && doc.getTextWidth(cname) > smax) { ssz -= 0.25; doc.setFontSize(ssz); }
        doc.text(cname, sx, 1337 * u, { baseline: "middle" });
      } else {
        txt(cname, (sx / u), 1337, { italic: true, bold: true, maxW: 700 });
      }
    }
    txt(String(d.co || ""), L, 1444, { bold: true, maxW: 900 });
    txt("Dealer's stamp & Signature", L, 1472);
    return doc;
  }
  function fileName(d) {
    var s = (d.hirer || d.chassis || "form").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "");
    return "e-Hakmilik_" + s + ".pdf";
  }

  function summary(d) {
    return ["*APPLICATION FORM FOR JPJ e-HAKMILIK*", "Hirer: " + (d.hirer || "-"), "NIRC: " + (d.nirc || "-"), "Vehicle: " + (d.model || "-") + " (" + (d.year || "-") + ")",
      "Chassis: " + (d.chassis || "-"), "Engine: " + (d.engine || "-"), "", d.co || ""].join("\n");
  }

  window.EHAK = { buildPdf: buildPdf, fileName: fileName, summary: summary };
})();
