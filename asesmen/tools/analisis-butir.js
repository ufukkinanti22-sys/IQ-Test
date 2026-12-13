#!/usr/bin/env node
/* Analisis butir klasik untuk data uji coba (Tahap 5).
 *
 *   node asesmen/tools/rekap.js data/ --keluar rekap/
 *   node asesmen/tools/analisis-butir.js rekap/butir.csv --keluar analisis/ [--faktor rekap/faktor.csv] [--min-n 30]
 *
 * Menghitung, per subtes dan per bentuk:
 *   - tingkat kesulitan (p), proporsi kosong, korelasi butir–sisa terkoreksi (r_it), indeks beda kelompok atas–bawah 27% (D);
 *   - analisis pengecoh: proporsi pemilih dan rata-rata skor sisa pemilihnya;
 *   - KR-20 dan SEM sampel (hanya bila n >= --min-n, dan selalu dilabeli sebagai statistik sampel ini);
 *   - perbandingan p butir jangkar antara kelompok bentuk A dan B;
 *   - S1: reliabilitas belah ganjil–genap dengan koreksi Spearman–Brown.
 *
 * Alat ini tidak membuat norma dan tidak menafsirkan kemampuan peserta.
 * Data mode "uji-sistem" selalu ditolak. Data mode "simulasi" hanya diterima dengan --simulasi,
 * dan setiap keluaran lalu diberi label SIMULASI agar tidak tertukar dengan data sungguhan.
 */
"use strict";
const fs = require("fs"), path = require("path");

/* ------------------------- CSV ------------------------- */
function bacaCSV(teks) {
  const rows = []; let row = [], sel = "", kutip = false;
  for (let i = 0; i < teks.length; i++) {
    const c = teks[i];
    if (kutip) {
      if (c === '"' && teks[i + 1] === '"') { sel += '"'; i++; }
      else if (c === '"') kutip = false;
      else sel += c;
    } else if (c === '"') kutip = true;
    else if (c === ",") { row.push(sel); sel = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && teks[i + 1] === "\n") i++; row.push(sel); rows.push(row); row = []; sel = ""; }
    else sel += c;
  }
  if (sel !== "" || row.length) { row.push(sel); rows.push(row); }
  const kol = rows.shift() || [];
  return rows.filter((r) => r.length > 1).map((r) => Object.fromEntries(kol.map((k, i) => [k, r[i] ?? ""])));
}
function tulisCSV(rows) {
  if (!rows.length) return "";
  const kol = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  const sel = (v) => { const t = v === null || v === undefined ? "" : String(v); return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
  return [kol.join(","), ...rows.map((r) => kol.map((k) => sel(r[k])).join(","))].join("\n") + "\n";
}

/* ------------------------- Statistik ------------------------- */
const rata = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
// Varians populasi (pembagi n), konsisten dengan p·q pada KR-20.
const varian = (xs) => { const m = rata(xs); return xs.length ? xs.reduce((a, x) => a + (x - m) ** 2, 0) / xs.length : NaN; };
function korelasi(x, y) {
  const n = x.length; if (n < 3) return NaN;
  const mx = rata(x), my = rata(y);
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; }
  return sxx && syy ? sxy / Math.sqrt(sxx * syy) : NaN;
}
const r3 = (x) => (Number.isFinite(x) ? Math.round(x * 1000) / 1000 : "");

