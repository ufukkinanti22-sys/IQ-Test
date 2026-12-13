#!/usr/bin/env node
/* Uji alat analisis butir dengan data SIMULASI (model Rasch, parameter diketahui).
 * Ini menguji apakah alat menghitung dengan benar. Ini BUKAN hasil penelitian tentang butir asesmen:
 * tingkat kesulitan "sebenarnya" di sini dikarang untuk keperluan uji.
 *   node asesmen/tools/uji-analisis.js
 */
"use strict";
const vm = require("vm"), fs = require("fs"), path = require("path");
const { analisis, korelasi } = require("./analisis-butir.js");
const R = path.join(__dirname, "..");
const ctx = { console }; ctx.globalThis = ctx; vm.createContext(ctx);
for (const f of ["lib/kubus.js", "lib/gambar.js", "lib/matriks.js", "bank/verbal.js", "bank/penalaran.js", "bank/spasial.js", "bank/memori.js", "bank/kecepatan.js", "lib/bentuk.js"])
  vm.runInContext(fs.readFileSync(path.join(R, f), "utf8"), ctx);
const { bank, bentuk } = ctx.AKD;

let lulus = 0, gagal = 0;
const cek = (nama, ok, info = "") => { if (ok) lulus++; else { gagal++; console.log(`GAGAL: ${nama} ${info}`); } };

