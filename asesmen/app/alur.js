/* Alur pelaksanaan: persetujuan → data latar → cek perangkat → K3 → Sesi A → istirahat → Sesi B → kuesioner → selesai. */
{
  const AKD = window.AKD;
  const { bank, bentuk, tugas, gambar, matriks } = AKD;
  const I = AKD.inti;
  const { esc, tampil, kepala, tungguKlik, tanya, layarLanjut, catat, CFG, $ } = I;

  const SESI_A = ["V1", "V2", "V3", "P1", "P2", "P3"];
  const SESI_B = ["S1", "S2", "M1", "M2", "M3", "K1", "K2"];
  const pilih = (daftar) => (CFG.subtes ? daftar.filter((k) => CFG.subtes.includes(k)) : daftar);

  function susunLangkah() {
    const a = pilih(SESI_A), b = pilih(SESI_B), k3 = pilih(["K3"]);
    return ["persetujuan", "latar", "perangkat", ...k3, ...a, ...(a.length && b.length ? ["istirahat"] : []), ...b, "kuesioner", "selesai"];
  }
  const NAMA_LANGKAH = { persetujuan: "Persetujuan", latar: "Data latar", perangkat: "Cek perangkat", istirahat: "Istirahat", kuesioner: "Kuesioner penutup", selesai: "Selesai" };
  const NAMA = (k) => bank[k]?.nama || NAMA_LANGKAH[k] || k;

  function labelBagian(kode) {
    const S = I.S;
    const sub = S.langkah.filter((l) => bank[l]);
    const i = sub.indexOf(kode);
    const sesi = SESI_A.includes(kode) ? "Sesi A" : SESI_B.includes(kode) ? "Sesi B" : "Pembukaan";
    return `${sesi} · bagian ${i + 1} dari ${sub.length}`;
  }

  /* ------------------------- Formulir ------------------------- */
  function bacaForm(form) {
    const o = {};
    new FormData(form).forEach((v, k) => { if (o[k] !== undefined) o[k] = [].concat(o[k], v); else o[k] = v; });
    return o;
  }
  function tungguForm(id) {
    return new Promise((res) => {
      const f = document.getElementById(id);
      f.addEventListener("submit", (e) => { e.preventDefault(); if (f.reportValidity()) res(bacaForm(f)); });
    });
  }

  async function persetujuan() {
    kepala({ judul: "Persetujuan", bagian: "Pembukaan" });
    tampil(`<div class="kartu teks">
      <h1>Asesmen kemampuan kognitif (prototipe penelitian)</h1>
      ${CFG.uji ? `<p class="peringatan">Mode uji sistem: waktu dipersingkat. Data dari mode ini tidak untuk analisis.</p>` : ""}
      <p>Asesmen ini berisi tugas bahasa, penalaran, gambar, ingatan, dan kecepatan. Tujuannya adalah menguji kualitas soal-soal yang sedang dikembangkan.</p>
      <h3>Yang perlu Anda ketahui</h3>
      <ul>
        <li><b>Ini bukan tes diagnosis</b> dan tidak menghasilkan skor IQ. Hasilnya tidak boleh dipakai untuk keputusan klinis, pendidikan, atau pekerjaan.</li>
        <li>Durasi sekitar <b>80–90 menit</b> dalam dua sesi dengan istirahat wajib 3 menit. Sesi kedua boleh dilanjutkan di hari lain pada perangkat dan browser yang sama.</li>
        <li>Data hanya disimpan di perangkat ini. Tidak ada data yang dikirim ke mana pun. Di akhir, Anda dapat mengunduh berkas data dan memutuskan sendiri apakah akan menyerahkannya kepada peneliti.</li>
        <li>Keikutsertaan sukarela. Anda boleh berhenti kapan saja dengan menutup halaman.</li>
      </ul>
      <h3>Supaya hasilnya bermakna</h3>
      <ul>
        <li>Kerjakan sendiri di tempat yang tenang. Matikan notifikasi dan tutup aplikasi lain.</li>
        <li>Gunakan laptop atau komputer bila memungkinkan.</li>
        <li>Jangan memakai kalkulator, kamus, mesin pencari, atau bantuan orang lain. Kertas coret-coretan hanya boleh untuk soal hitungan.</li>
        <li>Jangan menulis atau memotret angka, huruf, atau kotak pada tugas ingatan.</li>
        <li>Jangan memuat ulang halaman. Bagian yang terputus tidak dapat diulang.</li>
      </ul>
      <form id="f-setuju">
        <label class="cek"><input type="checkbox" name="dewasa" required /> Saya berusia 18 tahun atau lebih.</label>
        <label class="cek"><input type="checkbox" name="setuju" required /> Saya telah membaca keterangan di atas dan bersedia ikut.</label>
        <div class="aksi"><button class="tbl utama" type="submit">Setuju dan lanjut</button></div>
      </form></div>`);
    await tungguForm("f-setuju");
    I.S.persetujuanISO = new Date().toISOString();
    catat("persetujuan");
  }

  async function latar() {
    kepala({ judul: "Data latar", bagian: "Pembukaan" });
    const sel = (name, opts, req = true) => `<select name="${name}" ${req ? "required" : ""}><option value="">— pilih —</option>${opts.map((o) => `<option>${esc(o)}</option>`).join("")}</select>`;
    const BAHASA = ["Bahasa Indonesia", "Bahasa daerah", "Bahasa asing", "Lebih dari satu sama kuat"];
    tampil(`<div class="kartu teks"><h1>Data latar</h1><p class="muted">Data ini membantu menafsirkan hasil (misalnya pengaruh bahasa atau perangkat). Nama tidak diminta.</p>
      <form id="f-latar" class="form">
        <label>Kode peserta (jika diberikan peneliti; boleh kosong)<input name="kodePeserta" maxlength="20" autocomplete="off" /></label>
        <label>Usia (tahun)<input name="usia" type="number" min="18" max="110" required inputmode="numeric" /></label>
        <label>Bahasa yang paling Anda kuasai sehari-hari${sel("bahasaDominan", BAHASA)}</label>
        <label>Bahasa yang pertama kali Anda pelajari di rumah${sel("bahasaPertama", BAHASA)}</label>
        <label>Jika bahasa daerah atau asing, sebutkan (boleh kosong)<input name="bahasaKeterangan" maxlength="60" /></label>
        <label>Pendidikan terakhir yang ditamatkan${sel("pendidikan", ["Belum tamat SD", "SD/sederajat", "SMP/sederajat", "SMA/SMK/sederajat", "Diploma", "Sarjana (S1)", "Pascasarjana (S2/S3)"])}</label>
        <label>Dalam 12 bulan terakhir, pernah mengikuti psikotes atau tes kemampuan?${sel("psikotes", ["Tidak", "Ya", "Tidak ingat"])}</label>
        <label>Saat ini memakai kacamata atau lensa kontak?${sel("kacamata", ["Ya", "Tidak, penglihatan saya baik", "Tidak, tetapi seharusnya memakai"])}</label>
        <label>Apakah Anda buta warna?${sel("butaWarna", ["Tidak", "Ya", "Tidak tahu"])}</label>
        <label>Kebutuhan aksesibilitas atau kondisi yang mungkin memengaruhi pengerjaan (boleh kosong)<textarea name="aksesibilitas" maxlength="300" rows="2"></textarea></label>
        <div class="aksi"><button class="tbl utama" type="submit">Lanjut</button></div>
      </form></div>`);
    const d = await tungguForm("f-latar");
    d.usia = Number(d.usia);
    d.diLuarSasaran = d.usia < 18 || d.usia > 64;
    I.S.peserta = d;
    I.simpan();
    if (d.diLuarSasaran) await layarLanjut(`<h2>Catatan</h2><p>Prototipe ini dirancang untuk usia 18–64 tahun. Anda tetap boleh melanjutkan; data Anda akan ditandai berada di luar kelompok sasaran.</p>`);
  }

  async function perangkat() {
    kepala({ judul: "Cek perangkat", bagian: "Pembukaan" });
    tampil(`<div class="kartu teks"><h1>Cek perangkat</h1><p>Sedang mengukur layar…</p></div>`);
    const refresh = await I.ukurRefresh();
    const auto = {
      lebarJendela: innerWidth, tinggiJendela: innerHeight, lebarLayar: screen.width, tinggiLayar: screen.height,
      dpr: devicePixelRatio, zoomVisual: window.visualViewport ? +visualViewport.scale.toFixed(2) : null,
      penunjukKasar: matchMedia("(pointer: coarse)").matches, bisaHover: matchMedia("(hover: hover)").matches,
      titikSentuh: navigator.maxTouchPoints || 0, refresh, agen: navigator.userAgent, bahasaBrowser: navigator.language,
    };
    const kurang = auto.lebarJendela < 900 || auto.tinggiJendela < 560 || auto.penunjukKasar;
    const contoh = matriks.build(bank.P1.latihan[0]);
    tampil(`<div class="kartu teks"><h1>Cek perangkat</h1>
      ${kurang ? `<p class="peringatan">Layar atau cara input perangkat ini tampaknya kurang sesuai (jendela ${auto.lebarJendela}×${auto.tinggiJendela} px${auto.penunjukKasar ? ", layar sentuh" : ""}). Asesmen dirancang untuk laptop atau komputer. Anda tetap boleh melanjutkan; kondisi ini akan dicatat.</p>` : ""}
      <p>Apakah seluruh gambar di bawah, termasuk enam pilihan jawabannya, terlihat jelas tanpa perlu menggulir layar?</p>
      <div class="contoh-tampilan">${gambar.matrixHTML(contoh.grid)}<div class="opsi-gambar">${contoh.options.map((o) => `<div class="opsi statis">${gambar.cellSVG(o.cell)}</div>`).join("")}</div></div>
      <form id="f-perangkat" class="form">
        <label>Gambar terlihat jelas dan muat?<select name="tampilanJelas" required><option value="">— pilih —</option><option>Ya</option><option>Terlihat, tetapi harus menggulir</option><option>Kurang jelas</option></select></label>
        <label>Perangkat yang dipakai<select name="jenis" required><option value="">— pilih —</option><option>Laptop</option><option>Komputer meja</option><option>Tablet</option><option>Ponsel</option></select></label>
        <label>Cara utama memilih jawaban<select name="input" required><option value="">— pilih —</option><option>Tetikus (mouse)</option><option>Trackpad/touchpad</option><option>Layar sentuh</option></select></label>
        <label class="cek"><input type="checkbox" name="notifikasiMati" value="ya" /> Notifikasi sudah saya matikan dan aplikasi lain sudah saya tutup.</label>
        <div class="aksi"><button class="tbl" type="button" data-aksi="penuh">Gunakan layar penuh</button><button class="tbl utama" type="submit">Lanjut</button></div>
      </form>
      <p class="muted kecil">Terukur: jendela ${auto.lebarJendela}×${auto.tinggiJendela} px, rasio piksel ${auto.dpr}, perkiraan laju segar layar ${refresh.hz} Hz.</p></div>`);
    document.querySelector('[data-aksi="penuh"]').addEventListener("click", () => { document.documentElement.requestFullscreen?.().catch(() => catat("layar_penuh_ditolak")); });
    const d = await tungguForm("f-perangkat");
    I.S.perangkat = { ...auto, ...d, kurangSesuai: kurang };
    if (d.tampilanJelas !== "Ya") await layarLanjut(`<h2>Saran</h2><p>Coba perbesar jendela browser atau perkecil zoom (Ctrl/Cmd dan tanda minus) sampai gambar muat. Kondisi tampilan akan dicatat.</p>`);
  }

  async function istirahat() {
    const S = I.S;
    kepala({ judul: "Istirahat", bagian: "Di antara Sesi A dan Sesi B" });
    S.istirahat = S.istirahat || { mulaiMs: Date.now() };
    I.simpan();
    catat("istirahat_mulai");
    const sisaAwal = Math.max(0, CFG.istirahatMs - (Date.now() - S.istirahat.mulaiMs));
    tampil(`<div class="kartu teks pusat"><h1>Sesi A selesai</h1><p>Silakan beristirahat sejenak: berdiri, minum, atau lihat ke kejauhan.</p>
      <p class="hitung-istirahat" id="ist">--:--</p>
      <p>Sesi B berisi tugas gambar, ingatan, dan kecepatan (sekitar 35 menit).</p>
      <div class="aksi"><button class="tbl" data-aksi="nanti">Simpan dan lanjutkan nanti</button><button class="tbl utama" data-aksi="lanjut" disabled>Mulai Sesi B</button></div></div>`);
    const tbl = document.querySelector('[data-aksi="lanjut"]');
    const t = I.hitungMundur(sisaAwal, (ms) => { const s = Math.ceil(ms / 1000); document.getElementById("ist").textContent = s > 0 ? `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}` : "Siap"; }, () => { tbl.disabled = false; });
    const b = await tungguKlik("[data-aksi]");
    t.berhenti();
    if (b.dataset.aksi === "nanti") {
      S.istirahat.lanjutNanti = true;
      catat("lanjut_nanti");
      I.simpan();
      tampil(`<div class="kartu teks"><h1>Tersimpan</h1><p>Buka kembali halaman ini <b>di perangkat dan browser yang sama</b> untuk melanjutkan Sesi B. Jangan menghapus data browser sebelum selesai.</p><p class="muted">ID sesi: ${esc(S.idSesi)}</p></div>`);
      return new Promise(() => {}); // berhenti di sini
    }
    S.istirahat.selesaiMs = Date.now();
    S.istirahat.durasiMs = S.istirahat.selesaiMs - S.istirahat.mulaiMs;
    catat("istirahat_selesai", { durasiMs: S.istirahat.durasiMs });
  }

  async function kuesioner() {
    kepala({ judul: "Kuesioner kondisi", bagian: "Penutup" });
    const skala = (name, kiri, kanan) => `<div class="skala" role="radiogroup">${[1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="${name}" value="${n}" required /> ${n}</label>`).join("")}<span class="muted kecil">1 = ${kiri}, 5 = ${kanan}</span></div>`;
    tampil(`<div class="kartu teks"><h1>Hampir selesai</h1><p>Jawablah dengan jujur. Jawaban Anda tidak memengaruhi hasil, tetapi sangat penting untuk menilai apakah data dapat dipakai.</p>
      <form id="f-kues" class="form">
        <label>Seberapa banyak gangguan selama mengerjakan?<select name="gangguan" required><option value="">— pilih —</option><option>Tidak ada</option><option>Sedikit</option><option>Cukup banyak</option><option>Banyak</option></select></label>
        <label>Jika ada gangguan, apa? (boleh kosong)<input name="gangguanKeterangan" maxlength="200" /></label>
        <label>Apakah ada orang lain yang membantu Anda?<select name="dibantu" required><option value="">— pilih —</option><option>Tidak</option><option>Ya</option></select></label>
        <fieldset><legend>Apakah Anda memakai salah satu hal berikut? (pilih semua yang sesuai)</legend>
          <label class="cek"><input type="checkbox" name="alat" value="kalkulator" /> Kalkulator</label>
          <label class="cek"><input type="checkbox" name="alat" value="catatan-memori" /> Mencatat atau memotret angka/huruf/kotak pada tugas ingatan</label>
          <label class="cek"><input type="checkbox" name="alat" value="kamus-pencarian" /> Kamus atau mesin pencari</label>
          <label class="cek"><input type="checkbox" name="alat" value="kertas-hitungan" /> Kertas coret-coretan untuk soal hitungan (diizinkan)</label>
        </fieldset>
        <label>Apakah halaman pernah dimuat ulang, tertutup, atau perangkat bermasalah?<select name="masalahTeknis" required><option value="">— pilih —</option><option>Tidak</option><option>Ya</option></select></label>
        <label>Berapa jam Anda tidur semalam?<input name="jamTidur" type="number" min="0" max="24" step="0.5" required /></label>
        <label>Seberapa lelah Anda sekarang?</label>${skala("lelah", "tidak lelah", "sangat lelah")}
        <label>Seberapa sungguh-sungguh Anda mengerjakan?</label>${skala("kesungguhan", "tidak sungguh-sungguh", "sangat sungguh-sungguh")}
        <label>Adakah instruksi atau soal yang membingungkan? Sebutkan (boleh kosong)<textarea name="membingungkan" maxlength="500" rows="3"></textarea></label>
        <label>Catatan lain (boleh kosong)<textarea name="catatan" maxlength="500" rows="2"></textarea></label>
        <div class="aksi"><button class="tbl utama" type="submit">Kirim dan selesai</button></div>
      </form></div>`);
    const d = await tungguForm("f-kues");
    d.alat = [].concat(d.alat || []);
    I.S.kuesioner = d;
  }

  async function selesai() {
    const S = I.S;
    S.status = "selesai";
    S.selesaiISO = S.selesaiISO || new Date().toISOString();
    I.simpan();
    kepala({ judul: "Selesai", bagian: "" });
    const baris = Object.entries(S.hasil).map(([k, h]) => `<tr><td>${esc(k)} ${esc(NAMA(k))}</td><td>${h.status === "selesai" ? "selesai" : "terputus"}${h.waktuHabis ? " (waktu habis)" : ""}</td><td>${(h.respons || []).length}</td></tr>`).join("");
    const tab = S.kejadian.filter((e) => e.jenis === "tab_tersembunyi").length;
    tampil(`<div class="kartu teks"><h1>Terima kasih</h1>
      <p>Anda telah menyelesaikan asesmen. Hasil berupa skor <b>tidak ditampilkan</b> di sini, karena soal-soal ini belum memiliki data pembanding dan masih diuji kualitasnya.</p>
      <h3>Data yang tercatat</h3>
      <div class="gulir"><table><tr><th>Bagian</th><th>Status</th><th>Respons</th></tr>${baris}</table></div>
      <p class="muted">ID sesi ${esc(S.idSesi)} · bentuk ${esc(S.bentuk)} · ${tab} kali berpindah tab atau jendela.</p>
      <h3>Unduh data</h3>
      <p>Berkas JSON berisi seluruh catatan (termasuk waktu dan kejadian). Berkas CSV berisi satu baris per jawaban. Data belum dikirim ke mana pun.</p>
      <div class="aksi kiri"><button class="tbl utama" data-aksi="json">Unduh JSON</button><button class="tbl utama" data-aksi="csv">Unduh CSV</button><button class="tbl" data-aksi="hapus">Hapus data dari perangkat ini</button><button class="tbl" data-aksi="baru">Mulai sesi baru</button></div>
      <h3>Untuk peneliti</h3>
      <p class="muted">Laporan deskriptif (skor mentah, pola kesalahan, faktor pembatas, dan penilaian manual jawaban terbuka) dapat dibuka di perangkat ini. Laporan memuat rubrik penilaian.</p>
      <div class="aksi kiri"><a class="tbl" href="laporan.html?dari=perangkat">Buka laporan deskriptif</a></div></div>`);
    for (;;) {
      const b = await tungguKlik("[data-aksi]");
      const a = b.dataset.aksi;
      if (a === "json") I.unduh(JSON.stringify(S, null, 2), `${S.idSesi}.json`, "application/json");
      if (a === "csv") I.unduh(I.keCSV(S), `${S.idSesi}.csv`, "text/csv");
      if (a === "hapus" && (await tanya("Hapus data sesi ini dari perangkat? Pastikan berkas sudah diunduh jika diperlukan.", "Hapus"))) { I.hapusSimpanan(); b.disabled = true; b.textContent = "Data sudah dihapus"; }
      if (a === "baru" && (await tanya("Mulai sesi baru? Data sesi ini akan dihapus dari perangkat.", "Mulai baru"))) { I.hapusSimpanan(); location.reload(); }
    }
  }

  async function subtes(kode) {
    const S = I.S;
    const bagian = labelBagian(kode);
    S.sedang = kode; S.parsial = null;
    S.hasil[kode] = { status: "berjalan", mulaiISO: new Date().toISOString() };
    I.simpan();
    catat("subtes_mulai");
    let h;
    if (tugas.FORMAT[kode]) h = await tugas.berbatasWaktu(kode, bentuk.susun(bank, kode, S.bentuk), bagian);
    else if (kode === "S1") h = await tugas.rotasi(bagian);
    else if (kode === "M1") h = await tugas.rentangAngka(bagian);
    else if (kode === "M2") h = await tugas.rentangLokasi(bagian);
    else if (kode === "M3") h = await tugas.hitungIngat(bagian);
    else if (kode === "K1" || kode === "K2") h = await tugas.kecepatan(kode, bagian);
    else if (kode === "K3") h = await tugas.reaksi(bagian);
    S.hasil[kode] = { ...h, mulaiISO: S.hasil[kode].mulaiISO, selesaiISO: new Date().toISOString() };
    catat("subtes_selesai");
    S.sedang = null; S.parsial = null;
    I.simpan();
  }

  async function jalankan() {
    const S = I.S;
    while (S.posisi < S.langkah.length) {
      const l = S.langkah[S.posisi];
      if (l === "persetujuan") await persetujuan();
      else if (l === "latar") await latar();
      else if (l === "perangkat") await perangkat();
      else if (l === "istirahat") await istirahat();
      else if (l === "kuesioner") await kuesioner();
      else if (l === "selesai") return selesai();
      else await subtes(l);
      S.posisi++;
      I.simpan();
    }
  }

  /* ------------------------- Mulai / lanjutkan ------------------------- */
  async function mulai() {
    I.pantau();
    const lama = I.muat();
    if (lama && lama.status === "berjalan" && lama.posisi > 0) {
      I.pakai(lama);
      const l = lama.langkah[lama.posisi + (lama.sedang ? 1 : 0)];
      kepala({ judul: "Sesi tersimpan", bagian: "" });
      tampil(`<div class="kartu teks"><h1>Ada sesi yang belum selesai</h1><p>ID sesi ${esc(lama.idSesi)}, dimulai ${esc(new Date(lama.mulaiISO).toLocaleString("id-ID"))}. Langkah berikutnya: <b>${esc(NAMA(l))}</b>.</p>
        ${lama.sedang ? `<p class="peringatan">Bagian <b>${esc(NAMA(lama.sedang))}</b> terputus di tengah jalan. Bagian itu tidak akan diulang (agar soal tidak terlihat dua kali); jawaban yang sempat tersimpan tetap dicatat.</p>` : ""}
        <div class="aksi"><button class="tbl" data-aksi="baru">Mulai sesi baru</button><button class="tbl utama" data-aksi="lanjut">Lanjutkan</button></div></div>`);
      const b = await tungguKlik("[data-aksi]");
      if (b.dataset.aksi === "baru") {
        if (await tanya("Data sesi lama akan dihapus dari perangkat ini. Lanjutkan?", "Hapus dan mulai baru")) { I.hapusSimpanan(); location.reload(); return; }
        return mulai();
      }
      catat("sesi_dilanjutkan");
      if (lama.sedang) {
        lama.hasil[lama.sedang] = { ...lama.hasil[lama.sedang], status: "terputus", respons: lama.parsial?.kode === lama.sedang ? lama.parsial.respons : [], catatan: "Halaman dimuat ulang atau ditutup saat bagian berjalan; bagian tidak diulang." };
        catat("subtes_terputus", { kode: lama.sedang });
        lama.sedang = null; lama.parsial = null;
        lama.posisi++;
        I.simpan();
      }
      return jalankan();
    }
    if (lama && lama.status === "selesai") { I.pakai(lama); return selesai(); }
    I.sesiBaru(susunLangkah());
    if (CFG.uji || CFG.subtes || CFG.bentuk) catat("konfigurasi_khusus", { uji: CFG.uji, subtes: CFG.subtes, bentuk: CFG.bentuk });
    return jalankan();
  }

  if (CFG.uji) $("#pita-uji").hidden = false;
  mulai();
}
