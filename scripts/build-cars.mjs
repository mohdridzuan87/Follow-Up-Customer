// Bina cars.js (model, varian, warna sahaja; tanpa harga) dari repo toyota-loan-calculator.
// Guna: node scripts/build-cars.mjs [folder data.js & colours.json]  (lalai: muat turun dari GitHub Pages)
import fs from 'node:fs';
import vm from 'node:vm';
const BASE = 'https://mohdridzuan87.github.io/toyota-loan-calculator/';
const dir = process.argv[2];
const get = async f => dir ? fs.readFileSync(`${dir}/${f}`, 'utf8') : (await (await fetch(BASE + f)).text());
const ctx = { window: {} };
vm.runInNewContext((await get('data.js')).replace(/^﻿/, ''), ctx);
const colours = JSON.parse((await get('colours.json')).replace(/^﻿/, '')).byGrade;
const alias = ctx.window.COLOUR_ALIAS || {};
const out = ctx.window.CARS.map(c => ({
  id: c.id, name: c.name, type: c.type,
  grades: c.grades.map(([g, fuel]) => ({
    name: g, fuel,
    colours: ((colours[g] || colours[alias[g]] || {}).colours || []).map(x => [x.name, x.hex])
  }))
}));
const js = `// Dijana dari toyota-loan-calculator (${new Date().toISOString().slice(0,10)}). Model, varian & warna sahaja.\nwindow.CARS_FALLBACK = ${JSON.stringify(out)};\n`;
fs.writeFileSync(new URL('../cars.js', import.meta.url), js);
console.log(out.length, 'model', out.reduce((a, c) => a + c.grades.length, 0), 'varian');
