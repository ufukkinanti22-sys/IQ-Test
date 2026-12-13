#!/usr/bin/env node
/* Rekap banyak berkas sesi (JSON) menjadi tabel untuk analisis.
 *
 *   node asesmen/tools/rekap.js data/*.json --keluar rekap/
 *   node asesmen/tools/rekap.js folder-data/ --sertakan-uji
 *
 * Keluaran:
 *   ringkasan.csv  satu baris per sesi × subtes (skor mentah deskriptif, sama dengan halaman laporan)
 *   butir.csv      satu baris per sesi × butir/percobaan: bahan analisis butir (Tahap 5)
 *   faktor.csv     satu baris per faktor pembatas per sesi
 * Sesi mode uji sistem dilewati kecuali --sertakan-uji.
 * Alat ini tidak menghitung norma, skor standar, atau statistik antarpeserta.
 */
"use strict";
const vm = require("vm"), fs = require("fs"), path = require("path");
const R = path.join(__dirname, "..");
const ctx = { console };
ctx.globalThis = ctx;
vm.createContext(ctx);
for (const f of ["lib/kubus.js", "lib/gambar.js", "lib/matriks.js", "bank/verbal.js", "bank/penalaran.js", "bank/spasial.js", "bank/memori.js", "bank/kecepatan.js", "lib/skor.js"])
  vm.runInContext(fs.readFileSync(path.join(R, f), "utf8"), ctx);
const { bank, skor } = ctx.AKD;

const args = process.argv.slice(2);
const opsi = { keluar: ".", uji: false };
const masukan = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--keluar") opsi.keluar = args[++i];
  else if (args[i] === "--sertakan-uji") opsi.uji = true;
  else masukan.push(args[i]);
}
if (!masukan.length) { console.error("Pakai: node asesmen/tools/rekap.js <berkas.json|folder>... [--keluar DIR] [--sertakan-uji]"); process.exit(2); }

const berkas = masukan.flatMap((m) => (fs.statSync(m).isDirectory() ? fs.readdirSync(m).filter((f) => f.endsWith(".json")).map((f) => path.join(m, f)) : [m]));
const ringkas = [], butir = [], faktor = [];
const dilewati = [], dilihat = new Set();
for (const f of berkas) {
  let S;
  try { S = JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { dilewati.push(`${f}: bukan JSON`); continue; }
  if (!S || !S.idSesi || !S.hasil) { dilewati.push(`${f}: bukan data sesi`); continue; }
  if (S.mode === "uji-sistem" && !opsi.uji) { dilewati.push(`${f}: mode uji sistem`); continue; }
  if (dilihat.has(S.idSesi)) { dilewati.push(`${f}: ID sesi ganda ${S.idSesi}`); continue; }
  dilihat.add(S.idSesi);
  const L = skor.nilai(S, bank);
  ringkas.push(...skor.barisRingkas(L));
  for (const x of L.faktor) faktor.push({ id_sesi: S.idSesi, tingkat: x.tingkat, faktor: x.teks });
  const akhirV3 = S.penilaianV3?.akhir || {};
  for (const [kode, h] of Object.entries(S.hasil)) {
    for (const r of h.respons || []) {
      butir.push({
        id_sesi: S.idSesi, mode: S.mode, bentuk: S.bentuk, perangkat: S.perangkat?.jenis || "", subtes: kode, status_subtes: h.status,
        urutan: r.urutan, id_butir: r.id, jangkar: r.jangkar === undefined ? "" : r.jangkar ? 1 : 0,
        jawaban: r.jawaban ?? "", benar: kode === "V3" ? "" : r.benar === true ? 1 : r.jawaban === null || r.jawaban === "" ? "" : 0,
        skor_v3: kode === "V3" ? akhirV3[r.id] ?? "" : "", kredit_huruf_m3: kode === "M3" ? r.hurufPosisiBenar / r.panjang : "",
        pengecoh: r.pengecoh ?? "", waktu_ms: r.waktuMs === undefined ? "" : Math.round(r.waktuMs), terganggu: r.terganggu ? 1 : "",
      });
    }
  }
}
fs.mkdirSync(opsi.keluar, { recursive: true });
const tulis = (nama, rows) => { fs.writeFileSync(path.join(opsi.keluar, nama), skor.keCSV(rows) + "\n"); };
tulis("ringkasan.csv", ringkas);
tulis("butir.csv", butir);
tulis("faktor.csv", faktor.length ? faktor : [{ id_sesi: "", tingkat: "", faktor: "" }]);
console.log(`${dilihat.size} sesi diolah → ${path.resolve(opsi.keluar)} (ringkasan.csv ${ringkas.length} baris, butir.csv ${butir.length} baris, faktor.csv ${faktor.length} baris).`);
console.log("Catatan: butir kosong ditulis sebagai sel kosong pada kolom 'benar' agar dapat dibedakan dari jawaban salah (0).");
for (const d of dilewati) console.log(`  dilewati: ${d}`);
