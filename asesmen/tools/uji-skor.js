#!/usr/bin/env node
/* Uji penskoran (Tahap 4) dengan sesi buatan yang hasilnya diketahui.
 * Jalankan: node asesmen/tools/uji-skor.js
 */
"use strict";
const vm = require("vm"), fs = require("fs"), path = require("path");
const R = path.join(__dirname, "..");
const ctx = { console };
ctx.globalThis = ctx;
vm.createContext(ctx);
for (const f of ["lib/kubus.js", "lib/gambar.js", "lib/matriks.js", "bank/verbal.js", "bank/penalaran.js", "bank/spasial.js", "bank/memori.js", "bank/kecepatan.js", "lib/bentuk.js", "lib/skor.js"])
  vm.runInContext(fs.readFileSync(path.join(R, f), "utf8"), ctx);
const { bank, bentuk, skor } = ctx.AKD;

let lulus = 0, gagal = 0;
function cek(nama, kondisi, info = "") {
  if (kondisi) lulus++;
  else { gagal++; console.log(`GAGAL: ${nama} ${info}`); }
}

/* ---------- Pembuat sesi buatan ---------- */
function sesi(opsi) {
  const { pg = () => ({ benar: true, jawaban: 0 }), M1 = (t, bag) => (bag === "mundur" ? [...t.urutan].reverse() : t.urutan), M2 = (t) => t.urutan, M3 = (set) => set.unsur.map((u) => u.huruf), hitungBenar = true, K = (t) => t.kunci, S1 = (t) => t.kunci } = opsi;
  const hasil = {};
  for (const k of ["V1", "V2", "P1", "P2", "P3", "S2"]) {
    hasil[k] = { status: "selesai", durasiIntiMs: 100000, batasMs: bank[k].waktuDetik * 1000, waktuHabis: false,
      respons: bentuk.susun(bank, k, "A").map((e, i) => {
        const j = pg(k, e, i);
        return { urutan: i + 1, id: e.item.id, bankIdx: e.bankIdx, jangkar: e.jangkar, jawaban: j.jawaban, huruf: "A", benar: j.benar, pengecoh: j.pengecoh ?? null, waktuMs: 8000, rtPertamaMs: 6000, kunjungan: j.jawaban === null ? 0 : 1, ganti: 0 };
      }) };
  }
  hasil.V3 = { status: "selesai", durasiIntiMs: 100000, batasMs: 240000, respons: bentuk.susun(bank, "V3", "A").map((e, i) => ({ urutan: i + 1, id: e.item.id, jawaban: "jawaban", benar: null })) };
  hasil.S1 = { status: "selesai", durasiIntiMs: 90000, batasMs: 180000, respons: bank.S1.butir.map((t, i) => { const j = S1(t); return { urutan: i + 1, id: t.id, jawaban: j, benar: j === t.kunci, waktuMs: 1500 + t.selisih * 10, selisihSudut: t.selisih, cermin: t.cermin }; }) };
  const rentang = (trials, bag, f) => {
    const out = [];
    for (const p of [...new Set(trials.map((t) => t.panjang))]) {
      const blok = trials.filter((t) => t.panjang === p);
      let salah = 0;
      for (const t of blok) {
        const kunci = bag === "mundur" ? [...t.urutan].reverse() : t.urutan;
        const j = f(t, bag);
        const benar = j.join(" ") === kunci.join(" ");
        if (!benar) salah++;
        out.push({ bagian: bag, urutan: out.length + 1, id: t.id, panjang: p, kunci: kunci.join(" "), jawaban: j.join(" "), benar, waktuMs: 3000 });
      }
      if (salah === blok.length) break;
    }
    return out;
  };
  hasil.M1 = { status: "selesai", respons: [...rentang(bank.M1.maju, "maju", M1), ...rentang(bank.M1.mundur, "mundur", M1)] };
  hasil.M2 = { status: "selesai", respons: rentang(bank.M2.butir, "maju", M2) };
  hasil.M3 = { status: "selesai", batasHitungMs: 4000, respons: bank.M3.butir.map((set, i) => {
    const kunci = set.unsur.map((u) => u.huruf), j = M3(set);
    const pos = kunci.filter((h, x) => j[x] === h).length;
    return { urutan: i + 1, id: set.id, panjang: set.panjang, kunci: kunci.join(" "), jawaban: j.join(" "), benar: pos === set.panjang, hurufPosisiBenar: pos, hitungBenar: hitungBenar ? set.panjang : 0, hitungHabisWaktu: 0, waktuMs: 4000 };
  }) };
  for (const k of ["K1", "K2"]) hasil[k] = { status: "selesai", batasMs: 90000, percobaanTersedia: bank[k].butir.length, respons: bank[k].butir.slice(0, 60).map((t, i) => { const j = K(t); return { urutan: i + 1, id: `${k}-${i + 1}`, kunci: t.kunci, jawaban: j, benar: j === t.kunci, waktuMs: 900 }; }) };
  hasil.K3 = { status: "selesai", respons: bank.K3.butir.map((t, i) => ({ urutan: i + 1, id: `K3-${i + 1}`, arah: t.arah, jawaban: t.arah, benar: true, waktuMs: 400 + (i % 5) * 10 })) };
  return { versi: "0.1.0", idSesi: "S-UJI", mode: "uji-coba", bentuk: "A", status: "selesai", mulaiISO: "2026-12-13T01:00:00.000Z", selesaiISO: "2026-12-13T02:25:00.000Z",
    peserta: { usia: 30, bahasaDominan: "Bahasa Indonesia" }, perangkat: { jenis: "Laptop", input: "Tetikus (mouse)", tampilanJelas: "Ya", refresh: { hz: 60 } },
    kuesioner: { dibantu: "Tidak", alat: [], gangguan: "Tidak ada", masalahTeknis: "Tidak", jamTidur: "7", lelah: "2", kesungguhan: "5" }, hasil, kejadian: [], ...(opsi.tambahan || {}) };
}

