#!/usr/bin/env node
/* Membangkitkan stimulus beku (deterministik, berbenih tetap) untuk:
 *   bank/spasial.js   — S1 Rotasi Bentuk, S2 Jaring Kubus
 *   bank/memori.js    — M1 Rentang Angka, M2 Rentang Lokasi, M3 Hitung & Ingat
 *   bank/kecepatan.js — K1 Sama–Beda, K2 Cari Target, K3 Waktu Reaksi Pilihan
 * Jalankan: node asesmen/tools/buat-bank.js
 * Hasilnya disimpan di repositori. Jangan menyunting berkas hasil secara manual; ubah skrip ini.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const ctx = { console };
ctx.globalThis = ctx;
vm.createContext(ctx);
for (const f of ["lib/kubus.js", "lib/gambar.js", "lib/matriks.js"]) vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx, { filename: f });
const { kubus, gambar, matriks } = ctx.AKD;

function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
const shuffle = (r, arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const header = (name) => `/* ${name}\n * DIHASILKAN OLEH tools/buat-bank.js — jangan disunting manual.\n * est = tingkat kesulitan PERKIRAAN (heuristik penyusun), belum diuji pada peserta.\n */\n(function (G) {\n  "use strict";\n  const AKD = (G.AKD = G.AKD || {});\n  AKD.bank = AKD.bank || {};\n`;
const footer = `})(typeof window !== "undefined" ? window : globalThis);\n`;
const J = (o) => JSON.stringify(o);

/* ============================ S1 ROTASI BENTUK ============================ */
function canon(cells) {
  const mx = Math.min(...cells.map((c) => c[0])), my = Math.min(...cells.map((c) => c[1]));
  return cells.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).join(";");
}
function isChiral(cells) {
  const rot = (cs) => cs.map(([x, y]) => [-y, x]);
  const mir = cells.map(([x, y]) => [-x, y]);
  const forms = new Set();
  let c = cells;
  for (let i = 0; i < 4; i++) { forms.add(canon(c)); c = rot(c); }
  return !forms.has(canon(mir));
}
const POLY = {
  F: [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]],
  N: [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1]],
  Y: [[0, 1], [1, 0], [1, 1], [1, 2], [1, 3]],
  H6: [[0, 0], [1, 0], [1, 1], [2, 1], [1, 2], [1, 3]],
  L: [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3]],
};
for (const [k, v] of Object.entries(POLY)) if (!isChiral(v)) throw new Error(`Bentuk ${k} tidak kiral`);

function buildS1() {
  const r = rng(1101);
  const shapes = ["F", "N", "Y", "H6"];
  const levels = [[60, "M"], [120, "S"], [180, "T"]];
  const trials = [];
  for (const [angle, est] of levels) {
    const block = [];
    for (const s of shapes) for (const mirror of [false, true]) block.push({ s, angle, mirror, est });
    for (const t of shuffle(r, block)) {
      const base = pick(r, [0, 30, 60, 90, 120, 150, 210, 240, 270, 300, 330]);
      const dir = pick(r, [1, -1]);
      trials.push({ id: `S1-${String(trials.length + 1).padStart(2, "0")}`, est: t.est, bentuk: t.s, kiri: base, kanan: base + dir * t.angle, cermin: t.mirror, kunci: t.mirror ? "cermin" : "sama", selisih: t.angle });
    }
  }
  return trials;
}

/* ============================ S2 JARING KUBUS ============================ */
const NETS = [
  [[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [0, 2]], [[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [1, 2]],
  [[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [2, 2]], [[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [3, 2]],
  [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [1, 2]], [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [2, 2]],
  [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [1, 2]], [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [2, 2]],
  [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [3, 2]], [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]],
  [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]],
];
const S2_GLYPHS = ["lingkaran", "plus", "garis", "panah", "setengah", "sudut", "segitiga", "titik"];
const symK = gambar.symK;

function buildS2() {
  const r = rng(2202);
  const plans = [
    ...Array(5).fill(["M", ["seberang", "seberang", "orientasi"], (d) => d <= 2]),
    ...Array(5).fill(["S", ["seberang", "orientasi", "orientasi"], (d) => d <= 3]),
    ...Array(5).fill(["T", ["cermin", "orientasi", "seberang"], (d) => d >= 3]),
  ];
  const items = [];
  plans.forEach(([est, types, distOk], n) => {
    for (let attempt = 0; attempt < 5000; attempt++) {
      const net = NETS[(n * 4 + attempt) % NETS.length];
      const glyphs = shuffle(r, S2_GLYPHS).slice(0, 6);
      if (glyphs.filter((g) => symK(g) === 1).length < 4) continue;
      const cells = net.map(([x, y], i) => ({ x, y, g: glyphs[i], r: Math.floor(r() * 4) }));
      const faces = kubus.fold(cells);
      const Q = pick(r, kubus.ROTATIONS);
      const key = kubus.describe(faces, Q);
      const vis = key.map((p) => p.f);
      const maxD = Math.max(kubus.netDistance(cells, vis[0], vis[1]), kubus.netDistance(cells, vis[0], vis[2]), kubus.netDistance(cells, vis[1], vis[2]));
      if (!distOk(maxD)) continue;
      if (est === "M" && maxD > 2) continue;
      // Sisi kunci dengan glif asimetris dibutuhkan untuk pengecoh orientasi.
      const asym = [0, 1, 2].filter((i) => symK(cells[key[i].f].g) !== 4);
      if (asym.length < 2) continue;
      const opts = [{ view: key, jenis: "kunci" }];
      const usedAsym = shuffle(r, asym);
      let ok = true;
      for (const t of types) {
        let v;
        if (t === "orientasi") v = kubus.rotateGlyph(key, usedAsym.shift() ?? asym[0]);
        else if (t === "cermin") v = kubus.mirror(key);
        else { const i = Math.floor(r() * 3); let j = Math.floor(r() * 3); if (j === i) j = (i + 1) % 3; v = kubus.opposite(key, faces, i, j); }
        if (kubus.isValidView(faces, v, symK) || opts.some((o) => kubus.sameView(o.view, v, faces, symK))) { ok = false; break; }
        opts.push({ view: v, jenis: t });
      }
      if (!ok) continue;
      const id = `S2-${String(n + 1).padStart(2, "0")}`;
      const order = matriks.seededOrder(4, id);
      const options = order.map((i) => opts[i]);
      items.push({ id, est, cells, opsi: options.map((o) => o.view), jenis: options.map((o) => o.jenis), kunci: options.findIndex((o) => o.jenis === "kunci"), jarakJaring: maxD });
      return;
    }
    throw new Error(`Gagal membangkitkan butir S2 ke-${n + 1}`);
  });
  return items;
}

function buildS2Practice() {
  const cells = [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [1, 2]].map(([x, y], i) => ({ x, y, g: ["panah", "lingkaran", "plus", "garis", "segitiga", "titik"][i], r: 0 }));
  const faces = kubus.fold(cells);
  const Q = kubus.ROTATIONS[0];
  const key = kubus.describe(faces, Q);
  const opp = kubus.opposite(key, faces, 2, 0);
  const rot = kubus.rotateGlyph(key, key.findIndex((p) => symK(cells[p.f].g) === 1));
  return { id: "S2-L1", cells, opsi: [key, opp, rot], jenis: ["kunci", "seberang", "orientasi"], kunci: 0 };
}

/* ============================ MEMORI KERJA ============================ */
function digitSeq(r, len, used) {
  for (;;) {
    const s = shuffle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, len);
    if (s.some((d, i) => i && Math.abs(d - s[i - 1]) === 1)) continue; // hindari pasangan berurutan (4-5)
    const k = s.join("");
    if (used.has(k)) continue;
    used.add(k);
    return s;
  }
}
function buildM1() {
  const r = rng(3303), used = new Set();
  const maju = [], mundur = [];
  for (let len = 3; len <= 9; len++) for (let t = 1; t <= 2; t++) maju.push({ id: `M1-F${len}${"ab"[t - 1]}`, panjang: len, urutan: digitSeq(r, len, used) });
  for (let len = 2; len <= 8; len++) for (let t = 1; t <= 2; t++) mundur.push({ id: `M1-B${len}${"ab"[t - 1]}`, panjang: len, urutan: digitSeq(r, len, used) });
  return { maju, mundur, latihanMaju: [digitSeq(r, 2, used), digitSeq(r, 3, used)], latihanMundur: [digitSeq(r, 2, used), digitSeq(r, 2, used)] };
}
function locSeq(r, len) {
  const rc = (i) => [Math.floor(i / 4), i % 4];
  for (;;) {
    const s = shuffle(r, [...Array(16).keys()]).slice(0, len);
    let bad = false;
    for (let i = 1; i < s.length && !bad; i++) {
      const [a, b] = [rc(s[i - 1]), rc(s[i])];
      if (Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) <= 1) bad = true; // tidak bertetangga langsung
      if (i >= 2) { const c = rc(s[i - 2]); if ((a[0] - c[0]) * (b[1] - a[1]) === (a[1] - c[1]) * (b[0] - a[0])) bad = true; } // tidak segaris tiga
    }
    if (!bad) return s;
  }
}
function buildM2() {
  const r = rng(4404), out = [];
  for (let len = 2; len <= 8; len++) for (let t = 1; t <= 2; t++) out.push({ id: `M2-${len}${"ab"[t - 1]}`, panjang: len, urutan: locSeq(r, len) });
  return { butir: out, latihan: [locSeq(r, 2), locSeq(r, 3)] };
}
const LETTERS = ["F", "H", "J", "K", "L", "N", "P", "Q", "R", "S", "T", "Y"];
function buildM3() {
  const r = rng(5505);
  const lengths = [2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5];
  const total = lengths.reduce((a, b) => a + b, 0);
  const truth = shuffle(r, [...Array(total)].map((_, i) => i < total / 2));
  let k = 0;
  const eq = (isTrue) => {
    for (;;) {
      const a = 1 + Math.floor(r() * 9), b = 1 + Math.floor(r() * 9), plus = r() < 0.5;
      if (!plus && b > a) continue;
      const res = plus ? a + b : a - b;
      let shown = res;
      if (!isTrue) { shown = res + pick(r, [-2, -1, 1, 2]); if (shown < 0) continue; }
      return { teks: `${a} ${plus ? "+" : "−"} ${b} = ${shown}`, benar: isTrue };
    }
  };
  const sets = lengths.map((len, i) => ({ id: `M3-${String(i + 1).padStart(2, "0")}`, panjang: len, unsur: shuffle(r, LETTERS).slice(0, len).map((h) => ({ soal: eq(truth[k++]), huruf: h })) }));
  const latihanHuruf = [shuffle(r, LETTERS).slice(0, 2), shuffle(r, LETTERS).slice(0, 3)];
  const latihanHitung = [eq(true), eq(false), eq(true), eq(false), eq(false), eq(true)];
  const latihanGabung = { id: "M3-L", panjang: 2, unsur: shuffle(r, LETTERS).slice(0, 2).map((h, i) => ({ soal: eq(i === 0), huruf: h })) };
  return { sets, latihanHuruf, latihanHitung, latihanGabung };
}

/* ============================ KECEPATAN ============================ */
const KG = ["ka", "kb", "kc", "kd", "ke", "kf", "kg", "kh", "ki", "kj", "kk", "kl"];
const PARTNER = { ka: "kb", kb: "ka", kc: "kd", kd: "kc", ke: "kf", kf: "ke", kg: "kh", kh: "kg", ki: "kj", kj: "ki", kk: "kl", kl: "kk" };
function glyphRow(r, n) {
  const out = [];
  while (out.length < n) { const g = pick(r, KG); if (!out.length || out[out.length - 1] !== g) out.push(g); }
  return out;
}
function buildK1(n, seed) {
  const r = rng(seed);
  const same = shuffle(r, [...Array(n)].map((_, i) => i < n / 2));
  return same.map((s) => {
    const a = glyphRow(r, 5);
    const b = a.slice();
    let pos = null;
    if (!s) { pos = Math.floor(r() * 5); b[pos] = PARTNER[a[pos]]; }
    return { kiri: a, kanan: b, kunci: s ? "sama" : "beda", posisiBeda: pos };
  });
}
function buildK2(n, seed) {
  const r = rng(seed);
  const present = shuffle(r, [...Array(n)].map((_, i) => i < n / 2));
  return present.map((p) => {
    // Target bukan pasangan mirip satu sama lain, agar selalu ada pengecoh mirip yang bukan target.
    let t;
    do t = shuffle(r, KG).slice(0, 2); while (PARTNER[t[0]] === t[1]);
    const lure = PARTNER[t[Math.floor(r() * 2)]]; // pengecoh mirip target, selalu ada di deret
    const filler = shuffle(r, KG.filter((g) => !t.includes(g) && g !== lure));
    const row = [lure, ...filler.slice(0, p ? 3 : 4)];
    if (p) row.push(pick(r, t));
    return { target: t, baris: shuffle(r, row), kunci: p ? "ada" : "tidak" };
  });
}
function buildK3(n, seed) {
  const r = rng(seed);
  for (;;) {
    const dirs = shuffle(r, [...Array(n)].map((_, i) => (i < n / 2 ? "kiri" : "kanan")));
    let run = 1, bad = false;
    for (let i = 1; i < n; i++) { run = dirs[i] === dirs[i - 1] ? run + 1 : 1; if (run > 3) bad = true; }
    if (!bad) return dirs.map((d) => ({ arah: d, jedaMs: 400 + 100 * Math.floor(r() * 6) }));
  }
}

/* ============================ TULIS BERKAS ============================ */
function write(file, body) {
  fs.writeFileSync(path.join(ROOT, "bank", file), body);
  console.log(`ditulis: bank/${file}`);
}

const s1 = buildS1();
const s2 = buildS2();
write("spasial.js", `${header("Bank butir ranah Visual-Spasial (VS). Draf uji coba v0.1.")}
  AKD.bank.POLIOMINO = ${J(POLY)};

  AKD.bank.S1 = {
    kode: "S1", nama: "Rotasi Bentuk", ranah: "VS", format: "rotasi", waktuDetik: 180, targetButir: 24,
    instruksi: [
      "Setiap soal menampilkan dua bentuk berdampingan.",
      "Tentukan apakah bentuk KANAN adalah bentuk KIRI yang hanya DIPUTAR (jawab SAMA), atau bentuk kiri yang DICERMINKAN atau dibalik (jawab CERMIN).",
      "Bayangkan memutar bentuk itu di atas meja tanpa mengangkatnya. Jika harus dibalik agar sama, jawabannya CERMIN.",
      "Jawab secepat mungkin tanpa banyak salah. Waktu respons dicatat.",
    ],
    catatan: "Kesulitan diperkirakan naik seiring selisih sudut (60° → 120° → 180°). Semua bentuk diperiksa kiral (bayangan cerminnya tidak dapat diperoleh dengan memutar).",
    latihan: [
      { id: "S1-L1", bentuk: "L", kiri: 0, kanan: 40, cermin: false, kunci: "sama", umpanBalik: "Bentuk kanan adalah bentuk kiri yang diputar sedikit. Jawabannya SAMA." },
      { id: "S1-L2", bentuk: "L", kiri: 20, kanan: 80, cermin: true, kunci: "cermin", umpanBalik: "Bentuk kanan tidak bisa diperoleh hanya dengan memutar; bentuk itu harus dibalik. Jawabannya CERMIN." },
    ],
    butir: ${J(s1)},
  };

  AKD.bank.S2 = {
    kode: "S2", nama: "Jaring Kubus", ranah: "VS", format: "kubus", waktuDetik: 360, targetButir: 10,
    instruksi: [
      "Setiap soal menampilkan jaring kubus: enam persegi bergambar yang dapat dilipat menjadi sebuah kubus. Gambar berada di sisi LUAR kubus.",
      "Di bawahnya ada empat kubus. Pilih satu kubus yang dapat dibentuk dari jaring itu.",
      "Perhatikan sisi mana yang bersebelahan, sisi mana yang berseberangan (tidak mungkin terlihat bersamaan), dan arah setiap gambar.",
      "Waktu 6 menit.",
    ],
    jenisPengecoh: {
      seberang: "Menampilkan dua sisi yang sebenarnya berseberangan (kesalahan ketetanggaan)",
      orientasi: "Sisi benar, tetapi satu gambar diputar 90° (kesalahan arah gambar)",
      cermin: "Susunan sisi kiri dan kanan tertukar seperti bayangan cermin (kesalahan urutan melingkar)",
    },
    catatan: "Kesulitan perkiraan memakai heuristik: jarak sisi-sisi yang terlihat pada jaring dan jenis pengecoh. Kunci dan ketidakabsahan pengecoh diverifikasi dengan simulasi lipatan dan 24 rotasi kubus.",
    latihan: [${J(buildS2Practice())}],
    butir: ${J(s2)},
  };