function analisis(baris, opsi) {
  const catatan = [];
  let data = baris.filter((r) => r.mode !== "uji-sistem");
  if (data.length < baris.length) catatan.push(`${baris.length - data.length} baris mode uji sistem dibuang.`);
  const adaSim = data.some((r) => r.mode === "simulasi");
  if (adaSim && !opsi.simulasi) { data = data.filter((r) => r.mode !== "simulasi"); catatan.push("Baris mode simulasi dibuang (pakai --simulasi untuk menguji alat)."); }
  const LABEL = opsi.simulasi && adaSim ? "SIMULASI" : "";
  if (opsi.faktorBerat && opsi.faktorBerat.size) {
    const n0 = data.length;
    data = data.filter((r) => !opsi.faktorBerat.has(r.id_sesi));
    catatan.push(`${opsi.faktorBerat.size} sesi dengan faktor berat dikecualikan (${n0 - data.length} baris).`);
  }
  data = data.filter((r) => r.status_subtes !== "terputus");

  const hasilButir = [], hasilRel = [], hasilJangkar = [];
  const PG = ["V1", "V2", "P1", "P2", "P3", "S2"];
  for (const kode of PG) {
    const dk = data.filter((r) => r.subtes === kode);
    for (const bentuk of [...new Set(dk.map((r) => r.bentuk))].sort()) {
      const db = dk.filter((r) => r.bentuk === bentuk);
      const sesi = [...new Set(db.map((r) => r.id_sesi))];
      const butir = [...new Set(db.map((r) => r.id_butir))].sort();
      // matriks sesi × butir (1 benar, 0 salah/kosong); kosong dicatat terpisah
      const M = new Map(sesi.map((s) => [s, {}]));
      for (const r of db) M.get(r.id_sesi)[r.id_butir] = r;
      const nilai = (s, b) => (M.get(s)[b] && M.get(s)[b].benar === "1" ? 1 : 0);
      const total = new Map(sesi.map((s) => [s, butir.reduce((a, b) => a + nilai(s, b), 0)]));
      const n = sesi.length;
      const cukup = n >= opsi.minN;
      const urut = [...sesi].sort((a, b) => total.get(a) - total.get(b));
      const k27 = Math.max(1, Math.round(n * 0.27));
      const bawah = new Set(urut.slice(0, k27)), atas = new Set(urut.slice(-k27));
      for (const b of butir) {
        const x = sesi.map((s) => nilai(s, b));
        const sisa = sesi.map((s) => total.get(s) - nilai(s, b));
        const p = rata(x);
        const kosong = sesi.filter((s) => !M.get(s)[b] || M.get(s)[b].jawaban === "").length / n;
        const rit = korelasi(x, sisa);
        const D = rata([...atas].map((s) => nilai(s, b))) - rata([...bawah].map((s) => nilai(s, b)));
        const kunciRow = sesi.map((s) => M.get(s)[b]).find((r) => r && r.benar === "1");
        const kunci = kunciRow ? kunciRow.jawaban : null;
        // pengecoh
        const pilihan = {};
        sesi.forEach((s, i) => { const r = M.get(s)[b]; if (!r || r.jawaban === "") return; (pilihan[r.jawaban] = pilihan[r.jawaban] || []).push(sisa[i]); });
        const rataBenar = kunci !== null && pilihan[kunci] ? rata(pilihan[kunci]) : NaN;
        const pengecoh = Object.entries(pilihan).filter(([v]) => v !== kunci).map(([v, xs]) => ({ v, prop: xs.length / n, rataSisa: rata(xs) }));
        const tanda = [];
        if (!cukup) tanda.push(`n<${opsi.minN}: eksplorasi saja`);
        if (kunci === null) tanda.push("tidak ada yang menjawab benar");
        if (p < 0.2) tanda.push("sangat sulit (p<0,20)");
        if (p > 0.9) tanda.push("sangat mudah (p>0,90)");
        if (Number.isFinite(rit) && rit < 0) tanda.push("r_it negatif: periksa kunci/ambiguitas");
        else if (Number.isFinite(rit) && rit < 0.2) tanda.push("daya beda rendah (r_it<0,20)");
        if (kosong > 0.2) tanda.push("banyak kosong (>20%): posisi akhir/batas waktu?");
        const opsiJumlah = kode === "P2" ? 3 : kode === "S2" ? 4 : kode === "P1" ? 6 : 5;
        const tidakDipilih = opsiJumlah - 1 - pengecoh.filter((d) => d.prop >= 0.05).length;
        if (cukup && tidakDipilih > 0) tanda.push(`${tidakDipilih} pengecoh dipilih <5%`);
        for (const d of pengecoh) if (cukup && Number.isFinite(rataBenar) && d.prop >= 0.05 && d.rataSisa > rataBenar) tanda.push(`pengecoh ${d.v} dipilih peserta dengan skor sisa lebih tinggi daripada pemilih kunci`);
        hasilButir.push({
          label: LABEL, subtes: kode, bentuk, id_butir: b, jangkar: db.find((r) => r.id_butir === b)?.jangkar ?? "", n,
          p: r3(p), kosong: r3(kosong), r_it: r3(rit), D: r3(D), kunci: kunci ?? "",
          pengecoh: pengecoh.sort((a, c) => c.prop - a.prop).map((d) => `${d.v}:${r3(d.prop)}(sisa ${r3(d.rataSisa)})`).join(" "), rata_sisa_pemilih_kunci: r3(rataBenar), tanda: tanda.join("; "),
        });
      }
      // KR-20
      const T = sesi.map((s) => total.get(s));
      const k = butir.length, vt = varian(T);
      const spq = butir.reduce((a, b) => { const pp = rata(sesi.map((s) => nilai(s, b))); return a + pp * (1 - pp); }, 0);
      const kr20 = k > 1 && vt > 0 ? (k / (k - 1)) * (1 - spq / vt) : NaN;
      hasilRel.push({
        label: LABEL, subtes: kode, bentuk, metode: "KR-20 (konsistensi internal)", n, butir: k, rata_skor: r3(rata(T)), sd_skor: r3(Math.sqrt(vt)),
        koefisien: cukup ? r3(kr20) : "", sem_sampel: cukup && Number.isFinite(kr20) ? r3(Math.sqrt(vt) * Math.sqrt(Math.max(0, 1 - kr20))) : "",
        catatan: cukup ? "Statistik sampel ini; bukan sifat tetap tes. Subtes berbatas waktu dapat menaikkan KR-20 secara semu." : `n<${opsi.minN}: tidak dilaporkan`,
      });
    }
    // jangkar: bandingkan p antarbentuk
    const anchors = [...new Set(dk.filter((r) => r.jangkar === "1").map((r) => r.id_butir))].sort();
    for (const b of anchors) {
      const row = { label: LABEL, subtes: kode, id_butir: b };
      for (const bentuk of ["A", "B"]) {
        const rs = dk.filter((r) => r.id_butir === b && r.bentuk === bentuk);
        row[`n_${bentuk}`] = rs.length; row[`p_${bentuk}`] = rs.length ? r3(rata(rs.map((r) => (r.benar === "1" ? 1 : 0)))) : "";
      }
      if (row.n_A >= opsi.minN && row.n_B >= opsi.minN) row.selisih = r3(row.p_A - row.p_B);
      row.catatan = row.selisih !== undefined && Math.abs(row.selisih) > 0.15 ? "selisih >0,15: periksa kesetaraan kelompok/efek posisi" : "";
      hasilJangkar.push(row);
    }
  }
  // S1: belah ganjil–genap
  {
    const d = data.filter((r) => r.subtes === "S1");
    const sesi = [...new Set(d.map((r) => r.id_sesi))];
    const pasang = sesi.map((s) => {
      const rs = d.filter((r) => r.id_sesi === s);
      const g = rs.filter((r) => Number(r.urutan) % 2 === 1), e = rs.filter((r) => Number(r.urutan) % 2 === 0);
      return [rata(g.map((r) => (r.benar === "1" ? 1 : 0))), rata(e.map((r) => (r.benar === "1" ? 1 : 0)))];
    }).filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b));
    if (pasang.length) {
      const r = korelasi(pasang.map((x) => x[0]), pasang.map((x) => x[1]));
      const sb = Number.isFinite(r) ? (2 * r) / (1 + r) : NaN;
      const cukup = pasang.length >= opsi.minN;
      hasilRel.push({ label: LABEL, subtes: "S1", bentuk: "semua", metode: "belah ganjil–genap, Spearman–Brown (ketepatan)", n: pasang.length, butir: 24, koefisien: cukup ? r3(sb) : "", catatan: cukup ? "Ketepatan saja; percobaan yang tidak sempat dikerjakan mengurangi jumlah pasangan." : `n<${opsi.minN}: tidak dilaporkan` });
    }
  }
  return { hasilButir, hasilRel, hasilJangkar, catatan, LABEL };
}