/* ---------- 1. Sesi sempurna ---------- */
{
  const L = skor.nilai(sesi({}), bank);
  for (const k of ["V1", "V2", "P1", "P2", "P3", "S2"]) {
    const s = L.subtes[k].skor;
    cek(`${k} sempurna`, s.benar === s.disajikan && s.salah === 0 && s.kosong === 0, JSON.stringify(s));
    cek(`${k} jangkar`, s.benarJangkar === s.jumlahJangkar && s.jumlahJangkar === 2 * bank[k].targetButir - bank[k].butir.length);
  }
  cek("S1 sempurna", L.subtes.S1.skor.benar === 24 && L.subtes.S1.skor.benarCermin === 12);
  cek("S1 per sudut", Object.values(L.subtes.S1.skor.perSudut).every((v) => v.benar === 8));
  const maks = (a) => Math.max(...a.map((t) => t.panjang));
  cek("M1 maju terpanjang", L.subtes.M1.skor.maju.rentangTerpanjang === maks(bank.M1.maju));
  cek("M1 mundur terpanjang", L.subtes.M1.skor.mundur.rentangTerpanjang === maks(bank.M1.mundur));
  cek("M1 semua benar", L.subtes.M1.skor.benarTotal === bank.M1.maju.length + bank.M1.mundur.length);
  cek("M2 terpanjang", L.subtes.M2.skor.rentangTerpanjang === maks(bank.M2.butir));
  cek("M3 kredit 1", L.subtes.M3.skor.kreditParsial === 1 && L.subtes.M3.skor.persenHitungBenar === 100);
  cek("K1 benar 60", L.subtes.K1.skor.benar === 60 && L.subtes.K1.skor.salah === 0);
  cek("K3 median", L.subtes.K3.skor.medianRTBenarMs === 420);
  cek("V3 belum dinilai", L.subtes.V3.skor.skorMentah === null);
  cek("tanpa faktor berat", !L.faktor.some((f) => f.tingkat === "berat"), JSON.stringify(L.faktor));
}

/* ---------- 2. Pola kesalahan yang diketahui ---------- */
{
  // P2: jawab "T" pada semua; V1: kosongkan separuh; M1 mundur: jawab maju; M2: tukar dua unsur terakhir.
  const S = sesi({
    pg: (k, e, i) => {
      if (k === "P2") return { jawaban: "T", benar: e.item.kunci === "T" };
      if (k === "V1" && i % 2) return { jawaban: null, benar: null }; // butir kosong tanpa nilai benar tidak boleh terhitung benar
      return { jawaban: 0, benar: true };
    },
    M1: (t, bag) => t.urutan, // mundur dijawab maju
    M2: (t) => [...t.urutan.slice(0, -2), t.urutan[t.urutan.length - 1], t.urutan[t.urutan.length - 2]],
    M3: (set) => set.unsur.map((u, i) => (i === 0 ? "?" : u.huruf)),
    hitungBenar: false,
    K: (t) => (t.kunci === "sama" ? "beda" : t.kunci),
  });
  const L = skor.nilai(S, bank);
  const p2 = L.subtes.P2;
  const nT = bentuk.susun(bank, "P2", "A").filter((e) => e.item.kunci === "T").length;
  cek("P2 benar = jumlah kunci T", p2.skor.benar === nT, `${p2.skor.benar} vs ${nT}`);
  cek("P2 pola T", p2.pola.some((t) => t.includes(`${10 - nT} kali memilih "Tidak dapat ditentukan"`)), JSON.stringify(p2.pola));
  const v1 = L.subtes.V1.skor;
  cek("V1 kosong", v1.kosong === 7 && v1.benar === 8 && v1.persenBenarDariDijawab === 100, JSON.stringify(v1));
  cek("M1 mundur tidak dibalik", L.subtes.M1.skor.mundur.jenisSalah["tidak dibalik"] === 2, JSON.stringify(L.subtes.M1.skor.mundur));
  cek("M1 mundur berhenti di awal", L.subtes.M1.skor.mundur.percobaan === 2 && L.subtes.M1.skor.mundur.rentangTerpanjang === null);
  cek("M1 maju tetap sempurna", L.subtes.M1.skor.maju.benar === bank.M1.maju.length);
  cek("M2 urutan tertukar", L.subtes.M2.skor.jenisSalah["unsur benar, urutan tertukar"] === 2, JSON.stringify(L.subtes.M2.skor));
  const m3 = L.subtes.M3.skor;
  const harap = bank.M3.butir.reduce((a, s) => a + (s.panjang - 1) / s.panjang, 0) / bank.M3.butir.length;
  cek("M3 kredit parsial", Math.abs(m3.kreditParsial - harap) < 0.001, `${m3.kreditParsial} vs ${harap}`);
  cek("M3 tanda hitungan", L.faktor.some((f) => f.teks.includes("M3")));
  cek("M3 pola Lupa", L.subtes.M3.pola.some((t) => t.includes(`"Lupa" dipakai ${bank.M3.butir.length} kali`)));
  const k1 = L.subtes.K1.skor;
  const nSama = bank.K1.butir.slice(0, 60).filter((t) => t.kunci === "sama").length;
  cek("K1 salah pada non-target", k1.salahPadaNonTarget === nSama && k1.salahPadaTarget === 0, JSON.stringify(k1));
}

