/* Pemeriksaan otomatis bank butir.
 * Dipakai oleh halaman telaah (browser) dan tools/periksa.js (Node).
 *
 * Pemeriksaan ini menangkap kesalahan mekanis: kunci salah hitung, opsi kembar, jawaban
 * alternatif yang sah menurut aturan formal, ketidakseimbangan kunci, pelanggaran batasan
 * stimulus. Pemeriksaan ini TIDAK menggantikan telaah ahli bahasa dan isi, dan tidak
 * mengatakan apa pun tentang kesulitan atau daya pembeda yang sebenarnya.
 */
(function (G) {
  "use strict";
  const AKD = (G.AKD = G.AKD || {});

  /* ------------------------- Evaluator P2 ------------------------- */
  function perms(arr) {
    if (arr.length <= 1) return [arr];
    return arr.flatMap((x, i) => perms([...arr.slice(0, i), ...arr.slice(i + 1)]).map((p) => [x, ...p]));
  }
  function evalUrut(m) {
    const n = m.entitas.length;
    const holds = (c, pos) => {
      const [op, a, b] = c;
      switch (op) {
        case "lt": return pos[a] < pos[b];
        case "gt": return pos[a] > pos[b];
        case "notgt": return !(pos[a] > pos[b]);
        case "pos": return pos[a] === b;
        case "next": return pos[a] === pos[b] + 1;
        case "adj": return Math.abs(pos[a] - pos[b]) === 1;
        case "notadj": return Math.abs(pos[a] - pos[b]) !== 1;
        case "odd": return pos[a] % 2 === 1;
        default: throw new Error(`Relasi urut tidak dikenal: ${op}`);
      }
    };
    const out = [];
    for (const p of perms([...Array(n).keys()].map((i) => i + 1))) {
      const pos = Object.fromEntries(m.entitas.map((e, i) => [e, p[i]]));
      if (m.premis.every((c) => holds(c, pos))) out.push(holds(m.pernyataan, pos));
    }
    return out;
  }
  function evalProp(m) {
    const ev = (f, v) => {
      if (typeof f === "string") return v[f];
      const [op, ...xs] = f;
      if (op === "not") return !ev(xs[0], v);
      if (op === "imp") return !ev(xs[0], v) || ev(xs[1], v);
      if (op === "iff") return ev(xs[0], v) === ev(xs[1], v);
      if (op === "and") return xs.every((x) => ev(x, v));
      if (op === "or") return xs.some((x) => ev(x, v));
      throw new Error(`Operator tidak dikenal: ${op}`);
    };
    const out = [];
    for (let mask = 0; mask < 1 << m.atom.length; mask++) {
      const v = Object.fromEntries(m.atom.map((a, i) => [a, !!(mask & (1 << i))]));
      if (m.premis.every((p) => ev(p, v))) out.push(ev(m.pernyataan, v));
    }
    return out;
  }
  function evalSet(m, existential) {
    const S = m.himpunan, ind = m.individu || [], R = 1 << S.length;
    const has = (region, set) => !!(region & (1 << S.indexOf(set)));
    const out = [];
    for (let ne = 0; ne < 1 << R; ne++) {
      const regions = [...Array(R).keys()].filter((r) => ne & (1 << r));
      if (existential && !S.every((s) => regions.some((r) => has(r, s)))) continue;
      const assign = (k, cur) => {
        if (k === ind.length) {
          const holds = (c) => {
            const [op, a, b] = c;
            switch (op) {
              case "all": return !regions.some((r) => has(r, a) && !has(r, b));
              case "no": return !regions.some((r) => has(r, a) && has(r, b));
              case "some": return regions.some((r) => has(r, a) && has(r, b));
              case "somenot": return regions.some((r) => has(r, a) && !has(r, b));
              case "in": return has(cur[a], b);
              case "notin": return !has(cur[a], b);
              default: throw new Error(`Relasi himpunan tidak dikenal: ${op}`);
            }
          };
          if (m.premis.every(holds)) out.push(holds(m.pernyataan));
          return;
        }
        for (const r of regions) assign(k + 1, { ...cur, [ind[k]]: r });
      };
      assign(0, {});
    }
    return out;
  }
  const verdict = (vals) => (!vals.length ? "KONTRADIKSI" : vals.every(Boolean) ? "B" : vals.every((v) => !v) ? "S" : "T");

  function checkP2(item) {
    const m = item.model, issues = [];
    let v;
    if (m.jenis === "urut") v = verdict(evalUrut(m));
    else if (m.jenis === "proposisi") v = verdict(evalProp(m));
    else {
      v = verdict(evalSet(m, false));
      const v2 = verdict(evalSet(m, true));
      if (v !== v2) issues.push(`Jawaban bergantung pada praanggapan bahwa setiap kelompok tidak kosong (${v} vs ${v2})`);
    }
    if (v === "KONTRADIKSI") issues.push("Premis saling bertentangan");
    else if (v !== item.kunci) issues.push(`Model formal menghasilkan ${v}, kunci tertulis ${item.kunci}`);
    return { ok: !issues.length, issues, info: `model: ${v}` };
  }

  /* ------------------------- Pilihan ganda teks ------------------------- */
  const num = (s) => {
    const t = String(s).replace(/Rp|jam|tahun/g, "").replace(/\./g, "").replace(",", ".").trim();
    return /^-?\d+(\.\d+)?$/.test(t) ? parseFloat(t) : NaN;
  };
  function checkPG(item, nOpts = 5) {
    const issues = [];
    if (item.opts.length !== nOpts) issues.push(`Jumlah opsi ${item.opts.length}, seharusnya ${nOpts}`);
    if (new Set(item.opts.map((o) => o.trim().toLowerCase())).size !== item.opts.length) issues.push("Ada opsi kembar");
    if (item.why && item.why.length !== item.opts.length) issues.push("Jumlah alasan pengecoh tidak sesuai jumlah opsi");
    if (item.why && item.why.slice(1).some((w) => !w)) issues.push("Ada pengecoh tanpa alasan");
    if (item.stem && /\*\*/.test(item.stem) && (item.stem.match(/\*\*/g) || []).length !== 2) issues.push("Penanda kata sasaran tidak seimbang");
    if (typeof item.cek === "function") {
      const c = item.cek();
      if (Math.abs(c - item.nilai) > 1e-9) issues.push(`Hitung ulang = ${c}, nilai kunci = ${item.nilai}`);
      const k = num(item.opts[0]);
      if (!Number.isNaN(k) && Math.abs(k - item.nilai) > 1e-9) issues.push(`Teks kunci (${item.opts[0]}) tidak sama dengan nilai ${item.nilai}`);
      item.opts.slice(1).forEach((o) => { const d = num(o); if (!Number.isNaN(d) && Math.abs(d - item.nilai) < 1e-9) issues.push(`Pengecoh '${o}' bernilai sama dengan kunci`); });
    }
    return { ok: !issues.length, issues };
  }
  /** Urutan tampil opsi: posisi kunci diputar seimbang menurut nomor urut butir dalam subtes
   *  (A–E bergiliran), urutan pengecoh diacak deterministik per butir. Sama untuk semua peserta. */
  const BAL = [2, 0, 4, 1, 3];
  function displayOrder(item, idx) {
    const n = item.opts.length;
    const keyPos = BAL[idx % BAL.length] % n;
    const rest = AKD.matriks.seededOrder(n - 1, item.id).map((i) => i + 1);
    const order = [...rest.slice(0, keyPos), 0, ...rest.slice(keyPos)];
    return { order, keyPos };
  }

  /* ------------------------- Spasial ------------------------- */
  function checkS1(t, poly) {
    const issues = [];
    if (!poly[t.bentuk]) issues.push("Bentuk tidak dikenal");
    if ((t.kunci === "cermin") !== !!t.cermin) issues.push("Kunci tidak sesuai dengan status cermin");
    return { ok: !issues.length, issues };
  }
  function checkS2(item) {
    const { kubus, gambar } = AKD;
    const issues = [];
    let faces;
    try { faces = kubus.fold(item.cells); } catch (e) { return { ok: false, issues: [e.message] }; }
    if (new Set(item.cells.map((c) => c.g)).size !== 6) issues.push("Glif sisi tidak unik");
    item.opsi.forEach((v, i) => {
      const valid = kubus.isValidView(faces, v, gambar.symK);
      if (i === item.kunci && !valid) issues.push("Kunci tidak dapat dibentuk dari jaring");
      if (i !== item.kunci && valid) issues.push(`Opsi ${String.fromCharCode(65 + i)} juga dapat dibentuk dari jaring`);
    });
    for (let i = 0; i < item.opsi.length; i++) for (let j = i + 1; j < item.opsi.length; j++) if (kubus.sameView(item.opsi[i], item.opsi[j], faces, gambar.symK)) issues.push(`Opsi ${i + 1} dan ${j + 1} tampak sama`);
    return { ok: !issues.length, issues };
  }

  /* ------------------------- Memori & kecepatan ------------------------- */
  function checkDigits(t) {
    const s = t.urutan || t, issues = [];
    if (t.panjang && s.length !== t.panjang) issues.push("Panjang tidak sesuai");
    if (new Set(s).size !== s.length) issues.push("Ada angka berulang");
    if (s.some((d, i) => i && Math.abs(d - s[i - 1]) === 1)) issues.push("Ada pasangan angka berurutan");
    return { ok: !issues.length, issues };
  }
  function checkLoc(t) {
    const s = t.urutan || t, issues = [];
    if (new Set(s).size !== s.length) issues.push("Ada kotak berulang");
    if (s.some((x) => x < 0 || x > 15)) issues.push("Indeks kotak di luar grid");
    return { ok: !issues.length, issues };
  }
  function checkM3(set) {
    const issues = [];
    set.unsur.forEach((u, i) => {
      const m = u.soal.teks.match(/^(\d+) ([+−]) (\d+) = (-?\d+)$/);
      if (!m) { issues.push(`Format hitungan ${i + 1} tidak dikenali`); return; }
      const val = m[2] === "+" ? +m[1] + +m[3] : +m[1] - +m[3];
      if ((val === +m[4]) !== u.soal.benar) issues.push(`Status benar/salah hitungan ${i + 1} keliru`);
    });
    if (new Set(set.unsur.map((u) => u.huruf)).size !== set.unsur.length) issues.push("Huruf berulang dalam satu set");
    return { ok: !issues.length, issues };
  }
  function checkK1(t) {
    const diff = t.kiri.map((g, i) => g !== t.kanan[i]).filter(Boolean).length;
    const ok = (t.kunci === "sama" && diff === 0) || (t.kunci === "beda" && diff === 1);
    return { ok, issues: ok ? [] : ["Kunci sama/beda tidak sesuai"] };
  }
  function checkK2(t) {
    const issues = [];
    const present = t.baris.some((g) => t.target.includes(g));
    if (present !== (t.kunci === "ada")) issues.push("Kunci ada/tidak tidak sesuai");
    if (new Set(t.baris).size !== t.baris.length) issues.push("Ada simbol kembar dalam deret");
    return { ok: !issues.length, issues };
  }

  /* ------------------------- Ringkasan ------------------------- */
  function tally(arr, f) { const o = {}; arr.forEach((x) => { const k = f(x); o[k] = (o[k] || 0) + 1; }); return o; }

  /** Jalankan semua pemeriksaan. Kembalikan { hasil: {kode: {id: {ok, issues}}}, catatan: [] }. */
  function runAll(bank) {
    const hasil = {}, catatan = [];
    const put = (kode, id, r) => { (hasil[kode] ||= {})[id] = r; };
    const est = (kode, items) => catatan.push(`${kode}: kesulitan perkiraan ${JSON.stringify(tally(items, (b) => b.est))}; bank ${items.length} butir, bentuk peserta ${bank[kode].targetButir ?? "—"}.`);

    for (const k of ["V1", "V2", "P3"]) {
      bank[k].butir.forEach((b) => put(k, b.id, checkPG(b)));
      (bank[k].latihan || []).forEach((b) => put(k, b.id, checkPG(b)));
      est(k, bank[k].butir);
      catatan.push(`${k}: posisi kunci tampil (A–E) ${JSON.stringify(tally(bank[k].butir.map((b, i) => displayOrder(b, i).keyPos), (p) => "ABCDE"[p]))}.`);
    }
    bank.V3.butir.forEach((b) => put("V3", b.id, { ok: !!(b.skor2?.length && b.skor1?.length && b.skor0?.length), issues: b.skor2?.length && b.skor1?.length && b.skor0?.length ? [] : ["Rubrik belum lengkap"] }));
    est("V3", bank.V3.butir);

    [...bank.P1.butir, ...bank.P1.latihan].forEach((b) => { const r = AKD.matriks.check(b); put("P1", b.id, { ok: r.ok, issues: r.issues }); });
    est("P1", bank.P1.butir);
    catatan.push(`P1: posisi kunci tampil (A–F) ${JSON.stringify(tally(bank.P1.butir, (b) => "ABCDEF"[AKD.matriks.build(b).keyIndex]))}.`);

    [...bank.P2.butir, ...bank.P2.latihan].forEach((b) => put("P2", b.id, checkP2(b)));
    est("P2", bank.P2.butir);
    catatan.push(`P2: sebaran kunci ${JSON.stringify(tally(bank.P2.butir, (b) => b.kunci))} (B = pasti benar, S = pasti salah, T = tidak dapat ditentukan).`);

    [...bank.S1.butir, ...bank.S1.latihan].forEach((t) => put("S1", t.id, checkS1(t, bank.POLIOMINO)));
    est("S1", bank.S1.butir);
    catatan.push(`S1: sebaran kunci ${JSON.stringify(tally(bank.S1.butir, (t) => t.kunci))}.`);
    [...bank.S2.butir, ...bank.S2.latihan].forEach((b) => put("S2", b.id, checkS2(b)));
    est("S2", bank.S2.butir);
    catatan.push(`S2: posisi kunci (A–D) ${JSON.stringify(tally(bank.S2.butir, (b) => "ABCD"[b.kunci]))}.`);

    [...bank.M1.maju, ...bank.M1.mundur].forEach((t) => put("M1", t.id, checkDigits(t)));
    [...bank.M1.latihanMaju, ...bank.M1.latihanMundur].forEach((s, i) => put("M1", `M1-L${i + 1}`, checkDigits(s)));
    bank.M2.butir.forEach((t) => put("M2", t.id, checkLoc(t)));
    [...bank.M3.butir, bank.M3.latihanGabung].forEach((s) => put("M3", s.id, checkM3(s)));
    const eqs = bank.M3.butir.flatMap((s) => s.unsur);
    catatan.push(`M3: ${eqs.length} hitungan, ${eqs.filter((u) => u.soal.benar).length} benar dan ${eqs.filter((u) => !u.soal.benar).length} salah.`);

    bank.K1.butir.forEach((t, i) => put("K1", `K1-${i + 1}`, checkK1(t)));
    bank.K2.butir.forEach((t, i) => put("K2", `K2-${i + 1}`, checkK2(t)));
    catatan.push(`K1: ${JSON.stringify(tally(bank.K1.butir, (t) => t.kunci))}; K2: ${JSON.stringify(tally(bank.K2.butir, (t) => t.kunci))}; K3: ${JSON.stringify(tally(bank.K3.butir, (t) => t.arah))}.`);
    return { hasil, catatan };
  }

  AKD.periksa = { runAll, checkP2, checkPG, checkS2, displayOrder, verdict, evalSet };
})(typeof window !== "undefined" ? window : globalThis);