if (require.main === module) {
  /* ------------------------- Argumen ------------------------- */
  const args = process.argv.slice(2);
  const opsi = { keluar: ".", minN: 30, faktor: null, simulasi: false };
  const masukan = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--keluar") opsi.keluar = args[++i];
    else if (args[i] === "--min-n") opsi.minN = Number(args[++i]);
    else if (args[i] === "--faktor") opsi.faktor = args[++i];
    else if (args[i] === "--simulasi") opsi.simulasi = true;
    else masukan.push(args[i]);
  }
  if (!masukan.length) { console.error("Pakai: node asesmen/tools/analisis-butir.js butir.csv [--keluar DIR] [--faktor faktor.csv] [--min-n 30] [--simulasi]"); process.exit(2); }


  const baris = masukan.flatMap((f) => bacaCSV(fs.readFileSync(f, "utf8")));
  if (opsi.faktor) opsi.faktorBerat = new Set(bacaCSV(fs.readFileSync(opsi.faktor, "utf8")).filter((r) => r.tingkat === "berat").map((r) => r.id_sesi));
  const H = analisis(baris, opsi);
  fs.mkdirSync(opsi.keluar, { recursive: true });
  const awal = H.LABEL ? "simulasi-" : "";
  fs.writeFileSync(path.join(opsi.keluar, `${awal}analisis-butir.csv`), tulisCSV(H.hasilButir));
  fs.writeFileSync(path.join(opsi.keluar, `${awal}reliabilitas.csv`), tulisCSV(H.hasilRel));
  fs.writeFileSync(path.join(opsi.keluar, `${awal}jangkar.csv`), tulisCSV(H.hasilJangkar));
  if (H.LABEL) console.log("=== SIMULASI: data buatan untuk menguji alat, BUKAN hasil penelitian ===");
  for (const c of H.catatan) console.log(c);
  for (const r of H.hasilRel) console.log(`${r.subtes} ${r.bentuk}: n=${r.n}, ${r.metode} = ${r.koefisien === "" ? "—" : r.koefisien}${r.sem_sampel ? `, SEM sampel ${r.sem_sampel}` : ""}`);
  const bertanda = H.hasilButir.filter((r) => r.tanda && !/^n</.test(r.tanda));
  console.log(`${H.hasilButir.length} baris butir; ${bertanda.length} bertanda untuk ditelaah. Keluaran di ${path.resolve(opsi.keluar)}.`);
}
module.exports = { bacaCSV, analisis, korelasi };
