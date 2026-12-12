#!/usr/bin/env node
/* Menjalankan pemeriksaan otomatis atas seluruh bank butir.
 * Jalankan: node asesmen/tools/periksa.js        (keluar dengan kode 1 bila ada masalah)
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const FILES = ["lib/kubus.js", "lib/gambar.js", "lib/matriks.js", "lib/periksa.js",
  "bank/verbal.js", "bank/penalaran.js", "bank/spasial.js", "bank/memori.js", "bank/kecepatan.js"];
const ctx = { console };
ctx.globalThis = ctx;
vm.createContext(ctx);
for (const f of FILES) vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx, { filename: f });

const { hasil, catatan } = ctx.AKD.periksa.runAll(ctx.AKD.bank);
let bad = 0, total = 0;
for (const [kode, items] of Object.entries(hasil)) {
  const entries = Object.entries(items);
  const fails = entries.filter(([, r]) => !r.ok);
  total += entries.length; bad += fails.length;
  console.log(`${fails.length ? "✗" : "✓"} ${kode}: ${entries.length - fails.length}/${entries.length} lolos`);
  for (const [id, r] of fails) console.log(`    ${id}: ${r.issues.join("; ")}`);
}
console.log("\nRingkasan:");
catatan.forEach((c) => console.log(`  - ${c}`));
console.log(`\n${total - bad}/${total} pemeriksaan lolos.`);
process.exit(bad ? 1 : 0);