${footer}`);

const m1 = buildM1(), m2 = buildM2(), m3 = buildM3();
write("memori.js", `${header("Bank butir ranah Memori Kerja (MK). Draf uji coba v0.1.")}
  AKD.bank.M1 = {
    kode: "M1", nama: "Rentang Angka", ranah: "MK", format: "rentangAngka", targetButir: 28,
    instruksi: {
      maju: [
        "Angka akan muncul satu per satu di tengah layar.",
        "Setelah semua angka muncul, ketik kembali angka-angka itu SESUAI URUTAN kemunculannya.",
        "Jangan menulis atau mengucapkan angka dengan keras. Urutan akan makin panjang.",
      ],
      mundur: [
        "Sekarang angka muncul satu per satu seperti tadi.",
        "Ketik angka-angka itu dalam URUTAN TERBALIK, dari yang terakhir muncul sampai yang pertama.",
        "Contoh: jika muncul 3 – 8 – 5, ketik 5 8 3.",
      ],
    },
    tampilMs: 1000, jedaMs: 200,
    aturanHenti: "Bagian berhenti bila kedua percobaan pada panjang yang sama dijawab salah. Ini aturan prosedural, bukan pengujian adaptif terkalibrasi.",
    skor: "Skor: jumlah percobaan benar (urutan tepat seluruhnya) dan rentang terpanjang yang benar, dilaporkan terpisah untuk maju dan mundur.",
    latihanMaju: ${J(m1.latihanMaju)},
    latihanMundur: ${J(m1.latihanMundur)},
    maju: ${J(m1.maju)},
    mundur: ${J(m1.mundur)},
  };

  AKD.bank.M2 = {
    kode: "M2", nama: "Rentang Lokasi", ranah: "MK", format: "rentangLokasi", targetButir: 14,
    instruksi: [
      "Anda akan melihat 16 kotak. Beberapa kotak akan menyala satu per satu.",
      "Setelah selesai, klik atau sentuh kotak-kotak itu SESUAI URUTAN menyalanya.",
      "Urutan akan makin panjang. Jangan menunjuk layar dengan jari selama urutan ditampilkan.",
    ],
    grid: 4, tampilMs: 900, jedaMs: 250,
    aturanHenti: "Berhenti bila kedua percobaan pada panjang yang sama salah.",
    skor: "Skor: jumlah percobaan benar dan rentang terpanjang yang benar.",
    catatan: "Urutan tidak memuat dua kotak bersebelahan berturut-turut atau tiga kotak segaris berturut-turut, agar tidak mudah diingat sebagai garis.",
    latihan: ${J(m2.latihan)},
    butir: ${J(m2.butir)},
  };

  AKD.bank.M3 = {
    kode: "M3", nama: "Hitung & Ingat", ranah: "MK", format: "rentangKompleks", targetButir: 12,
    instruksi: [
      "Tugas ini menggabungkan dua kegiatan.",
      "Pertama, sebuah hitungan muncul, misalnya 7 − 2 = 5. Putuskan secepatnya apakah hitungan itu BENAR atau SALAH.",
      "Kedua, sebuah huruf muncul. Ingat huruf itu.",
      "Hitungan dan huruf bergantian beberapa kali. Di akhir, pilih huruf-huruf tadi SESUAI URUTAN kemunculannya.",
      "Usahakan hitungan tetap dijawab dengan benar; jawaban hitungan juga dinilai.",
    ],
    hurufMs: 1000,
    batasHitung: "Batas waktu tiap hitungan = rata-rata waktu pada latihan hitung + 2,5 simpangan baku (konvensi umum dalam riset rentang kompleks).",
    skor: "Skor huruf: proporsi huruf yang diingat pada posisi yang benar, dirata-ratakan per set (penilaian kredit-parsial). Ketepatan hitungan dilaporkan terpisah; ketepatan di bawah 85% ditandai karena peserta mungkin mengorbankan hitungan demi mengingat.",
    hurufPilihan: ${J(LETTERS)},
    latihanHuruf: ${J(m3.latihanHuruf)},
    latihanHitung: ${J(m3.latihanHitung)},
    latihanGabung: ${J(m3.latihanGabung)},
    butir: ${J(m3.sets)},
  };
