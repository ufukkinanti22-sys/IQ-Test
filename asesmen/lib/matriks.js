/* Mesin aturan untuk subtes Matriks Pola (P1).
 *
 * Setiap butir didefinisikan oleh aturan per atribut, bukan oleh gambar jadi. Dari aturan
 * itu dihitung 8 sel matriks, sel jawaban, dan 6 opsi.
 *
 * Desain pengecoh "seimbang 2×3": opsi = {atribut A benar/salah} × {atribut B benar/salah1/salah2}.
 * Setiap nilai atribut A muncul 3 kali dan setiap nilai atribut B muncul 2 kali di antara opsi,
 * sehingga jawaban tidak dapat ditebak dengan memilih opsi yang "paling mirip dengan opsi lain".
 */
(function (G) {
  "use strict";
  const AKD = (G.AKD = G.AKD || {});
  const norm360 = (v) => ((v % 360) + 360) % 360;
  const setOp = {
    or: (a, b) => [...new Set([...a, ...b])],
    xor: (a, b) => [...a.filter((x) => !b.includes(x)), ...b.filter((x) => !a.includes(x))],
    and: (a, b) => a.filter((x) => b.includes(x)),
    sub: (a, b) => a.filter((x) => !b.includes(x)),
  };
  const sortSet = (s) => [...s].sort();

  /** Nilai atribut di baris r, kolom c menurut aturan R. */
  function value(R, r, c, attr) {
    let v;
    switch (R[0]) {
      case "c": v = R[1]; break;
      case "row": v = R[1][r]; break;
      case "prog": v = R[1][r] + R[2] * c; break;
      case "dist": v = R[1][(c + R[2] * r) % 3]; break;
      case "add": v = c < 2 ? R[1][r][c] : R[1][r][0] + R[1][r][1]; break;
      case "sub": v = c < 2 ? R[1][r][c] : R[1][r][0] - R[1][r][1]; break;
      case "or": case "xor": case "and": v = c < 2 ? R[1][r][c] : setOp[R[0]](R[1][r][0], R[1][r][1]); break;
      case "colxor": v = r < 2 ? R[1][c][r] : setOp.xor(R[1][c][0], R[1][c][1]); break;
      default: throw new Error(`Aturan tidak dikenal: ${R[0]}`);
    }
    if (attr === "rot") v = norm360(v);
    if (attr === "lines") v = sortSet(v);
    return v;
  }

  function cellAt(item, r, c) {
    const cell = {};
    for (const [attr, R] of Object.entries(item.attrs)) cell[attr] = value(R, r, c, attr);
    return cell;
  }

  const sameVal = (a, b) => (Array.isArray(a) ? a.length === b.length && a.every((x, i) => x === b[i]) : a === b);
  const sameCell = (a, b) => Object.keys(a).every((k) => sameVal(a[k], b[k]));

  /** Acak deterministik berdasarkan string (agar urutan opsi sama untuk semua peserta). */
  function seededOrder(n, seedStr) {
    let h = 2166136261;
    for (const ch of seedStr) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    const rnd = () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
    const a = [...Array(n).keys()];
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  /** Bangun butir lengkap: grid 8 sel, kunci, 6 opsi (dengan label jenis kesalahan). */
  function build(item) {
    const grid = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (r < 2 || c < 2) grid.push(cellAt(item, r, c));
    const key = cellAt(item, 2, 2);
    const apply = (cell, mod) => {
      const out = { ...cell };
      if (!mod) return out;
      if (mod.toggle) out.lines = sortSet(setOp.xor(cell.lines, mod.toggle));
      else out[mod.attr] = mod.attr === "rot" ? norm360(mod.val) : mod.val;
      return out;
    };
    const Amods = [null, item.A.toggle ? { toggle: item.A.toggle } : { attr: item.A.attr, val: item.A.val }];
    const Bmods = [null, ...item.B.vals.map((v) => (item.B.toggle ? { toggle: v } : { attr: item.B.attr, val: v }))];
    const raw = [];
    Amods.forEach((am, ai) => Bmods.forEach((bm, bi) => {
      const why = [ai ? item.A.why : null, bi ? item.B.why[bi - 1] : null].filter(Boolean);
      raw.push({ cell: apply(apply(key, am), bm), isKey: !ai && !bi, why: why.join(" + ") });
    }));
    const order = seededOrder(raw.length, item.id);
    const options = order.map((i) => raw[i]);
    return { grid, key, options, keyIndex: options.findIndex((o) => o.isKey) };
  }

  /* ------------------------------------------------------------------
   * Pemeriksaan: apakah ada aturan alternatif yang membuat pengecoh juga benar?
   * Untuk setiap atribut, dicoba pustaka aturan (per baris dan per kolom). Sebuah aturan
   * "cocok" bila berlaku pada dua baris (atau kolom) pertama; opsi dianggap sah untuk
   * atribut itu bila ada aturan cocok yang juga berlaku pada baris/kolom ketiga.
   * ------------------------------------------------------------------ */
  function scalarRuleHolds(rows, attr) {
    // rows: tiga larik [v0,v1,v2]; dua yang pertama penuh. Kembalikan fungsi pemeriksa baris ketiga.
    const d = (a, b) => (attr === "rot" ? norm360(b - a) : b - a);
    const tests = [];
    const [r0, r1] = rows;
    if (r0[0] === r0[1] && r0[1] === r0[2] && r1[0] === r1[1] && r1[1] === r1[2]) tests.push((r) => r[0] === r[1] && r[1] === r[2]);
    const k0 = d(r0[0], r0[1]);
    if (k0 !== 0 && d(r0[1], r0[2]) === k0 && d(r1[0], r1[1]) === k0 && d(r1[1], r1[2]) === k0) tests.push((r) => d(r[0], r[1]) === k0 && d(r[1], r[2]) === k0);
    const s0 = new Set(r0), s1 = new Set(r1);
    if (s0.size === 3 && s1.size === 3 && [...s0].every((x) => s1.has(x))) tests.push((r) => new Set(r).size === 3 && r.every((x) => s0.has(x)));
    if (attr === "count") {
      if (r0[2] === r0[0] + r0[1] && r1[2] === r1[0] + r1[1]) tests.push((r) => r[2] === r[0] + r[1]);
      if (r0[2] === r0[0] - r0[1] && r1[2] === r1[0] - r1[1]) tests.push((r) => r[2] === r[0] - r[1]);
    }
    return tests;
  }

  function setRuleHolds(rows) {
    const tests = [];
    const [r0, r1] = rows;
    for (const op of ["or", "xor", "and", "sub"]) {
      if (sameVal(sortSet(setOp[op](r0[0], r0[1])), r0[2]) && sameVal(sortSet(setOp[op](r1[0], r1[1])), r1[2])) {
        tests.push((r) => sameVal(sortSet(setOp[op](r[0], r[1])), sortSet(r[2])));
      }
    }
    if (sameVal(r0[0], r0[1]) && sameVal(r0[1], r0[2]) && sameVal(r1[0], r1[1]) && sameVal(r1[1], r1[2])) tests.push((r) => sameVal(r[0], r[1]) && sameVal(r[1], sortSet(r[2])));
    return tests;
  }

  function attrAccepts(full, attr, candidate) {
    // full: 3x3 nilai atribut (sel [2][2] diganti kandidat)
    const g = full.map((row) => row.slice());
    g[2][2] = candidate;
    const rows = g, cols = [0, 1, 2].map((c) => [g[0][c], g[1][c], g[2][c]]);
    for (const lines of [rows, cols]) {
      const tests = attr === "lines" ? setRuleHolds(lines) : scalarRuleHolds(lines, attr);
      if (tests.some((t) => t(lines[2]))) return true;
    }
    return false;
  }

  function check(item) {
    const b = build(item);
    const issues = [];
    const attrs = Object.keys(item.attrs);
    const full = [0, 1, 2].map((r) => [0, 1, 2].map((c) => cellAt(item, r, c)));
    const valid = b.options.map((o) => attrs.every((a) => attrAccepts(full.map((row) => row.map((cl) => cl[a])), a, o.cell[a])));
    if (!valid[b.keyIndex]) issues.push("Kunci tidak dikenali oleh pustaka aturan");
    valid.forEach((v, i) => { if (v && i !== b.keyIndex) issues.push(`Opsi ${String.fromCharCode(65 + i)} juga memenuhi suatu aturan alternatif`); });
    for (let i = 0; i < b.options.length; i++) for (let j = i + 1; j < b.options.length; j++) if (sameCell(b.options[i].cell, b.options[j].cell)) issues.push(`Opsi ${i + 1} dan ${j + 1} identik`);
    b.options.forEach((o, i) => {
      if (o.cell.count !== undefined && (o.cell.count < 1 || o.cell.count > 6)) issues.push(`Opsi ${i + 1}: jumlah di luar 1–6`);
    });
    // Heuristik "paling mirip dengan opsi lain": kunci tidak boleh unggul sendirian.
    const sim = b.options.map((o) => b.options.reduce((s, p) => s + (p === o ? 0 : attrs.filter((a) => sameVal(o.cell[a], p.cell[a])).length), 0));
    const max = Math.max(...sim);
    if (sim[b.keyIndex] === max && sim.filter((s) => s === max).length === 1) issues.push("Kunci dapat ditebak dengan heuristik kemiripan antaropsi");
    return { ok: issues.length === 0, issues, build: b };
  }

  AKD.matriks = { build, check, cellAt, seededOrder };
})(typeof window !== "undefined" ? window : globalThis);