/* ---------- 3. Fungsi jenis salah urutan ---------- */
{
  const J = skor.jenisSalahUrutan;
  cek("urutan benar", J("1 2 3", "1 2 3") === "benar");
  cek("urutan kosong", J("", "1 2 3") === "kosong");
  cek("urutan tertukar", J("2 1 3", "1 2 3") === "unsur benar, urutan tertukar");
  cek("urutan terlewat", J("1 3", "1 2 3") === "ada unsur terlewat");
  cek("urutan tambahan", J("1 2 3 4", "1 2 3") === "ada unsur tambahan");
  cek("urutan salah", J("1 2 9", "1 2 3") === "ada unsur salah");
  cek("tidak dibalik", J("1 2 3", "3 2 1", ["1", "2", "3"]) === "tidak dibalik");
}

/* ---------- 4. V3 manual dan kesepakatan ---------- */
{
  const S = sesi({});
  const ids = S.hasil.V3.respons.map((r) => r.id);
  const a = Object.fromEntries(ids.map((id, i) => [id, i % 3]));
  const b = Object.fromEntries(ids.map((id, i) => [id, i === 0 ? 2 : i % 3]));
  S.penilaianV3 = { penilai: [{ kode: "A", skor: a }, { kode: "B", skor: b }], akhir: a };
  const v = skor.nilai(S, bank).subtes.V3.skor;
  const total = ids.reduce((s, id) => s + a[id], 0);
  cek("V3 skor mentah", v.skorMentah === total && v.lengkap, JSON.stringify(v));
  cek("V3 kesepakatan", v.penilaiSepakat === ids.length - 1 && v.butirDibandingkan === ids.length);
}

/* ---------- 5. Faktor pembatas ---------- */
{
  const S = sesi({ tambahan: { mode: "uji-sistem" } });
  S.hasil.P1.status = "terputus";
  S.peserta = { usia: 70, diLuarSasaran: true, bahasaDominan: "Bahasa daerah" };
  S.perangkat = { jenis: "Ponsel", input: "Layar sentuh", tampilanJelas: "Kurang jelas" };
  S.kuesioner = { dibantu: "Ya", alat: ["kalkulator", "catatan-memori"], kesungguhan: "1", lelah: "5", jamTidur: "3" };
  S.kejadian = [{ jenis: "tab_tersembunyi", subtes: "V1" }, { jenis: "tab_tersembunyi", subtes: "V1" }];
  const F = skor.nilai(S, bank).faktor.map((f) => f.teks).join("\n");
  for (const kata of ["mode uji sistem", "P1 terputus", "Usia 70", "Bahasa daerah", "ponsel", "layar sentuh", "Kurang jelas", "bantuan orang lain", "kalkulator", "mencatat atau memotret", "Kesungguhan", "kelelahan", "Tidur 3 jam", "V1 2×"])
    cek(`faktor: ${kata}`, F.toLowerCase().includes(kata.toLowerCase()), F);
}

/* ---------- 6. Tidak ada keluaran terlarang ---------- */
{
  const TERLARANG = /\bIQ\b|persentil|usia mental|rata-rata\b(?! proporsi)|di atas rata|di bawah rata|superior|jenius|cerdas|tervalidasi|terstandar|interval kepercayaan|skor standar|kategori/i;
  for (const S of [sesi({}), sesi({ pg: () => ({ jawaban: null, benar: false }), K: () => "x", S1: () => "sama" })]) {
    const L = skor.nilai(S, bank);
    const teks = Object.values(L.subtes).flatMap((x) => [...x.tampil.flat(), ...x.pola, x.temuan]).concat(L.faktor.map((f) => f.teks)).join("\n");
    const m = teks.match(TERLARANG);
    cek("tanpa istilah terlarang di keluaran skor", !m, m && m[0]);
    cek("tanpa skor gabungan", !("gabungan" in L) && !("total" in L) && Object.keys(L).join() === "versiSkor,sesi,ranah,subtes,faktor,batasTafsir");
  }
}

console.log(`${lulus}/${lulus + gagal} uji penskoran lolos.`);
process.exit(gagal ? 1 : 0);