${footer}`);

write("kecepatan.js", `${header("Bank butir ranah Kecepatan Pemrosesan (KP). Draf uji coba v0.1.")}
  AKD.bank.K1 = {
    kode: "K1", nama: "Sama–Beda", ranah: "KP", format: "samaBeda", waktuDetik: 90,
    instruksi: [
      "Dua deret simbol akan muncul, satu di atas yang lain.",
      "Tekan tombol SAMA (atau tombol F) jika kedua deret persis sama. Tekan BEDA (atau tombol J) jika ada satu simbol yang berbeda.",
      "Kerjakan secepat dan seteliti mungkin selama 90 detik. Soal berikutnya langsung muncul.",
    ],
    skor: "Jumlah benar dan jumlah salah dilaporkan terpisah, bersama median waktu respons jawaban benar dan jenis perangkat.",
    catatan: "Pada deret yang berbeda, satu simbol diganti dengan pasangan mirip (misalnya cermin) agar tugas menuntut perhatian visual, bukan sekadar kesan umum.",
    latihan: ${J(buildK1(6, 6601))},
    butir: ${J(buildK1(120, 6602))},
  };

  AKD.bank.K2 = {
    kode: "K2", nama: "Cari Target", ranah: "KP", format: "cariTarget", waktuDetik: 90,
    instruksi: [
      "Di kiri ada dua simbol target. Di kanan ada satu deret berisi lima simbol.",
      "Tekan ADA (atau tombol J) jika salah satu target terdapat di deret. Tekan TIDAK ADA (atau tombol F) jika tidak ada.",
      "Hati-hati: beberapa simbol mirip dengan target tetapi tidak sama. Waktu 90 detik.",
    ],
    skor: "Jumlah benar dan jumlah salah dilaporkan terpisah, bersama median waktu respons dan jenis perangkat.",
    latihan: ${J(buildK2(6, 7701))},
    butir: ${J(buildK2(100, 7702))},
  };

  AKD.bank.K3 = {
    kode: "K3", nama: "Waktu Reaksi Pilihan", ranah: "KP", format: "reaksi", targetButir: 40,
    instruksi: [
      "Sebuah panah akan muncul di tengah layar.",
      "Tekan tombol KIRI (atau F) jika panah menunjuk ke kiri, dan tombol KANAN (atau J) jika menunjuk ke kanan, secepat mungkin.",
    ],
    peran: "Bukan skor ranah. Dipakai untuk memperkirakan latensi dasar perangkat dan motorik peserta sebagai konteks penafsiran K1–K2.",
    latihan: ${J(buildK3(8, 8801))},
    butir: ${J(buildK3(40, 8802))},
  };
${footer}`);
