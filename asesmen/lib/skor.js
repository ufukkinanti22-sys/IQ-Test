/* Penskoran deskriptif (Tahap 4).
 *
 * Masukan: objek sesi hasil ekspor aplikasi pelaksanaan (JSON) dan bank butir.
 * Keluaran: skor mentah dan ketepatan per subtes, pola kesalahan, faktor pembatas,
 * dan temuan deskriptif yang terbatas pada tugas yang diberikan.
 *
 * Sengaja TIDAK dihitung: IQ, skor standar, persentil, usia mental, interval kepercayaan,
 * kategori kemampuan, skor gabungan ranah, atau perbandingan antarranah. Belum ada norma
 * dan bukti reliabilitas yang membenarkan angka-angka itu.
 */
(function (G) {
  "use strict";
  const AKD = (G.AKD = G.AKD || {});
  const VERSI_SKOR = "0.1.0";

  const RANAH = [
    { kode: "VER", nama: "Pemahaman verbal", sub: ["V1", "V2", "V3"] },
    { kode: "PC", nama: "Penalaran cair", sub: ["P1", "P2", "P3"] },
    { kode: "VS", nama: "Visual-spasial", sub: ["S1", "S2"] },
    { kode: "MK", nama: "Memori kerja", sub: ["M1", "M2", "M3"] },
    { kode: "KP", nama: "Kecepatan pemrosesan", sub: ["K3", "K1", "K2"] },
  ];

  /* ------------------------- Bantu ------------------------- */
  const adaJawaban = (r) => r.jawaban !== null && r.jawaban !== undefined && r.jawaban !== "";
  const median = (xs) => {
    const a = xs.filter((x) => Number.isFinite(x)).sort((p, q) => p - q);
    if (!a.length) return null;
    const m = Math.floor(a.length / 2);
    return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
  };
  const bulat = (x, d = 0) => (x === null || x === undefined || !Number.isFinite(x) ? null : Math.round(x * 10 ** d) / 10 ** d);
  const persen = (a, b) => (b ? bulat((100 * a) / b) : null);
  const detik = (ms) => (ms === null || ms === undefined ? "—" : `${bulat(ms / 1000, 1).toString().replace(".", ",")} detik`);
  const msTeks = (ms) => (ms === null || ms === undefined ? "—" : `${Math.round(ms)} ms`);
  const menitDetik = (ms) => {
    if (ms === null || ms === undefined) return "—";
    const s = Math.round(ms / 1000);
    return s >= 60 ? `${Math.floor(s / 60)} menit ${s % 60} detik` : `${s} detik`;
  };
  const dari = (a, b) => `${a} dari ${b}`;
  const hitung = (xs) => xs.reduce((m, x) => ((m[x] = (m[x] || 0) + 1), m), {});
  const rtBersih = (rs) => rs.filter((r) => r.benar && !r.terganggu).map((r) => r.waktuMs);

  /** Bandingkan jawaban urutan dengan kunci; kembalikan jenis kesalahan. */
  function jenisSalahUrutan(jaw, kunci, maju) {
    const j = jaw ? String(jaw).split(" ").filter(Boolean) : [];
    const k = String(kunci).split(" ");
    if (j.length === k.length && j.every((x, i) => x === k[i])) return "benar";
    if (!j.length) return "kosong";
    if (maju && j.length === maju.length && j.every((x, i) => x === maju[i])) return "tidak dibalik";
    const sk = [...k].sort().join(), sj = [...j].sort().join();
    if (sk === sj) return "unsur benar, urutan tertukar";
    if (j.length < k.length && j.every((x) => k.includes(x))) return "ada unsur terlewat";
    if (j.length > k.length) return "ada unsur tambahan";
    return "ada unsur salah";
  }

  /* ------------------------- Penilai per format ------------------------- */

  /** V1, V2, P1, P2, P3, S2: soal pilihan ganda berbatas waktu. */
  function nilaiPG(kode, h, bank) {
    const s = bank[kode];
    const rs = h.respons || [];
    const n = rs.length;
    const dijawab = rs.filter(adaJawaban);
    const benar = rs.filter((r) => r.benar === true);
    const salah = dijawab.filter((r) => r.benar !== true);
    const tidakDibuka = rs.filter((r) => !r.kunjungan).length;
    const cepat = dijawab.filter((r) => r.rtPertamaMs !== null && r.rtPertamaMs !== undefined && r.rtPertamaMs < 2000).length;
    const jangkar = rs.filter((r) => r.jangkar);
    const skor = {
      disajikan: n, dijawab: dijawab.length, benar: benar.length, salah: salah.length, kosong: n - dijawab.length,
      tidakDibuka, persenBenarDariDisajikan: persen(benar.length, n), persenBenarDariDijawab: persen(benar.length, dijawab.length),
      benarJangkar: jangkar.filter((r) => r.benar === true).length, jumlahJangkar: jangkar.length,
      durasiMs: bulat(h.durasiIntiMs), batasMs: bulat(h.batasMs), waktuHabis: !!h.waktuHabis,
      medianWaktuButirMs: bulat(median(dijawab.map((r) => r.waktuMs))), gantiJawaban: rs.reduce((a, r) => a + (r.ganti || 0), 0), jawabanSangatCepat: cepat,
    };
    const tampil = [
      ["Skor mentah (jawaban benar)", dari(skor.benar, n)],
      ["Dijawab / salah / kosong", `${skor.dijawab} / ${skor.salah} / ${skor.kosong}`],
      ["Ketepatan dari soal yang dijawab", skor.persenBenarDariDijawab === null ? "—" : `${skor.persenBenarDariDijawab}%`],
      ["Waktu dipakai", `${menitDetik(h.durasiIntiMs)} dari ${menitDetik(h.batasMs)}${h.waktuHabis ? " (waktu habis)" : ""}`],
      ["Median waktu per soal yang dijawab", detik(skor.medianWaktuButirMs)],
      ["Butir jangkar benar", dari(skor.benarJangkar, skor.jumlahJangkar)],
    ];
    const pola = [];
    if (salah.length) {
      if (kode === "P2") {
        const T = salah.filter((r) => r.jawaban === "T").length;
        const pasti = salah.filter((r) => r.jawaban !== "T");
        const pastiPadahalT = pasti.filter((r) => itemDari(s, r.id)?.kunci === "T").length;
        if (T) pola.push(`${T} kali memilih "Tidak dapat ditentukan" padahal kesimpulan dapat dipastikan dari premis.`);
        if (pastiPadahalT) pola.push(`${pastiPadahalT} kali memilih jawaban pasti (benar/salah) padahal premis tidak cukup untuk memastikan.`);
        const tertukar = pasti.length - pastiPadahalT;
        if (tertukar) pola.push(`${tertukar} kali tertukar antara "Pasti benar" dan "Pasti salah".`);
      } else if (kode === "S2") {
        const jenis = hitung(salah.map((r) => r.pengecoh || "lain"));
        for (const [j, c] of Object.entries(jenis)) pola.push(`${c} kali memilih pengecoh jenis "${j}"${s.jenisPengecoh?.[j] ? ` (${s.jenisPengecoh[j].toLowerCase()})` : ""}.`);
      } else {
        for (const r of salah) pola.push(`${r.id}: memilih ${r.huruf}${r.pengecoh ? ` — ${r.pengecoh}` : ""}.`);
      }
    }
    if (tidakDibuka) pola.push(`${tidakDibuka} soal tidak pernah dibuka sebelum bagian berakhir.`);
    if (cepat >= 3) pola.push(`${cepat} jawaban pertama diberikan dalam waktu kurang dari 2 detik (ambang heuristik; bisa menandakan menebak).`);
    const temuan = `${s.nama}: ${skor.benar} dari ${n} soal dijawab benar${skor.kosong ? `, ${skor.kosong} tidak dijawab` : ""}${h.waktuHabis ? ", waktu habis sebelum bagian diakhiri" : ""}.`;
    return { skor, tampil, pola, temuan };
  }
  function itemDari(s, id) { return (s.butir || []).find((b) => b.id === id); }

  /** V3: jawaban terbuka, dinilai manual dengan rubrik 0/1/2. */
  function nilaiV3(h, bank, penilaian) {
    const s = bank.V3;
    const rs = h.respons || [];
    const akhir = penilaian?.akhir || {};
    const dinilai = rs.filter((r) => akhir[r.id] !== undefined && akhir[r.id] !== null);
    const lengkap = rs.length > 0 && dinilai.length === rs.length;
    const total = dinilai.reduce((a, r) => a + Number(akhir[r.id]), 0);
    const dist = hitung(dinilai.map((r) => Number(akhir[r.id])));
    const kosong = rs.filter((r) => !adaJawaban(r)).length;
    const p = penilaian?.penilai || [];
    let sepakat = null, dibandingkan = 0;
    if (p.length >= 2) {
      const [a, b] = p;
      const ids = rs.map((r) => r.id).filter((id) => a.skor?.[id] !== undefined && b.skor?.[id] !== undefined);
      dibandingkan = ids.length;
      sepakat = ids.filter((id) => Number(a.skor[id]) === Number(b.skor[id])).length;
    }
    const skor = {
      disajikan: rs.length, dijawab: rs.length - kosong, kosong, dinilai: dinilai.length, lengkap,
      skorMentah: lengkap ? total : null, skorMaksimum: rs.length * 2, jumlahSkor2: dist[2] || 0, jumlahSkor1: dist[1] || 0, jumlahSkor0: dist[0] || 0,
      penilaiSepakat: sepakat, butirDibandingkan: dibandingkan, durasiMs: bulat(h.durasiIntiMs), batasMs: bulat(h.batasMs), waktuHabis: !!h.waktuHabis,
      tempel: rs.filter((r) => r.tempel).length,
    };
    const tampil = [
      ["Skor mentah (rubrik 0/1/2)", lengkap ? `${total} dari ${skor.skorMaksimum}` : `belum lengkap dinilai (${dinilai.length} dari ${rs.length} butir)`],
      ["Sebaran skor butir", lengkap ? `skor 2: ${skor.jumlahSkor2}, skor 1: ${skor.jumlahSkor1}, skor 0: ${skor.jumlahSkor0}` : "—"],
      ["Kesepakatan dua penilai", sepakat === null ? "belum ada dua penilai" : `${sepakat} dari ${dibandingkan} butir sama persis`],
      ["Tidak dijawab", String(kosong)],
      ["Waktu dipakai", `${menitDetik(h.durasiIntiMs)} dari ${menitDetik(h.batasMs)}${h.waktuHabis ? " (waktu habis)" : ""}`],
    ];
    const pola = [];
    if (lengkap && skor.jumlahSkor1 > skor.jumlahSkor2) pola.push("Lebih banyak jawaban menyebut kesamaan konkret atau sebagian (skor 1) daripada kategori umum (skor 2).");
    if (skor.tempel) pola.push(`${skor.tempel} jawaban berisi teks yang ditempel (paste).`);
    if (!lengkap) pola.push("Penilaian manual belum lengkap; skor mentah V3 belum dapat dilaporkan.");
    const temuan = lengkap ? `${s.nama}: skor mentah ${total} dari ${skor.skorMaksimum} menurut rubrik.` : `${s.nama}: belum dinilai lengkap.`;
    return { skor, tampil, pola, temuan, jawaban: rs.map((r) => ({ id: r.id, jawaban: r.jawaban, skor: akhir[r.id] ?? null })) };
  }

  /** S1: rotasi mental, sama/cermin. */
  function nilaiS1(h, bank) {
    const s = bank.S1;
    const rs = h.respons || [];
    const total = s.butir.length;
    const benar = rs.filter((r) => r.benar).length;
    const perSudut = {};
    for (const r of rs) {
      const k = r.selisihSudut;
      perSudut[k] = perSudut[k] || { n: 0, benar: 0, rt: [] };
      perSudut[k].n++;
      if (r.benar) { perSudut[k].benar++; if (!r.terganggu) perSudut[k].rt.push(r.waktuMs); }
    }
    const sama = rs.filter((r) => !r.cermin), cermin = rs.filter((r) => r.cermin);
    const jawabSama = rs.filter((r) => r.jawaban === "sama").length;
    const skor = {
      disajikan: total, dijawab: rs.length, benar, salah: rs.length - benar, belumTerjawab: total - rs.length,
      persenBenarDariDijawab: persen(benar, rs.length), medianRTBenarMs: bulat(median(rtBersih(rs))),
      benarSama: sama.filter((r) => r.benar).length, nSama: sama.length, benarCermin: cermin.filter((r) => r.benar).length, nCermin: cermin.length,
      proporsiJawabSama: persen(jawabSama, rs.length), waktuHabis: !!h.waktuHabis, durasiMs: bulat(h.durasiIntiMs), batasMs: bulat(h.batasMs),
      perSudut: Object.fromEntries(Object.entries(perSudut).map(([k, v]) => [k, { dijawab: v.n, benar: v.benar, medianRTBenarMs: bulat(median(v.rt)) }])),
    };
    const tampil = [
      ["Skor mentah (jawaban benar)", dari(benar, total)],
      ["Dijawab sebelum batas waktu", dari(rs.length, total)],
      ["Ketepatan dari yang dijawab", skor.persenBenarDariDijawab === null ? "—" : `${skor.persenBenarDariDijawab}%`],
      ["Median waktu respons benar", msTeks(skor.medianRTBenarMs)],
      ["Pasangan sama / cermin benar", `${skor.benarSama} dari ${skor.nSama} / ${skor.benarCermin} dari ${skor.nCermin}`],
      ...Object.entries(skor.perSudut).sort((a, b) => a[0] - b[0]).map(([k, v]) => [`Selisih ${k}°`, `${v.benar} dari ${v.dijawab} benar, median ${msTeks(v.medianRTBenarMs)}`]),
    ];
    const pola = [];
    if (rs.length >= 8 && (skor.proporsiJawabSama >= 75 || skor.proporsiJawabSama <= 25)) pola.push(`Jawaban condong ke satu pilihan: ${skor.proporsiJawabSama}% menjawab "sama" (proporsi kunci "sama" 50%).`);
    if (skor.belumTerjawab) pola.push(`${skor.belumTerjawab} pasangan belum dikerjakan saat batas ${menitDetik(h.batasMs)} tercapai.`);
    pola.push("Perbandingan antarsudut hanya bersifat deskriptif: tiap sudut berisi 8 percobaan, terlalu sedikit untuk kesimpulan.");
    const temuan = `${s.nama}: ${benar} dari ${total} pasangan dijawab benar${skor.belumTerjawab ? ` (${skor.belumTerjawab} belum dikerjakan saat waktu habis)` : ""}.`;
    return { skor, tampil, pola, temuan };
  }

  /** Rentang (M1 maju/mundur, M2). */
  function ringkasRentang(rs, kunciDari) {
    const benar = rs.filter((r) => r.benar);
    const terpanjang = benar.reduce((m, r) => Math.max(m, r.panjang), 0);
    const salah = rs.filter((r) => !r.benar).map((r) => {
      const k = r.kunci ?? kunciDari(r);
      const maju = r.bagian === "mundur" ? String(k).split(" ").reverse() : null;
      return jenisSalahUrutan(r.jawaban, k, maju);
    });
    return { percobaan: rs.length, benar: benar.length, rentangTerpanjang: terpanjang || null, panjangTerakhir: rs.length ? rs[rs.length - 1].panjang : null, jenisSalah: hitung(salah) };
  }
  function nilaiM1(h, bank) {
    const s = bank.M1;
    const cari = (r) => { const t = [...s.maju, ...s.mundur].find((x) => x.id === r.id); return t ? (r.bagian === "mundur" ? [...t.urutan].reverse() : t.urutan).join(" ") : ""; };
    const rs = h.respons || [];
    const maju = ringkasRentang(rs.filter((r) => r.bagian === "maju"), cari);
    const mundur = ringkasRentang(rs.filter((r) => r.bagian === "mundur"), cari);
    const skor = { maju, mundur, benarTotal: maju.benar + mundur.benar };
    const maks = (a) => Math.max(...a.map((t) => t.panjang));
    const tampil = [
      ["Maju: percobaan benar", dari(maju.benar, maju.percobaan) + " percobaan yang diberikan"],
      ["Maju: rentang terpanjang yang benar", maju.rentangTerpanjang ? `${maju.rentangTerpanjang} angka (maksimum ${maks(s.maju)})` : "—"],
      ["Mundur: percobaan benar", dari(mundur.benar, mundur.percobaan) + " percobaan yang diberikan"],
      ["Mundur: rentang terpanjang yang benar", mundur.rentangTerpanjang ? `${mundur.rentangTerpanjang} angka (maksimum ${maks(s.mundur)})` : "—"],
    ];
    const pola = [...polaRentang("Maju", maju), ...polaRentang("Mundur", mundur)];
    const temuan = `${s.nama}: urutan maju terpanjang yang benar ${maju.rentangTerpanjang || 0} angka, urutan mundur ${mundur.rentangTerpanjang || 0} angka (dilaporkan terpisah, tidak dijumlahkan menjadi skor ranah).`;
    return { skor, tampil, pola, temuan };
  }
  function nilaiM2(h, bank) {
    const s = bank.M2;
    const cari = (r) => (itemDari(s, r.id)?.urutan || []).join(" ");
    const r = ringkasRentang(h.respons || [], cari);
    const maks = Math.max(...s.butir.map((t) => t.panjang));
    const tampil = [
      ["Percobaan benar", dari(r.benar, r.percobaan) + " percobaan yang diberikan"],
      ["Rentang terpanjang yang benar", r.rentangTerpanjang ? `${r.rentangTerpanjang} kotak (maksimum ${maks})` : "—"],
    ];
    return { skor: r, tampil, pola: polaRentang("", r), temuan: `${s.nama}: urutan terpanjang yang benar ${r.rentangTerpanjang || 0} kotak; ${r.benar} dari ${r.percobaan} percobaan benar.` };
  }
  function polaRentang(label, r) {
    const out = [];
    const pre = label ? `${label}: ` : "";
    for (const [j, c] of Object.entries(r.jenisSalah)) out.push(`${pre}${c} percobaan salah dengan pola "${j}".`);
    if (r.percobaan && r.panjangTerakhir) out.push(`${pre}berhenti pada panjang ${r.panjangTerakhir}.`);
    return out;
  }

  /** M3: hitung dan ingat. */
  function nilaiM3(h, bank) {
    const s = bank.M3;
    const rs = h.respons || [];
    const kredit = rs.map((r) => r.hurufPosisiBenar / r.panjang);
    const totalHitung = rs.reduce((a, r) => a + r.panjang, 0);
    const hitungBenar = rs.reduce((a, r) => a + (r.hitungBenar || 0), 0);
    const habis = rs.reduce((a, r) => a + (r.hitungHabisWaktu || 0), 0);
    const skor = {
      set: rs.length, setTersedia: s.butir.length, kreditParsial: rs.length ? bulat(kredit.reduce((a, b) => a + b, 0) / rs.length, 3) : null,
      hurufPosisiBenar: rs.reduce((a, r) => a + r.hurufPosisiBenar, 0), hurufTotal: totalHitung, setSempurna: rs.filter((r) => r.benar).length,
      hitungBenar, hitungTotal: totalHitung, persenHitungBenar: persen(hitungBenar, totalHitung), hitungHabisWaktu: habis, batasHitungMs: h.batasHitungMs ?? null,
    };
    const perPanjang = {};
    for (const r of rs) { const p = (perPanjang[r.panjang] = perPanjang[r.panjang] || { benar: 0, total: 0 }); p.benar += r.hurufPosisiBenar; p.total += r.panjang; }
    const tampil = [
      ["Huruf diingat pada posisi benar", dari(skor.hurufPosisiBenar, skor.hurufTotal)],
      ["Skor kredit parsial (rata-rata proporsi per set)", skor.kreditParsial === null ? "—" : String(skor.kreditParsial).replace(".", ",")],
      ["Set diingat sempurna", dari(skor.setSempurna, skor.set)],
      ["Ketepatan hitungan", `${dari(hitungBenar, totalHitung)}${skor.persenHitungBenar !== null ? ` (${skor.persenHitungBenar}%)` : ""}`],
      ["Hitungan melewati batas waktu", `${habis} (batas pribadi ${skor.batasHitungMs ? detik(skor.batasHitungMs) : "—"})`],
      ...Object.entries(perPanjang).map(([p, v]) => [`Set ${p} huruf`, `${v.benar} dari ${v.total} huruf pada posisi benar`]),
    ];
    const pola = [];
    if (skor.persenHitungBenar !== null && skor.persenHitungBenar < 85) pola.push(`Ketepatan hitungan ${skor.persenHitungBenar}% (di bawah 85%): peserta mungkin mengorbankan hitungan demi mengingat huruf, sehingga skor huruf sulit ditafsirkan.`);
    const lupa = rs.reduce((a, r) => a + String(r.jawaban || "").split(" ").filter((x) => x === "?").length, 0);
    if (lupa) pola.push(`Tombol "Lupa" dipakai ${lupa} kali.`);
    const temuan = `${s.nama}: ${skor.hurufPosisiBenar} dari ${skor.hurufTotal} huruf diingat pada posisi yang benar, dengan ketepatan hitungan ${skor.persenHitungBenar ?? "—"}%.`;
    return { skor, tampil, pola, temuan };
  }

  /** K1, K2: kecepatan 90 detik. */
  function nilaiKecepatan(kode, h, bank) {
    const s = bank[kode];
    const rs = (h.respons || []).map((r) => ({ ...r, kunci: r.kunci ?? s.butir[Number(String(r.id).split("-")[1]) - 1]?.kunci }));
    const benar = rs.filter((r) => r.benar).length;
    const salah = rs.length - benar;
    const [pos, neg] = kode === "K1" ? ["beda", "sama"] : ["ada", "tidak"];
    const lewat = rs.filter((r) => r.kunci === pos && !r.benar).length;
    const alarm = rs.filter((r) => r.kunci === neg && !r.benar).length;
    const sangatCepat = rs.filter((r) => r.waktuMs < 200).length;
    const skor = {
      dijawab: rs.length, benar, salah, persenBenarDariDijawab: persen(benar, rs.length), medianRTBenarMs: bulat(median(rtBersih(rs))),
      salahPadaTarget: lewat, salahPadaNonTarget: alarm, responsSangatCepat: sangatCepat, batasMs: bulat(h.batasMs), percobaanTersedia: h.percobaanTersedia ?? s.butir.length,
      terganggu: rs.filter((r) => r.terganggu).length,
    };
    const lbl = kode === "K1" ? ["deret berbeda dijawab sama", "deret sama dijawab beda"] : ["target ada dijawab tidak ada", "target tidak ada dijawab ada"];
    const tampil = [
      ["Skor mentah (benar dalam batas waktu)", `${benar} benar`],
      ["Salah", String(salah)],
      ["Dijawab", `${rs.length} dalam ${menitDetik(h.batasMs)}`],
      ["Ketepatan dari yang dijawab", skor.persenBenarDariDijawab === null ? "—" : `${skor.persenBenarDariDijawab}%`],
      ["Median waktu respons benar", msTeks(skor.medianRTBenarMs)],
      [`Jenis salah`, `${lbl[0]}: ${lewat}; ${lbl[1]}: ${alarm}`],
    ];
    const pola = [];
    if (skor.persenBenarDariDijawab !== null && rs.length >= 10 && skor.persenBenarDariDijawab < 80) pola.push(`Ketepatan ${skor.persenBenarDariDijawab}% (di bawah 80%): jumlah benar mungkin mencerminkan strategi cepat tetapi kurang teliti, bukan kecepatan pemrosesan saja.`);
    if (sangatCepat >= 3) pola.push(`${sangatCepat} respons lebih cepat dari 200 ms (kemungkinan menekan sebelum melihat).`);
    if (skor.percobaanTersedia && rs.length >= skor.percobaanTersedia) pola.push("Semua percobaan habis sebelum waktu berakhir (efek plafon).");
    const temuan = `${s.nama}: ${benar} jawaban benar dan ${salah} salah dalam ${menitDetik(h.batasMs)}.`;
    return { skor, tampil, pola, temuan };
  }

  /** K3: waktu reaksi pilihan, sebagai konteks (bukan skor ranah). */
  function nilaiK3(h, bank) {
    const s = bank.K3;
    const rs = h.respons || [];
    const benar = rs.filter((r) => r.benar).length;
    const antisipasi = rs.reduce((a, r) => a + (r.antisipasi || 0), 0);
    const rt = rtBersih(rs);
    const skor = { disajikan: s.butir.length, dijawab: rs.length, benar, salah: rs.length - benar, medianRTBenarMs: bulat(median(rt)), antisipasi, responsLambat: rs.filter((r) => r.waktuMs > 1500).length };
    const tampil = [
      ["Benar", dari(benar, rs.length)],
      ["Median waktu reaksi benar", msTeks(skor.medianRTBenarMs)],
      ["Tekanan sebelum panah muncul", String(antisipasi)],
      ["Respons lebih dari 1,5 detik", String(skor.responsLambat)],
    ];
    const pola = ["Bukan skor ranah. Dipakai sebagai konteks: perkiraan latensi dasar perangkat dan respons motorik untuk membaca K1–K2."];
    if (antisipasi >= 5) pola.push(`${antisipasi} tekanan tombol sebelum panah muncul: peserta cenderung menebak waktu munculnya stimulus.`);
    return { skor, tampil, pola, temuan: `${s.nama}: median waktu reaksi benar ${msTeks(skor.medianRTBenarMs)} pada ${benar} dari ${rs.length} percobaan benar (konteks, bukan skor ranah).` };
  }

  /* ------------------------- Faktor pembatas ------------------------- */
  function faktorPembatas(S, sub) {
    const F = [];
    const tambah = (tingkat, teks) => F.push({ tingkat, teks });
    if (S.mode === "uji-sistem") tambah("berat", "Sesi dijalankan dalam mode uji sistem (waktu dipersingkat). Data ini hanya untuk memeriksa aplikasi dan tidak boleh ditafsirkan.");
    if (S.status !== "selesai") tambah("berat", "Sesi belum selesai.");
    if (S.subtesDibatasi) tambah("perhatikan", `Hanya sebagian subtes dijalankan (${S.subtesDibatasi.join(", ")}).`);
    for (const [k, h] of Object.entries(S.hasil || {})) if (h.status === "terputus") tambah("berat", `${k} terputus di tengah jalan; skornya tidak lengkap dan tidak boleh dibandingkan dengan pengerjaan utuh.`);

    const P = S.peserta || {};
    if (P.diLuarSasaran) tambah("berat", `Usia ${P.usia} tahun berada di luar kelompok sasaran rancangan (18–64 tahun).`);
    if (P.bahasaDominan && P.bahasaDominan !== "Bahasa Indonesia") tambah("perhatikan", `Bahasa dominan: ${P.bahasaDominan}. Skor verbal dan soal cerita dapat dipengaruhi penguasaan bahasa Indonesia.`);
    if (P.kacamata === "Tidak, tetapi seharusnya memakai") tambah("perhatikan", "Peserta seharusnya memakai kacamata tetapi tidak memakainya; tugas visual dapat terpengaruh.");
    if (P.aksesibilitas) tambah("perhatikan", `Kebutuhan aksesibilitas dilaporkan: "${P.aksesibilitas}".`);
    if (P.psikotes === "Ya") tambah("perhatikan", "Peserta mengikuti psikotes dalam 12 bulan terakhir; pengalaman dengan jenis soal serupa dapat memengaruhi hasil.");

    const D = S.perangkat || {};
    if (D.jenis === "Ponsel" || D.jenis === "Tablet") tambah("perhatikan", `Dikerjakan dengan ${D.jenis.toLowerCase()}. Ukuran stimulus dan cara menjawab berbeda dari rancangan utama (laptop/komputer).`);
    if (D.input === "Layar sentuh" || D.penunjukKasar) tambah("perhatikan", "Menjawab dengan layar sentuh: waktu respons tugas kecepatan tidak sebanding dengan papan ketik atau tetikus.");
    if (D.tampilanJelas && D.tampilanJelas !== "Ya") tambah("perhatikan", `Pada cek perangkat, tampilan dinilai: "${D.tampilanJelas}".`);
    if (D.refresh?.hz && D.refresh.hz < 50) tambah("perhatikan", `Laju segar layar terukur rendah (${D.refresh.hz} Hz); ketelitian waktu tampil dan respons berkurang.`);

    const tab = (S.kejadian || []).filter((e) => e.jenis === "tab_tersembunyi");
    if (tab.length) {
      const per = hitung(tab.map((e) => e.subtes || "di luar subtes"));
      tambah("perhatikan", `Halaman tersembunyi (pindah tab/aplikasi) ${tab.length} kali: ${Object.entries(per).map(([k, c]) => `${k} ${c}×`).join(", ")}.`);
    }
    const Q = S.kuesioner || {};
    if (Q.dibantu === "Ya") tambah("berat", "Peserta melaporkan mendapat bantuan orang lain.");
    const alat = [].concat(Q.alat || []);
    if (alat.includes("kalkulator")) tambah("berat", "Peserta melaporkan memakai kalkulator (memengaruhi P3 dan M3).");
    if (alat.includes("catatan-memori")) tambah("berat", "Peserta melaporkan mencatat atau memotret stimulus ingatan (M1–M3 tidak dapat ditafsirkan).");
    if (alat.includes("kamus-pencarian")) tambah("berat", "Peserta melaporkan memakai kamus atau mesin pencari (memengaruhi V1–V3).");
    if (Q.gangguan === "Cukup banyak" || Q.gangguan === "Banyak") tambah("perhatikan", `Gangguan selama pengerjaan: ${Q.gangguan.toLowerCase()}${Q.gangguanKeterangan ? ` (${Q.gangguanKeterangan})` : ""}.`);
    if (Q.masalahTeknis === "Ya") tambah("perhatikan", "Peserta melaporkan masalah teknis atau halaman dimuat ulang.");
    if (Q.jamTidur !== undefined && Q.jamTidur !== "" && Number(Q.jamTidur) < 5) tambah("perhatikan", `Tidur ${Q.jamTidur} jam semalam sebelumnya.`);
    if (Number(Q.lelah) >= 4) tambah("perhatikan", `Tingkat kelelahan dilaporkan ${Q.lelah} dari 5.`);
    if (Q.kesungguhan && Number(Q.kesungguhan) <= 2) tambah("berat", `Kesungguhan dilaporkan ${Q.kesungguhan} dari 5; hasil kemungkinan tidak mencerminkan kemampuan.`);
    if (Q.membingungkan) tambah("perhatikan", `Peserta menyebut bagian yang membingungkan: "${Q.membingungkan}".`);
    if (S.istirahat?.lanjutNanti) tambah("perhatikan", "Sesi B dikerjakan setelah jeda panjang (lanjut nanti).");

    // Faktor dari tugas
    if (sub.M3?.skor.persenHitungBenar !== null && sub.M3?.skor.persenHitungBenar < 85) tambah("perhatikan", "Ketepatan hitungan M3 di bawah 85%.");
    for (const k of ["K1", "K2"]) if (sub[k] && sub[k].skor.persenBenarDariDijawab !== null && sub[k].skor.dijawab >= 10 && sub[k].skor.persenBenarDariDijawab < 80) tambah("perhatikan", `Ketepatan ${k} di bawah 80%.`);
    for (const k of ["V1", "V2", "P1", "P2", "P3", "S2"]) if (sub[k] && sub[k].skor.jawabanSangatCepat >= Math.max(3, sub[k].skor.disajikan / 3)) tambah("perhatikan", `Banyak jawaban sangat cepat pada ${k}; kemungkinan menebak.`);
    return F;
  }

  const BATAS_TAFSIR = [
    "Belum ada norma. Skor mentah tidak dapat diubah menjadi IQ, skor standar, persentil, usia mental, atau kategori seperti \"rata-rata\" atau \"di atas rata-rata\".",
    "Belum ada bukti reliabilitas. Besar kesalahan pengukuran tidak diketahui, sehingga interval kepercayaan tidak dapat dihitung, dan selisih kecil antarsesi atau antarpeserta tidak bermakna.",
    "Skor mentah antarsubtes dan antarranah tidak boleh dibandingkan (misalnya \"verbal lebih baik daripada spasial\"). Jumlah butir, kesulitan, dan skala tiap subtes berbeda dan belum disetarakan.",
    "Skor bentuk A dan bentuk B tidak boleh dibandingkan langsung sebelum penautan dengan data uji coba. Hanya butir jangkar yang sama di kedua bentuk.",
    "Hasil ini hanya menggambarkan kinerja pada tugas-tugas ini, pada sesi ini, di perangkat ini. Hasil ini bukan diagnosis dan tidak boleh dipakai untuk keputusan klinis, pendidikan, atau pekerjaan.",
    "Waktu diukur oleh browser. Ketelitiannya terbatas dan bergantung pada perangkat.",
  ];

  /* ------------------------- Utama ------------------------- */
  function nilai(S, bank, opsi = {}) {
    const penilaianV3 = opsi.penilaianV3 || S.penilaianV3 || null;
    const sub = {};
    for (const [kode, h] of Object.entries(S.hasil || {})) {
      if (!bank[kode]) continue;
      let r;
      if (["V1", "V2", "P1", "P2", "P3", "S2"].includes(kode)) r = nilaiPG(kode, h, bank);
      else if (kode === "V3") r = nilaiV3(h, bank, penilaianV3);
      else if (kode === "S1") r = nilaiS1(h, bank);
      else if (kode === "M1") r = nilaiM1(h, bank);
      else if (kode === "M2") r = nilaiM2(h, bank);
      else if (kode === "M3") r = nilaiM3(h, bank);
      else if (kode === "K1" || kode === "K2") r = nilaiKecepatan(kode, h, bank);
      else if (kode === "K3") r = nilaiK3(h, bank);
      if (!r) continue;
      sub[kode] = { kode, nama: bank[kode].nama, ranah: bank[kode].ranah, status: h.status, ...r };
      if (h.status === "terputus") sub[kode].pola.unshift("Subtes terputus: skor di atas hanya mencakup jawaban yang sempat tersimpan.");
    }
    const durasi = S.selesaiISO && S.mulaiISO ? new Date(S.selesaiISO) - new Date(S.mulaiISO) : null;
    return {
      versiSkor: VERSI_SKOR,
      sesi: { idSesi: S.idSesi, versiAplikasi: S.versi, mode: S.mode, bentuk: S.bentuk, status: S.status, mulaiISO: S.mulaiISO, selesaiISO: S.selesaiISO || null, durasiMs: durasi, kodePeserta: S.peserta?.kodePeserta || "" },
      ranah: RANAH.map((r) => ({ ...r, sub: r.sub.filter((k) => sub[k]) })).filter((r) => r.sub.length),
      subtes: sub,
      faktor: faktorPembatas(S, sub),
      batasTafsir: BATAS_TAFSIR,
    };
  }

  /** Baris ringkasan (satu baris per subtes) untuk CSV. */
  function barisRingkas(L) {
    const out = [];
    const ambil = (o, k) => (o && o[k] !== undefined && o[k] !== null ? o[k] : "");
    for (const r of L.ranah) for (const k of r.sub) {
      const x = L.subtes[k], s = x.skor;
      const utama = k === "V3" ? ambil(s, "skorMentah") : k === "M1" ? s.benarTotal : k === "M2" ? s.benar : k === "M3" ? s.hurufPosisiBenar : ambil(s, "benar");
      const maks = k === "V3" ? s.skorMaksimum : k === "M3" ? s.hurufTotal : k === "M1" ? s.maju.percobaan + s.mundur.percobaan : k === "M2" ? s.percobaan : k === "K1" || k === "K2" ? "" : ambil(s, "disajikan");
      out.push({ id_sesi: L.sesi.idSesi, mode: L.sesi.mode, bentuk: L.sesi.bentuk, ranah: r.kode, subtes: k, status: x.status, skor_mentah: utama, dari: maks,
        dijawab: k === "M1" ? s.maju.percobaan + s.mundur.percobaan : k === "M2" ? s.percobaan : k === "M3" ? s.set : ambil(s, "dijawab"),
        salah: ambil(s, "salah"), median_rt_benar_ms: ambil(s, "medianRTBenarMs"), rentang_maju: k === "M1" ? ambil(s.maju, "rentangTerpanjang") : k === "M2" ? ambil(s, "rentangTerpanjang") : "",
        rentang_mundur: k === "M1" ? ambil(s.mundur, "rentangTerpanjang") : "", persen_hitung_m3: k === "M3" ? ambil(s, "persenHitungBenar") : "", waktu_habis: s.waktuHabis ? 1 : "" });
    }
    return out;
  }
  function keCSV(rows) {
    if (!rows.length) return "";
    const kol = Object.keys(rows[0]);
    const sel = (v) => { const t = v === null || v === undefined ? "" : String(v); return /[",\n;]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
    return [kol.join(","), ...rows.map((r) => kol.map((k) => sel(r[k])).join(","))].join("\n");
  }

  AKD.skor = { VERSI_SKOR, RANAH, nilai, barisRingkas, keCSV, jenisSalahUrutan, median };
})(typeof window !== "undefined" ? window : globalThis);
