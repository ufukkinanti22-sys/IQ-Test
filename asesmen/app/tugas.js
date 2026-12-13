/* Pelaksana subtes. Setiap fungsi menampilkan instruksi, latihan (dengan umpan balik),
 * lalu bagian inti (tanpa umpan balik), dan mengembalikan data mentah.
 * Penilaian dan pelaporan dilakukan terpisah (Tahap 4).
 */
(function (G) {
  "use strict";
  const AKD = G.AKD;
  const { bank, gambar, matriks, periksa } = AKD;
  const I = AKD.inti;
  const { esc, tampil, kepala, setWaktu, tungguKlik, tanya, layarLanjut, hitungMundur, tungguRespons, tidur, kini, catat, CFG } = I;
  const L = (i) => String.fromCharCode(65 + i);
  const bold = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  const menitTeks = (ms) => (ms >= 60000 ? `${Math.round(ms / 60000)} menit` : `${Math.round(ms / 1000)} detik`);
  const panggung = () => document.getElementById("panggung");

  function parsial(kode, respons) {
    I.S.parsial = { kode, respons };
    I.simpan();
  }

  async function layarInstruksi(s, baris, adaLatihan = true) {
    await layarLanjut(`<h2>${esc(s.nama)}</h2><ol class="instruksi">${baris.map((b) => `<li>${esc(b)}</li>`).join("")}</ol>`, adaLatihan ? "Mulai latihan" : "Mulai");
  }
  async function layarMulaiInti(teks) {
    await layarLanjut(`<h2>Latihan selesai</h2><p>${teks}</p><p><b>Mulai sekarang tidak ada umpan balik benar atau salah.</b></p>`, "Mulai");
  }
  async function umpanBalik(benar, teks) {
    panggung().querySelectorAll(".opsi, textarea, [data-aksi=\"simpan-teks\"], [data-respon]").forEach((el) => { el.disabled = true; });
    const kotak = document.createElement("div");
    kotak.className = `umpan ${benar ? "ya" : "tidak"}`;
    kotak.innerHTML = `<p><b>${benar === null ? "Contoh jawaban" : benar ? "Benar." : "Belum tepat."}</b> ${esc(teks || "")}</p><button class="tbl utama" data-aksi="lanjut">Lanjut</button>`;
    panggung().appendChild(kotak);
    kotak.querySelector("button").focus();
    await tungguKlik('[data-aksi="lanjut"]');
  }

  /* ======================================================================
   * Adapter format soal berbatas waktu
   * ====================================================================== */
  const ADAPTER = {
    pg: {
      html(e, jw) {
        const { order } = periksa.displayOrder(e.item, e.bankIdx);
        return `<p class="stem">${bold(e.item.stem)}</p><div class="opsi-daftar">${order.map((oi, k) => `<button class="opsi ${jw === oi ? "dipilih" : ""}" data-v="${oi}"><span class="hrf">${L(k)}</span><span>${esc(e.item.opts[oi])}</span></button>`).join("")}</div>`;
      },
      nilai: (b) => Number(b.dataset.v),
      rinci(e, v) {
        const { order } = periksa.displayOrder(e.item, e.bankIdx);
        return { jawaban: v, huruf: L(order.indexOf(v)), benar: v === 0, pengecoh: v ? e.item.why?.[v] ?? null : null };
      },
    },
    matriks: {
      html(e, jw) {
        const m = matriks.build(e.item);
        return `${gambar.matrixHTML(m.grid)}<div class="opsi-gambar">${m.options.map((o, i) => `<button class="opsi ${jw === i ? "dipilih" : ""}" data-v="${i}" aria-label="Pilihan ${L(i)}"><span class="hrf">${L(i)}</span>${gambar.cellSVG(o.cell)}</button>`).join("")}</div>`;
      },
      nilai: (b) => Number(b.dataset.v),
      rinci(e, v) { const o = matriks.build(e.item).options[v]; return { jawaban: v, huruf: L(v), benar: o.isKey, pengecoh: o.isKey ? null : o.why }; },
    },
    deduktif: {
      html(e, jw) {
        return `<ol class="premis">${e.item.premis.map((p) => `<li>${esc(p)}</li>`).join("")}</ol><p class="stem">Pernyataan: <b>${esc(e.item.pernyataan)}</b></p><div class="opsi-daftar">${bank.P2.pilihan.map((p, i) => `<button class="opsi ${jw === "BST"[i] ? "dipilih" : ""}" data-v="${"BST"[i]}"><span class="hrf">${L(i)}</span><span>${esc(p)}</span></button>`).join("")}</div>`;
      },
      nilai: (b) => b.dataset.v,
      rinci: (e, v) => ({ jawaban: v, huruf: L("BST".indexOf(v)), benar: v === e.item.kunci, pengecoh: v === e.item.kunci ? null : e.item.why?.[v] ?? null }),
    },
    kubus: {
      html(e, jw) {
        return `<div class="jaring">${gambar.netSVG(e.item.cells, 260)}</div><div class="opsi-gambar empat">${e.item.opsi.map((v, i) => `<button class="opsi ${jw === i ? "dipilih" : ""}" data-v="${i}" aria-label="Kubus ${L(i)}"><span class="hrf">${L(i)}</span>${gambar.cubeSVG(v, e.item.cells, 120)}</button>`).join("")}</div>`;
      },
      nilai: (b) => Number(b.dataset.v),
      rinci: (e, v) => ({ jawaban: v, huruf: L(v), benar: v === e.item.kunci, pengecoh: v === e.item.kunci ? null : e.item.jenis[v] }),
    },
    terbuka: {
      html: (e, jw) => `<p class="stem besar">${esc(e.item.stem)}</p><label class="label" for="jawab-teks">Dalam hal apa keduanya sama?</label><textarea id="jawab-teks" maxlength="200" rows="3" autocomplete="off" spellcheck="false">${esc(jw || "")}</textarea><div class="aksi"><button class="tbl utama" data-aksi="simpan-teks">Simpan dan lanjut</button></div>`,
      rinci: (e, v) => ({ jawaban: v, benar: null, catatan: "skor manual 0/1/2 dengan rubrik" }),
    },
  };
  const FORMAT = { V1: "pg", V2: "pg", P3: "pg", V3: "terbuka", P1: "matriks", P2: "deduktif", S2: "kubus" };

  /* ======================================================================
   * Subtes berbatas waktu dengan navigasi (V1, V2, V3, P1, P2, P3, S2)
   * ====================================================================== */
  async function berbatasWaktu(kode, daftar, bagian) {
    const s = bank[kode], A = ADAPTER[FORMAT[kode]];
    const waktu = s.waktuDetik * 1000 * CFG.skalaWaktu;
    kepala({ judul: s.nama, bagian });
    await layarInstruksi(s, s.instruksi);

    // ---- Latihan ----
    const latihan = [];
    for (const [li, it] of (s.latihan || []).entries()) {
      const e = { item: it, bankIdx: li };
      tampil(`<div class="kartu soal"><p class="label-latihan">Latihan ${li + 1}</p>${A.html(e, null)}</div>`);
      let v;
      if (FORMAT[kode] === "terbuka") {
        await tungguKlik('[data-aksi="simpan-teks"]');
        v = document.getElementById("jawab-teks").value.trim();
        latihan.push({ id: it.id, jawaban: v });
        await umpanBalik(null, `${it.umpanBalik} Contoh jawaban bernilai 1: "${it.contoh1}"`);
        continue;
      }
      const b = await tungguKlik(".opsi");
      v = A.nilai(b);
      b.classList.add("dipilih");
      const r = A.rinci(e, v);
      latihan.push({ id: it.id, jawaban: v, benar: r.benar });
      await umpanBalik(r.benar, it.umpanBalik);
    }
    await layarMulaiInti(`Bagian ini berisi ${daftar.length} soal dengan waktu ${menitTeks(waktu)}. Anda boleh melewati soal dan kembali lewat nomor soal di bawah.`);

    // ---- Inti ----
    catat("subtes_inti_mulai", { jumlah: daftar.length, waktuMs: waktu });
    const N = daftar.length;
    const jaw = Array(N).fill(null);
    const st = daftar.map(() => ({ waktuMs: 0, kunjungan: 0, ganti: 0, rtPertama: null, tempel: false }));
    let cur = 0, tMasuk = kini();
    const t0 = kini();
    kepala({ judul: s.nama, bagian, waktu: true });

    return new Promise((selesai) => {
      const ac = new AbortController();
      let berakhir = false;
      const timer = hitungMundur(waktu, setWaktu, () => akhiri(true));

      function respons() {
        return daftar.map((e, i) => {
          const r = jaw[i] === null || jaw[i] === "" ? { jawaban: null, benar: FORMAT[kode] === "terbuka" ? null : false } : A.rinci(e, jaw[i]);
          return { urutan: i + 1, id: e.item.id, bankIdx: e.bankIdx, jangkar: e.jangkar, ...r, waktuMs: st[i].waktuMs, rtPertamaMs: st[i].rtPertama, kunjungan: st[i].kunjungan, ganti: st[i].ganti, tempel: st[i].tempel || undefined };
        });
      }
      function keluarButir() { st[cur].waktuMs += kini() - tMasuk; }
      function render() {
        const e = daftar[cur];
        st[cur].kunjungan++;
        tMasuk = kini();
        catat("butir_tampil", { id: e.item.id });
        const nav = daftar.map((_, i) => `<button class="nav-no ${jaw[i] !== null && jaw[i] !== "" ? "terjawab" : ""} ${i === cur ? "kini" : ""}" data-nav="${i}" aria-label="Soal ${i + 1}">${i + 1}</button>`).join("");
        tampil(`<div class="kartu soal"><p class="label-latihan">Soal ${cur + 1} dari ${N}</p>${A.html(e, jaw[cur])}</div>
          <div class="baris-nav"><button class="tbl" data-nav="${cur - 1}" ${cur === 0 ? "disabled" : ""}>← Sebelumnya</button><button class="tbl" data-nav="${cur + 1}" ${cur === N - 1 ? "disabled" : ""}>Berikutnya →</button></div>
          <div class="kartu nav-kartu"><div class="nav-grid">${nav}</div><button class="tbl tegas" data-aksi="akhiri">Selesai bagian ini</button></div>`);
        const ta = document.getElementById("jawab-teks");
        if (ta) {
          ta.focus();
          ta.addEventListener("input", () => { jaw[cur] = ta.value.trim(); parsial(kode, respons()); }, { signal: ac.signal });
          ta.addEventListener("paste", () => { st[cur].tempel = true; catat("tempel_teks", { id: e.item.id }); }, { signal: ac.signal });
        }
      }
      function pilih(v) {
        const e = daftar[cur];
        if (jaw[cur] !== null && jaw[cur] !== v) st[cur].ganti++;
        if (st[cur].rtPertama === null) st[cur].rtPertama = st[cur].waktuMs + (kini() - tMasuk);
        jaw[cur] = v;
        catat("jawab", { id: e.item.id, v });
        parsial(kode, respons());
        panggung().querySelectorAll(".opsi").forEach((b) => b.classList.toggle("dipilih", A.nilai(b) === v));
        panggung().querySelector(`[data-nav="${cur}"].nav-no`)?.classList.add("terjawab");
        const at = cur;
        setTimeout(() => { if (!berakhir && cur === at && cur < N - 1) pindah(cur + 1); }, 350);
      }
      function pindah(i) {
        if (i < 0 || i >= N || i === cur) return;
        keluarButir();
        cur = i;
        render();
      }
      async function akhiri(waktuHabis) {
        if (berakhir) return;
        if (!waktuHabis) {
          const kosong = jaw.filter((x) => x === null || x === "").length;
          if (kosong && !(await tanya(`Masih ada ${kosong} soal yang belum dijawab dan waktu masih tersisa. Akhiri bagian ini?`, "Akhiri", "Kembali"))) return;
          if (berakhir) return;
        }
        berakhir = true;
        keluarButir();
        timer.berhenti();
        ac.abort();
        document.querySelectorAll(".dialog-latar").forEach((d) => d.remove());
        catat(waktuHabis ? "waktu_habis" : "subtes_diakhiri_peserta");
        kepala({ judul: s.nama, bagian });
        const hasil = { status: "selesai", waktuHabis, durasiIntiMs: kini() - t0, batasMs: waktu, latihan, respons: respons() };
        if (waktuHabis) await layarLanjut(`<h2>Waktu habis</h2><p>Waktu untuk bagian ${esc(s.nama)} sudah habis. Jawaban Anda sudah tersimpan.</p>`);
        selesai(hasil);
      }

      panggung().addEventListener("click", (ev) => {
        const o = ev.target.closest(".opsi"); if (o) return pilih(A.nilai(o));
        const n = ev.target.closest("[data-nav]"); if (n && !n.disabled) return pindah(Number(n.dataset.nav));
        if (ev.target.closest('[data-aksi="simpan-teks"]')) { const ta = document.getElementById("jawab-teks"); jaw[cur] = ta.value.trim(); catat("jawab", { id: daftar[cur].item.id, panjang: jaw[cur].length }); parsial(kode, respons()); if (cur < N - 1) pindah(cur + 1); else render(); return; }
        if (ev.target.closest('[data-aksi="akhiri"]')) akhiri(false);
      }, { signal: ac.signal });
      document.addEventListener("keydown", (ev) => {
        if (document.activeElement && document.activeElement.tagName === "TEXTAREA") return;
        if (document.querySelector(".dialog-latar")) return;
        const k = ev.key.toUpperCase();
        const idx = "ABCDEF".indexOf(k) >= 0 ? "ABCDEF".indexOf(k) : "123456".indexOf(k);
        const ops = panggung().querySelectorAll(".opsi");
        if (idx >= 0 && idx < ops.length) pilih(A.nilai(ops[idx]));
        else if (ev.key === "ArrowRight") pindah(cur + 1);
        else if (ev.key === "ArrowLeft") pindah(cur - 1);
      }, { signal: ac.signal });
      render();
    });
  }

  /* ======================================================================
   * S1 Rotasi Bentuk
   * ====================================================================== */
  async function rotasi(bagian) {
    const s = bank.S1;
    kepala({ judul: s.nama, bagian });
    await layarInstruksi(s, s.instruksi);
    const PETA = { f: "sama", j: "cermin" };
    const tombol = `<div class="respon-dua"><button class="tbl besar" data-respon="sama">SAMA <kbd>F</kbd></button><button class="tbl besar" data-respon="cermin">CERMIN <kbd>J</kbd></button></div>`;
    const layarPasang = (t) => `<div class="kartu pasang"><div class="dua-bentuk">${gambar.polyominoSVG(bank.POLIOMINO[t.bentuk], t.kiri, false, 190)}${gambar.polyominoSVG(bank.POLIOMINO[t.bentuk], t.kanan, t.cermin, 190)}</div>${tombol}</div>`;
    const latihan = [];
    for (const t of s.latihan) {
      tampil(`<div class="kartu pasang fiksasi">+</div>`); await tidur(400);
      tampil(layarPasang(t));
      const r = await tungguRespons(PETA);
      latihan.push({ id: t.id, jawaban: r.nilai, benar: r.nilai === t.kunci, waktuMs: r.rt });
      await umpanBalik(r.nilai === t.kunci, t.umpanBalik);
    }
    await layarMulaiInti(`Ada ${s.butir.length} pasang bentuk. Jawab secepat mungkin tanpa banyak salah.`);
    const batas = s.waktuDetik * 1000 * CFG.skalaWaktu, t0 = kini(), respons = [];
    let waktuHabis = false;
    for (const [i, t] of s.butir.entries()) {
      const sisa = batas - (kini() - t0);
      if (sisa <= 0) { waktuHabis = true; break; }
      tampil(`<div class="kartu pasang fiksasi">+</div>`); await tidur(400);
      const g0 = I.gangguan.tersembunyi;
      tampil(layarPasang(t));
      const r = await tungguRespons(PETA, sisa);
      if (r.nilai === null) { waktuHabis = true; break; }
      respons.push({ urutan: i + 1, id: t.id, jawaban: r.nilai, benar: r.nilai === t.kunci, waktuMs: r.rt, cara: r.cara, selisihSudut: t.selisih, cermin: t.cermin, terganggu: I.gangguan.tersembunyi > g0 || undefined });
      parsial("S1", respons);
    }
    if (waktuHabis) catat("waktu_habis");
    return { status: "selesai", waktuHabis, durasiIntiMs: kini() - t0, batasMs: batas, latihan, respons };
  }

  /* ======================================================================
   * Penyajian urutan & papan jawaban memori
   * ====================================================================== */
  const skalaTampil = () => (CFG.uji ? 0.35 : 1);
  async function sajikanAngka(seq, tampilMs, jedaMs) {
    const g0 = I.gangguan.tersembunyi;
    tampil(`<div class="kartu stimulus"><div class="angka-besar" id="stim"></div></div>`);
    const el = document.getElementById("stim");
    await tidur(600);
    for (const d of seq) {
      el.textContent = d; await tidur(tampilMs * skalaTampil());
      el.textContent = ""; await tidur(jedaMs * skalaTampil());
    }
    return I.gangguan.tersembunyi > g0;
  }
  function papanAngka(judul) {
    return new Promise((res) => {
      const isi = [];
      const t0 = kini();
      tampil(`<div class="kartu"><h2 data-fokus>${esc(judul)}</h2><div class="isian" id="isian" aria-live="polite"></div>
        <div class="papan">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<button class="tbl kunci-angka" data-d="${d}">${d}</button>`).join("")}<button class="tbl" data-hapus>Hapus</button><button class="tbl utama" data-ok>Selesai</button></div></div>`);
      const tulis = () => { document.getElementById("isian").textContent = isi.length ? isi.join(" ") : "—"; };
      tulis();
      const ac = new AbortController();
      const ok = () => { ac.abort(); res({ jawaban: isi.slice(), rt: kini() - t0 }); };
      panggung().addEventListener("click", (e) => {
        const d = e.target.closest("[data-d]"); if (d && isi.length < 12) { isi.push(Number(d.dataset.d)); tulis(); return; }
        if (e.target.closest("[data-hapus]")) { isi.pop(); tulis(); return; }
        if (e.target.closest("[data-ok]")) ok();
      }, { signal: ac.signal });
      document.addEventListener("keydown", (e) => {
        if (/^[1-9]$/.test(e.key) && isi.length < 12) { isi.push(Number(e.key)); tulis(); }
        else if (e.key === "Backspace") { isi.pop(); tulis(); }
        else if (e.key === "Enter") ok();
      }, { signal: ac.signal });
    });
  }
  const sama = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

  /** Rentang dengan aturan henti: dua percobaan per panjang; berhenti bila keduanya salah. */
  async function rentang({ kode, bagianNama, percobaan, sajikan, jawab, kunciDari }) {
    const respons = [];
    const panjangList = [...new Set(percobaan.map((t) => t.panjang))];
    for (const p of panjangList) {
      const blok = percobaan.filter((t) => t.panjang === p);
      let salah = 0;
      for (const t of blok) {
        const terganggu = await sajikan(t.urutan);
        const r = await jawab(p);
        const kunci = kunciDari(t.urutan);
        const benar = sama(r.jawaban, kunci);
        if (!benar) salah++;
        respons.push({ bagian: bagianNama, urutan: respons.length + 1, id: t.id, panjang: p, kunci: kunci.join(" "), jawaban: r.jawaban.join(" "), benar, waktuMs: r.rt, terganggu: terganggu || undefined });
        parsial(kode, respons);
      }
      if (salah === blok.length) { catat("aturan_henti", { bagian: bagianNama, panjang: p }); break; }
    }
    return respons;
  }

  /* ======================================================================
   * M1 Rentang Angka
   * ====================================================================== */
  async function rentangAngka(bagian) {
    const s = bank.M1;
    kepala({ judul: s.nama, bagian });
    const sajikan = (seq) => sajikanAngka(seq, s.tampilMs, s.jedaMs);
    const out = { status: "selesai", latihan: [], respons: [] };
    for (const [bag, instr, lat, inti, balik] of [["maju", s.instruksi.maju, s.latihanMaju, s.maju, false], ["mundur", s.instruksi.mundur, s.latihanMundur, s.mundur, true]]) {
      await layarInstruksi({ nama: `${s.nama} — ${bag}` }, instr);
      for (const seq of lat) {
        await sajikan(seq);
        const r = await papanAngka(balik ? "Ketik angka dalam urutan TERBALIK" : "Ketik angka sesuai urutan");
        const kunci = balik ? [...seq].reverse() : seq;
        const benar = sama(r.jawaban, kunci);
        out.latihan.push({ bagian: bag, jawaban: r.jawaban.join(" "), benar });
        await umpanBalik(benar, `Jawaban yang benar: ${kunci.join(" ")}.`);
      }
      await layarMulaiInti("Urutan akan makin panjang. Bagian ini berhenti dengan sendirinya.");
      const r = await rentang({ kode: "M1", bagianNama: bag, percobaan: inti, sajikan, jawab: () => papanAngka(balik ? "Ketik angka dalam urutan TERBALIK" : "Ketik angka sesuai urutan"), kunciDari: (u) => (balik ? [...u].reverse() : u) });
      out.respons.push(...r);
    }
    out.respons.forEach((r, i) => { r.urutan = i + 1; });
    return out;
  }

  /* ======================================================================
   * M2 Rentang Lokasi
   * ====================================================================== */
  function gridHTML(n, interaktif) {
    return `<div class="grid-lokasi" style="--n:${n}">${[...Array(n * n).keys()].map((i) => `<button class="sel" data-sel="${i}" ${interaktif ? "" : "tabindex='-1' disabled"} aria-label="Kotak ${i + 1}"></button>`).join("")}</div>`;
  }
  async function sajikanLokasi(seq, s) {
    const g0 = I.gangguan.tersembunyi;
    tampil(`<div class="kartu stimulus">${gridHTML(s.grid, false)}</div>`);
    await tidur(700);
    const cells = panggung().querySelectorAll(".sel");
    for (const i of seq) {
      cells[i].classList.add("nyala"); await tidur(s.tampilMs * skalaTampil());
      cells[i].classList.remove("nyala"); await tidur(s.jedaMs * skalaTampil());
    }
    return I.gangguan.tersembunyi > g0;
  }
  function jawabLokasi(s) {
    return new Promise((res) => {
      const isi = [], t0 = kini();
      tampil(`<div class="kartu"><h2 data-fokus>Klik kotak sesuai urutan menyala</h2><p class="hitung-pilih" id="hp">0 kotak dipilih</p>${gridHTML(s.grid, true)}<div class="aksi"><button class="tbl" data-hapus>Hapus terakhir</button><button class="tbl utama" data-ok>Selesai</button></div></div>`);
      const ac = new AbortController();
      const upd = () => { document.getElementById("hp").textContent = `${isi.length} kotak dipilih`; };
      panggung().addEventListener("click", (e) => {
        const c = e.target.closest("[data-sel]");
        if (c && !c.disabled) { isi.push(Number(c.dataset.sel)); c.classList.add("ketuk"); setTimeout(() => c.classList.remove("ketuk"), 250); upd(); return; }
        if (e.target.closest("[data-hapus]")) { isi.pop(); upd(); return; }
        if (e.target.closest("[data-ok]")) { ac.abort(); res({ jawaban: isi.slice(), rt: kini() - t0 }); }
      }, { signal: ac.signal });
    });
  }
  async function rentangLokasi(bagian) {
    const s = bank.M2;
    kepala({ judul: s.nama, bagian });
    await layarInstruksi(s, s.instruksi);
    const latihan = [];
    for (const seq of s.latihan) {
      await sajikanLokasi(seq, s);
      const r = await jawabLokasi(s);
      const benar = sama(r.jawaban, seq);
      latihan.push({ jawaban: r.jawaban.join(" "), benar });
      await umpanBalik(benar, benar ? "" : "Urutan belum tepat. Perhatikan urutan kotak menyala.");
    }
    await layarMulaiInti("Urutan akan makin panjang. Bagian ini berhenti dengan sendirinya.");
    const respons = await rentang({ kode: "M2", bagianNama: "maju", percobaan: s.butir, sajikan: (u) => sajikanLokasi(u, s), jawab: () => jawabLokasi(s), kunciDari: (u) => u });
    return { status: "selesai", latihan, respons };
  }

  /* ======================================================================
   * M3 Hitung & Ingat
   * ====================================================================== */
  async function tampilHuruf(h, ms) {
    tampil(`<div class="kartu stimulus"><div class="angka-besar">${esc(h)}</div></div>`);
    await tidur(ms * skalaTampil());
  }
  async function soalHitung(soal, batasMs) {
    tampil(`<div class="kartu stimulus"><div class="hitung">${esc(soal.teks)}</div><div class="respon-dua"><button class="tbl besar" data-respon="benar">BENAR <kbd>F</kbd></button><button class="tbl besar" data-respon="salah">SALAH <kbd>J</kbd></button></div></div>`);
    const r = await tungguRespons({ f: "benar", j: "salah" }, batasMs);
    return { jawaban: r.nilai, benar: r.nilai === null ? false : (r.nilai === "benar") === soal.benar, rt: r.rt, habis: r.nilai === null };
  }
  function ingatHuruf(s, panjang) {
    return new Promise((res) => {
      const isi = [], t0 = kini();
      tampil(`<div class="kartu"><h2 data-fokus>Pilih huruf sesuai urutan kemunculan</h2><p class="muted">Jika lupa satu huruf, tekan "Lupa" untuk mengisi posisinya.</p><div class="isian" id="isian"></div>
        <div class="papan huruf">${s.hurufPilihan.map((h) => `<button class="tbl kunci-angka" data-h="${h}">${h}</button>`).join("")}<button class="tbl" data-h="?">Lupa</button><button class="tbl" data-hapus>Hapus</button><button class="tbl utama" data-ok>Selesai</button></div></div>`);
      const tulis = () => { document.getElementById("isian").textContent = isi.length ? isi.join(" ") : "—"; };
      tulis();
      const ac = new AbortController();
      panggung().addEventListener("click", (e) => {
        const b = e.target.closest("[data-h]"); if (b && isi.length < panjang + 2) { isi.push(b.dataset.h); tulis(); return; }
        if (e.target.closest("[data-hapus]")) { isi.pop(); tulis(); return; }
        if (e.target.closest("[data-ok]")) { ac.abort(); res({ jawaban: isi.slice(), rt: kini() - t0 }); }
      }, { signal: ac.signal });
    });
  }
  async function hitungIngat(bagian) {
    const s = bank.M3;
    kepala({ judul: s.nama, bagian });
    await layarInstruksi(s, s.instruksi);
    const latihan = [];
    // 1. Latihan huruf saja
    await layarLanjut(`<h2>Latihan 1: mengingat huruf</h2><p>Beberapa huruf akan muncul. Setelah itu, pilih huruf-huruf itu sesuai urutan.</p>`);
    for (const set of s.latihanHuruf) {
      for (const h of set) await tampilHuruf(h, s.hurufMs);
      const r = await ingatHuruf(s, set.length);
      const benar = sama(r.jawaban, set);
      latihan.push({ bagian: "huruf", jawaban: r.jawaban.join(" "), benar });
      await umpanBalik(benar, `Urutan yang benar: ${set.join(" ")}.`);
    }
    // 2. Latihan hitungan saja: menentukan batas waktu hitungan
    await layarLanjut(`<h2>Latihan 2: memeriksa hitungan</h2><p>Putuskan apakah setiap hitungan BENAR atau SALAH, secepat dan setepat mungkin.</p>`);
    const rts = [];
    for (const soal of s.latihanHitung) {
      const r = await soalHitung(soal, null);
      rts.push(r.rt);
      latihan.push({ bagian: "hitung", jawaban: r.jawaban, benar: r.benar, waktuMs: r.rt });
      await umpanBalik(r.benar, `${soal.teks} adalah hitungan yang ${soal.benar ? "benar" : "salah"}.`);
    }
    const rata = rts.reduce((a, b) => a + b, 0) / rts.length;
    const sd = Math.sqrt(rts.reduce((a, b) => a + (b - rata) ** 2, 0) / Math.max(1, rts.length - 1));
    const batasHitung = Math.round(Math.min(10000, Math.max(2500, rata + 2.5 * sd)));
    catat("batas_hitung_ditetapkan", { rataMs: Math.round(rata), sdMs: Math.round(sd), batasMs: batasHitung });
    // 3. Latihan gabungan
    await layarLanjut(`<h2>Latihan 3: gabungan</h2><p>Sekarang hitungan dan huruf muncul bergantian. Jawab hitungan, ingat hurufnya, lalu pilih semua huruf di akhir.</p><p>Jika Anda terlalu lama menjawab hitungan, soal itu dianggap terlewat.</p>`);
    {
      const set = s.latihanGabung;
      for (const u of set.unsur) { await soalHitung(u.soal, batasHitung); await tampilHuruf(u.huruf, s.hurufMs); }
      const r = await ingatHuruf(s, set.panjang);
      const kunci = set.unsur.map((u) => u.huruf);
      latihan.push({ bagian: "gabungan", jawaban: r.jawaban.join(" "), benar: sama(r.jawaban, kunci) });
      await umpanBalik(sama(r.jawaban, kunci), `Urutan huruf yang benar: ${kunci.join(" ")}.`);
    }
    await layarMulaiInti(`Ada ${s.butir.length} set dengan panjang 2 sampai 5 huruf. Usahakan hitungan tetap dijawab dengan benar.`);
    const respons = [];
    for (const set of s.butir) {
      const g0 = I.gangguan.tersembunyi;
      const hitung = [];
      for (const u of set.unsur) { hitung.push(await soalHitung(u.soal, batasHitung)); await tampilHuruf(u.huruf, s.hurufMs); }
      const r = await ingatHuruf(s, set.panjang);
      const kunci = set.unsur.map((u) => u.huruf);
      const posisiBenar = kunci.filter((h, i) => r.jawaban[i] === h).length;
      respons.push({
        urutan: respons.length + 1, id: set.id, panjang: set.panjang, kunci: kunci.join(" "), jawaban: r.jawaban.join(" "), benar: posisiBenar === set.panjang,
        hurufPosisiBenar: posisiBenar, hitungBenar: hitung.filter((h) => h.benar).length, hitungHabisWaktu: hitung.filter((h) => h.habis).length,
        waktuHitungMs: hitung.map((h) => Math.round(h.rt)), waktuMs: r.rt, terganggu: I.gangguan.tersembunyi > g0 || undefined,
      });
      parsial("M3", respons);
    }
    return { status: "selesai", batasHitungMs: batasHitung, latihan, respons };
  }

  /* ======================================================================
   * Kecepatan: K1, K2 (90 detik), K3 (waktu reaksi)
   * ====================================================================== */
  const baris = (gs, ukuran = 46) => `<div class="baris-simbol">${gs.map((g) => gambar.glyphSVG(g, ukuran)).join("")}</div>`;
  const STIM = {
    K1: { peta: { f: "sama", j: "beda" }, tombol: ["sama", "SAMA", "F", "beda", "BEDA", "J"], html: (t) => `<div class="k1">${baris(t.kiri)}${baris(t.kanan)}</div>` },
    K2: { peta: { f: "tidak", j: "ada" }, tombol: ["tidak", "TIDAK ADA", "F", "ada", "ADA", "J"], html: (t) => `<div class="k2"><div class="target"><span class="muted">Target</span>${baris(t.target)}</div>${baris(t.baris)}</div>` },
  };
  async function kecepatan(kode, bagian) {
    const s = bank[kode], K = STIM[kode];
    const [v1, l1, k1, v2, l2, k2] = K.tombol;
    const tombol = `<div class="respon-dua"><button class="tbl besar" data-respon="${v1}">${l1} <kbd>${k1}</kbd></button><button class="tbl besar" data-respon="${v2}">${l2} <kbd>${k2}</kbd></button></div>`;
    kepala({ judul: s.nama, bagian });
    await layarInstruksi(s, s.instruksi);
    const latihan = [];
    for (const t of s.latihan) {
      tampil(`<div class="kartu stimulus">${K.html(t)}${tombol}</div>`);
      const r = await tungguRespons(K.peta);
      const benar = r.nilai === t.kunci;
      latihan.push({ jawaban: r.nilai, benar, waktuMs: r.rt });
      tampil(`<div class="kartu stimulus"><p class="umpan-kecil ${benar ? "ya" : "tidak"}">${benar ? "Benar" : `Salah — jawaban yang benar: ${t.kunci.toUpperCase()}`}</p></div>`);
      await tidur(benar ? 600 : 1500);
    }
    const batas = s.waktuDetik * 1000 * CFG.skalaWaktu;
    await layarMulaiInti(`Waktu ${menitTeks(batas)}. Kerjakan secepat dan seteliti mungkin. Soal berikutnya langsung muncul.`);
    kepala({ judul: s.nama, bagian, waktu: true });
    const t0 = kini(), respons = [];
    const timer = hitungMundur(batas, setWaktu, null);
    for (const [i, t] of s.butir.entries()) {
      const sisa = batas - (kini() - t0);
      if (sisa <= 0) break;
      const g0 = I.gangguan.tersembunyi;
      tampil(`<div class="kartu stimulus">${K.html(t)}${tombol}</div>`);
      const r = await tungguRespons(K.peta, sisa);
      if (r.nilai === null) break; // percobaan yang terpotong waktu tidak dihitung
      respons.push({ urutan: i + 1, id: `${kode}-${i + 1}`, kunci: t.kunci, jawaban: r.nilai, benar: r.nilai === t.kunci, waktuMs: r.rt, cara: r.cara, terganggu: I.gangguan.tersembunyi > g0 || undefined });
      if (i % 10 === 0) parsial(kode, respons);
      tampil(`<div class="kartu stimulus"></div>`);
      await tidur(120);
    }
    timer.berhenti();
    kepala({ judul: s.nama, bagian });
    catat("waktu_habis");
    return { status: "selesai", batasMs: batas, durasiIntiMs: kini() - t0, percobaanTersedia: s.butir.length, latihan, respons };
  }

  async function reaksi(bagian) {
    const s = bank.K3;
    kepala({ judul: s.nama, bagian });
    await layarInstruksi(s, s.instruksi);
    const PETA = { f: "kiri", j: "kanan", arrowleft: "kiri", arrowright: "kanan" };
    const tombol = `<div class="respon-dua"><button class="tbl besar" data-respon="kiri">← KIRI <kbd>F</kbd></button><button class="tbl besar" data-respon="kanan">KANAN → <kbd>J</kbd></button></div>`;
    async function satu(t) {
      let antisipasi = 0;
      const dini = (e) => { if (PETA[e.key.toLowerCase()]) antisipasi++; };
      tampil(`<div class="kartu stimulus"><div class="panah">+</div>${tombol}</div>`);
      const diniKlik = (e) => { if (e.target.closest("[data-respon]")) antisipasi++; };
      document.addEventListener("keydown", dini);
      panggung().addEventListener("click", diniKlik);
      await tidur(t.jedaMs * skalaTampil());
      document.removeEventListener("keydown", dini);
      panggung().removeEventListener("click", diniKlik);
      const g0 = I.gangguan.tersembunyi;
      tampil(`<div class="kartu stimulus"><div class="panah">${t.arah === "kiri" ? "←" : "→"}</div>${tombol}</div>`);
      const r = await tungguRespons(PETA);
      return { jawaban: r.nilai, benar: r.nilai === t.arah, waktuMs: r.rt, cara: r.cara, antisipasi: antisipasi || undefined, terganggu: I.gangguan.tersembunyi > g0 || undefined };
    }
    const latihan = [];
    for (const t of s.latihan) {
      const r = await satu(t);
      latihan.push(r);
      tampil(`<div class="kartu stimulus"><p class="umpan-kecil ${r.benar ? "ya" : "tidak"}">${r.benar ? "Benar" : "Salah arah"}</p></div>`);
      await tidur(600);
    }
    await layarMulaiInti(`Ada ${s.butir.length} panah. Tekan secepat mungkin.`);
    const respons = [];
    for (const [i, t] of s.butir.entries()) respons.push({ urutan: i + 1, id: `K3-${i + 1}`, arah: t.arah, ...(await satu(t)) });
    return { status: "selesai", latihan, respons };
  }

  AKD.tugas = { berbatasWaktu, rotasi, rentangAngka, rentangLokasi, hitungIngat, kecepatan, reaksi, FORMAT };
})(typeof window !== "undefined" ? window : globalThis);