function mulberry32(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const acak = mulberry32(20261213);
const normal = () => { let u = 0, v = 0; while (!u) u = acak(); while (!v) v = acak(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const peringkat = (xs) => { const s = xs.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]); const r = Array(xs.length); s.forEach(([, i], k) => (r[i] = k)); return r; };
const spearman = (a, b) => korelasi(peringkat(a), peringkat(b));

const PG = ["V1", "V2", "P1", "P2", "P3", "S2"];
const B_EST = { M: -1.2, S: 0, T: 1.2 };
const bSejati = {};
for (const k of PG) for (const it of bank[k].butir) bSejati[it.id] = B_EST[it.est || "S"] + 0.6 * normal();
const SALAH_KUNCI = bank.P1.butir[10].id; // dalam simulasi, butir ini direkam dengan kunci keliru
const MATI = bank.V1.butir[3].id;          // dalam simulasi, pengecoh d4 butir ini tidak pernah dipilih

function buatData(nPeserta, mode = "simulasi") {
  const rows = [];
  for (let i = 0; i < nPeserta; i++) {
    const th = normal(), bt = i % 2 ? "B" : "A", id = `SIM-${mode}-${i}`;
    for (const k of PG) {
      bentuk.susun(bank, k, bt).forEach((e, u) => {
        const b = bSejati[e.item.id];
        const benar = acak() < 1 / (1 + Math.exp(-(th - b)));
        const nD = k === "P2" ? 2 : k === "S2" ? 3 : k === "P1" ? 5 : 4;
        let jaw = benar ? "K" : `d${1 + Math.floor(acak() * (e.item.id === MATI ? nD - 1 : nD))}`;
        let bnr = benar;
        // kunci keliru: peserta yang memilih d1 dicatat benar, yang memilih kunci dicatat salah
        if (e.item.id === SALAH_KUNCI) { bnr = jaw === "d1"; }
        rows.push({ id_sesi: id, mode, bentuk: bt, subtes: k, status_subtes: "selesai", urutan: String(u + 1), id_butir: e.item.id, jangkar: e.jangkar ? "1" : "0", jawaban: jaw, benar: bnr ? "1" : "0" });
      });
    }
    for (let t = 0; t < 24; t++) rows.push({ id_sesi: id, mode, bentuk: bt, subtes: "S1", status_subtes: "selesai", urutan: String(t + 1), id_butir: `S1-${t}`, jawaban: "x", benar: acak() < 1 / (1 + Math.exp(-(th + 0.5 - (t % 3) * 0.4))) ? "1" : "0" });
  }
  return rows;
}

/* 1. Sampel besar: alat memulihkan urutan kesulitan dan menandai butir bermasalah */
{
  const H = analisis(buatData(600), { minN: 30, simulasi: true });
  cek("label SIMULASI", H.LABEL === "SIMULASI" && H.hasilButir.every((r) => r.label === "SIMULASI"));
  for (const k of PG) for (const bt of ["A", "B"]) {
    const rs = H.hasilButir.filter((r) => r.subtes === k && r.bentuk === bt && r.id_butir !== SALAH_KUNCI);
    const rho = spearman(rs.map((r) => bSejati[r.id_butir]), rs.map((r) => 1 - r.p));
    cek(`${k}-${bt} urutan kesulitan pulih (rho>0,85)`, rho > 0.85, `rho=${rho.toFixed(3)}`);
    const rel = H.hasilRel.find((r) => r.subtes === k && r.bentuk === bt);
    cek(`${k}-${bt} KR-20 dalam (0,1)`, rel.koefisien > 0 && rel.koefisien < 1, JSON.stringify(rel));
    cek(`${k}-${bt} SEM ada`, rel.sem_sampel > 0);
  }
  const sk = H.hasilButir.filter((r) => r.id_butir === SALAH_KUNCI);
  cek("kunci keliru ditandai r_it negatif", sk.length && sk.every((r) => /r_it negatif/.test(r.tanda) && r.r_it < 0), JSON.stringify(sk.map((r) => [r.r_it, r.tanda])));
  cek("kunci keliru: pengecoh berkemampuan tinggi", sk.some((r) => /pengecoh K dipilih peserta dengan skor sisa lebih tinggi/.test(r.tanda)));
  const mati = H.hasilButir.filter((r) => r.id_butir === MATI);
  cek("pengecoh mati ditandai", mati.length && mati.every((r) => /pengecoh dipilih <5%/.test(r.tanda)), JSON.stringify(mati.map((r) => r.tanda)));
  const normalButir = H.hasilButir.filter((r) => r.id_butir !== SALAH_KUNCI);
  const negatifPalsu = normalButir.filter((r) => /r_it negatif/.test(r.tanda)).length;
  cek("hampir tidak ada r_it negatif palsu", negatifPalsu <= 1, String(negatifPalsu));
  const jk = H.hasilJangkar.filter((r) => r.selisih !== undefined && r.id_butir !== SALAH_KUNCI);
  const rataSelisih = jk.reduce((a, r) => a + Math.abs(r.selisih), 0) / jk.length;
  cek("jangkar setara antarbentuk acak", jk.length > 20 && rataSelisih < 0.06, `n=${jk.length} rata=${rataSelisih}`);
  const s1 = H.hasilRel.find((r) => r.subtes === "S1");
  cek("S1 belah dua dihitung", s1 && s1.koefisien > 0 && s1.koefisien < 1, JSON.stringify(s1));
}

/* 2. Sampel kecil: koefisien tidak dilaporkan */
{
  const H = analisis(buatData(20), { minN: 30, simulasi: true });
  cek("n kecil: KR-20 tidak dilaporkan", H.hasilRel.every((r) => r.koefisien === ""));
  cek("n kecil: butir dilabeli eksplorasi", H.hasilButir.every((r) => /eksplorasi/.test(r.tanda)));
}

/* 3. Penyaringan mode */
{
  const H1 = analisis(buatData(40, "simulasi"), { minN: 30, simulasi: false });
  cek("simulasi ditolak tanpa --simulasi", H1.hasilButir.length === 0 && H1.catatan.some((c) => /simulasi dibuang/.test(c)));
  const H2 = analisis(buatData(40, "uji-sistem"), { minN: 30, simulasi: true });
  cek("uji sistem selalu ditolak", H2.hasilButir.length === 0);
  const d = buatData(40);
  const berat = new Set(["SIM-simulasi-0", "SIM-simulasi-1"]);
  const H3 = analisis(d, { minN: 30, simulasi: true, faktorBerat: berat });
  cek("sesi faktor berat dikecualikan", H3.hasilRel.filter((r) => r.subtes === "V1").reduce((a, r) => a + r.n, 0) === 38);
}


/* 4. Nilai persis pada data kecil, dibandingkan dengan perhitungan terpisah */
{
  const pola = [[1, 1, 1, 1], [1, 1, 1, 0], [1, 1, 0, 0], [1, 0, 1, 0], [0, 1, 0, 0], [0, 0, 0, 0]];
  const rows = [];
  pola.forEach((xs, i) => xs.forEach((x, j) => rows.push({ id_sesi: `H${i}`, mode: "simulasi", bentuk: "A", subtes: "V1", status_subtes: "selesai", urutan: String(j + 1), id_butir: `I${j}`, jangkar: "0", jawaban: x ? "K" : "d1", benar: String(x) })));
  // S1: skor ganjil/genap per orang dibuat agar korelasinya dapat dihitung manual
  const s1 = [[6, 5], [5, 6], [4, 3], [2, 3], [1, 1], [3, 2]];
  s1.forEach(([g, e], i) => { for (let t = 0; t < 24; t++) { const ganjil = t % 2 === 0; const idx = Math.floor(t / 2); rows.push({ id_sesi: `H${i}`, mode: "simulasi", bentuk: "A", subtes: "S1", status_subtes: "selesai", urutan: String(t + 1), id_butir: `S${t}`, jawaban: "x", benar: (ganjil ? idx < g : idx < e) ? "1" : "0" }); } });
  const H = analisis(rows, { minN: 1, simulasi: true });
  const n = pola.length, k = 4;
  const tot = pola.map((r) => r.reduce((a, b) => a + b, 0));
  const pv = (xs) => { const m = xs.reduce((a, b) => a + b, 0) / xs.length; return xs.reduce((a, x) => a + (x - m) ** 2, 0) / xs.length; };
  const pr = (x, y) => { const mx = x.reduce((a, b) => a + b) / x.length, my = y.reduce((a, b) => a + b) / y.length; let a = 0, b = 0, c = 0; x.forEach((xi, i) => { a += (xi - mx) * (y[i] - my); b += (xi - mx) ** 2; c += (y[i] - my) ** 2; }); return a / Math.sqrt(b * c); };
  const sumVarItem = [0, 1, 2, 3].reduce((a, j) => a + pv(pola.map((r) => r[j])), 0);
  const kr20 = (k / (k - 1)) * (1 - sumVarItem / pv(tot));
  const rel = H.hasilRel.find((r) => r.subtes === "V1");
  cek("KR-20 persis", Math.abs(rel.koefisien - kr20) < 0.001, `${rel.koefisien} vs ${kr20}`);
  cek("SD skor persis (populasi)", Math.abs(rel.sd_skor - Math.sqrt(pv(tot))) < 0.001);
  for (let j = 0; j < k; j++) {
    const x = pola.map((r) => r[j]), sisa = tot.map((t, i) => t - x[i]);
    const row = H.hasilButir.find((r) => r.id_butir === `I${j}`);
    cek(`r_it terkoreksi persis I${j}`, Math.abs(row.r_it - pr(x, sisa)) < 0.001, `${row.r_it} vs ${pr(x, sisa)}`);
    cek(`p persis I${j}`, Math.abs(row.p - x.reduce((a, b) => a + b) / n) < 0.001);
  }
  // D: kelompok 27% dari 6 = 2 orang; atas = H0,H1 ; bawah = H5,H4
  const dI2 = H.hasilButir.find((r) => r.id_butir === "I2").D;
  cek("D persis", Math.abs(dI2 - (1 - 0)) < 0.001, String(dI2));
  const r = pr(s1.map((x) => x[0] / 12), s1.map((x) => x[1] / 12));
  const sb = H.hasilRel.find((x) => x.subtes === "S1");
  cek("Spearman–Brown persis", Math.abs(sb.koefisien - (2 * r) / (1 + r)) < 0.001, `${sb.koefisien} vs ${(2 * r) / (1 + r)}`);
}

console.log(`${lulus}/${lulus + gagal} uji alat analisis lolos (data simulasi, bukan hasil penelitian).`);
process.exit(gagal ? 1 : 0);
