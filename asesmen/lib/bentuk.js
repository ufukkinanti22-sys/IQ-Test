/* Penyusunan bentuk uji coba A dan B dari bank butir.
 *
 * Bank berisi ±150% dari jumlah butir bentuk peserta. Agar durasi tetap sesuai kisi-kisi,
 * setiap peserta mengerjakan satu dari dua bentuk:
 *   - butir JANGKAR (sama di kedua bentuk) tersebar merata di sepanjang urutan kesulitan,
 *   - sisa butir dibagi bergantian ke bentuk A dan B agar sebaran kesulitan keduanya setara.
 * Jumlah jangkar = 2 × target − ukuran bank, sehingga setiap bentuk berisi tepat `target` butir.
 * Butir jangkar memungkinkan kedua bentuk ditautkan (common-item linking) pada analisis.
 * Urutan butir dalam bentuk mengikuti urutan bank (perkiraan mudah → sulit).
 */
(function (G) {
  "use strict";
  const AKD = (G.AKD = G.AKD || {});

  function bagi(n, target) {
    if (!target || n <= target) return { jangkar: [...Array(n).keys()], A: [], B: [] };
    const a = 2 * target - n;
    if (a < 1) throw new Error("Bank terlalu besar untuk dua bentuk dengan jangkar");
    const jangkar = new Set();
    for (let k = 0; k < a; k++) jangkar.add(Math.min(n - 1, Math.floor(((k + 0.5) * n) / a)));
    // Jika pembulatan bertabrakan, isi dengan indeks terdekat yang belum dipakai.
    for (let i = 0; jangkar.size < a; i++) jangkar.add(i);
    const sisa = [...Array(n).keys()].filter((i) => !jangkar.has(i));
    return { jangkar: [...jangkar].sort((x, y) => x - y), A: sisa.filter((_, i) => i % 2 === 0), B: sisa.filter((_, i) => i % 2 === 1) };
  }

  /** Daftar {item, bankIdx, jangkar} untuk subtes `kode` pada bentuk 'A' atau 'B'. */
  function susun(bank, kode, bentuk) {
    const s = bank[kode];
    const n = s.butir.length;
    const p = bagi(n, s.targetButir && s.format !== "rotasi" ? s.targetButir : 0);
    const pakai = new Set([...p.jangkar, ...(bentuk === "B" ? p.B : p.A)]);
    return s.butir.map((item, bankIdx) => ({ item, bankIdx, jangkar: p.jangkar.includes(bankIdx) })).filter((x) => pakai.has(x.bankIdx));
  }

  AKD.bentuk = { bagi, susun };
})(typeof window !== "undefined" ? window : globalThis);
