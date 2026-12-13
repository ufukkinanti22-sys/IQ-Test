/* Halaman laporan deskriptif (Tahap 4). Mengolah berkas sesi dengan AKD.skor. */
(function () {
  "use strict";
  const { bank, skor } = window.AKD;
  const KUNCI = "akd-sesi-v1";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const tanggal = (iso) => (iso ? new Date(iso).toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short" }) : "—");
  const menit = (ms) => (ms ? `${Math.round(ms / 60000)} menit` : "—");

  let S = null, sumber = null;

  function pesan(t) { $("pesan").textContent = t; }
  function unduh(isi, nama, tipe) {
    const url = URL.createObjectURL(new Blob([isi], { type: tipe }));
    const a = Object.assign(document.createElement("a"), { href: url, download: nama });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }

  function pakai(data, dari) {
    if (!data || typeof data !== "object" || !data.hasil || !data.idSesi) { pesan("Berkas tidak dikenali sebagai data sesi asesmen."); return; }
    S = data; sumber = dari;
    S.penilaianV3 = S.penilaianV3 || { penilai: [{ kode: "", skor: {} }, { kode: "", skor: {} }], akhir: {} };
    pesan(`Sesi ${S.idSesi} dimuat (${dari === "perangkat" ? "dari perangkat ini" : "dari berkas"}).`);
    render();
  }

  $("dari-perangkat").addEventListener("click", () => {
    let x = null;
    try { x = JSON.parse(localStorage.getItem(KUNCI)); } catch (_) { /* abaikan */ }
    if (!x) pesan("Tidak ada sesi tersimpan di perangkat ini.");
    else pakai(x, "perangkat");
  });
  $("berkas").addEventListener("change", (e) => {
    const f = e.target.files[0];
    if (!f) return;
    f.text().then((t) => { try { pakai(JSON.parse(t), "berkas"); } catch (_) { pesan("Berkas bukan JSON yang sah."); } });
  });

  /* ------------------------- Tampilan laporan ------------------------- */
  function render() {
    const L = skor.nilai(S, bank);
    const P = S.peserta || {}, D = S.perangkat || {};
    const adaBerat = L.faktor.some((f) => f.tingkat === "berat");

    const identitas = [
      ["ID sesi", L.sesi.idSesi], ["Kode peserta", L.sesi.kodePeserta || "—"], ["Bentuk uji coba", L.sesi.bentuk],
      ["Mode", L.sesi.mode === "uji-sistem" ? "uji sistem (bukan data)" : "uji coba"], ["Status sesi", L.sesi.status],
      ["Mulai", tanggal(L.sesi.mulaiISO)], ["Durasi total", menit(L.sesi.durasiMs)],
      ["Usia", P.usia ? `${P.usia} tahun` : "—"], ["Pendidikan", P.pendidikan || "—"], ["Bahasa dominan", P.bahasaDominan || "—"],
      ["Perangkat", [D.jenis, D.input].filter(Boolean).join(", ") || "—"], ["Jendela", D.lebarJendela ? `${D.lebarJendela}×${D.tinggiJendela} px, ${D.refresh?.hz ?? "?"} Hz` : "—"],
    ];

    const ringkas = L.ranah.map((r) => `<tr class="ranah-judul"><td colspan="3">${esc(r.nama)}</td></tr>` + r.sub.map((k) => {
      const x = L.subtes[k];
      return `<tr><td>${esc(k)} ${esc(x.nama)}${x.status === "terputus" ? '<span class="lencana terputus">terputus</span>' : ""}</td><td class="angka">${esc(x.tampil[0][1])}</td><td class="kecil">${esc(x.tampil[0][0])}${k === "K3" ? " · konteks, bukan skor ranah" : ""}</td></tr>`;
    }).join("")).join("");

    const rinci = L.ranah.map((r) => `<div class="kartu"><h2>${esc(r.nama)}</h2>${r.sub.map((k) => {
      const x = L.subtes[k];
      return `<section class="subtes" id="r-${k}"><h3>${esc(k)} ${esc(x.nama)}${x.status === "terputus" ? '<span class="lencana terputus">terputus</span>' : ""}</h3>
        <table>${x.tampil.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join("")}</table>
        ${x.pola.length ? `<ul class="pola">${x.pola.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : `<p class="muted kecil">Tidak ada pola kesalahan yang menonjol.</p>`}</section>`;
    }).join("")}</div>`).join("");

    const temuan = L.ranah.flatMap((r) => r.sub.map((k) => L.subtes[k].temuan));

    $("isi").innerHTML = `
      <h1 class="hanya-cetak">Laporan deskriptif hasil asesmen — prototipe penelitian</h1>
      <div class="peringatan ${adaBerat ? "berat-pita" : ""}">
        <p><b>Laporan deskriptif prototipe.</b> Angka di bawah adalah skor mentah dari tugas-tugas yang belum memiliki norma dan bukti reliabilitas. Laporan ini tidak memuat dan tidak boleh diubah menjadi IQ, persentil, atau kategori kemampuan. Bukan diagnosis.</p>
        ${adaBerat ? `<p><b>Ada faktor berat yang membatasi penafsiran sesi ini</b> (lihat bagian 5).</p>` : ""}
      </div>

      <div class="kartu"><h2>1. Identitas sesi</h2>
        <dl class="identitas">${identitas.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl></div>

      <div class="kartu"><h2>2. Skor mentah per subtes</h2>
        <p class="muted kecil">Setiap baris berdiri sendiri. Jangan membandingkan angka antarbaris atau antarranah: jumlah butir, kesulitan, dan skala tiap subtes berbeda dan belum disetarakan. Tidak ada skor gabungan.</p>
        <div style="overflow-x:auto"><table><tr><th>Subtes</th><th>Skor mentah</th><th>Keterangan</th></tr>${ringkas}</table></div></div>

      <h2 style="margin-top:28px">3. Rincian, pola kesalahan, dan pengamatan</h2>
      ${rinci}

      <div class="kartu"><h2>4. Temuan deskriptif</h2>
        <p class="muted kecil">Temuan hanya menyatakan apa yang terjadi pada tugas-tugas ini dalam sesi ini.</p>
        <ul class="pola">${temuan.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>

      <div class="kartu"><h2>5. Faktor yang membatasi penafsiran</h2>
        ${L.faktor.length ? `<ul class="faktor">${[...L.faktor].sort((a, b) => (a.tingkat === "berat" ? -1 : 1) - (b.tingkat === "berat" ? -1 : 1)).map((f) => `<li class="${f.tingkat}"><b>${f.tingkat}</b>${esc(f.teks)}</li>`).join("")}</ul>` : `<p>Tidak ada faktor khusus yang tercatat untuk sesi ini. Batasan umum di bagian 6 tetap berlaku.</p>`}</div>

      <div class="kartu"><h2>6. Yang tidak dapat disimpulkan dari laporan ini</h2>
        <ul class="pola">${L.batasTafsir.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>

      ${S.hasil.V3 ? panelV3() : ""}

      <div class="kartu no-print"><h2>Unduh dan cetak</h2>
        <div class="aksi">
          <button class="tbl utama" data-aksi="cetak">Cetak / simpan PDF</button>
          <button class="tbl" data-aksi="csv">Unduh ringkasan CSV</button>
          <button class="tbl" data-aksi="laporan-json">Unduh laporan JSON</button>
          <button class="tbl" data-aksi="sesi-json">Unduh data sesi + penilaian V3</button>
        </div></div>

      <p class="kaki">Dihasilkan oleh penskor versi ${esc(L.versiSkor)} dari data aplikasi versi ${esc(L.sesi.versiAplikasi || "?")} · ${esc(new Date().toLocaleString("id-ID"))}.</p>`;
  }

  /* ------------------------- Penilaian manual V3 ------------------------- */
  function panelV3() {
    const pv = S.penilaianV3;
    const rs = S.hasil.V3.respons || [];
    const radio = (nama, id, nilai) => [2, 1, 0].map((n) => `<label><input type="radio" name="${nama}-${id}" value="${n}" data-v3="${nama}" data-id="${esc(id)}" ${String(nilai) === String(n) ? "checked" : ""}/> ${n}</label>`).join("");
    const butir = rs.map((r) => {
      const it = bank.V3.butir.find((b) => b.id === r.id) || {};
      const a = pv.penilai[0].skor[r.id], b = pv.penilai[1].skor[r.id];
      const beda = a !== undefined && b !== undefined && Number(a) !== Number(b);
      return `<div class="v3-butir"><b>${esc(r.id)} · ${esc(it.stem || "")}</b>
        <div class="jaw">${r.jawaban ? esc(r.jawaban) : '<span class="muted">(tidak dijawab)</span>'}</div>
        <div class="rubrik"><div><b>Contoh skor 2</b>${esc((it.skor2 || []).join("; "))}</div><div><b>Contoh skor 1</b>${esc((it.skor1 || []).join("; "))}</div><div><b>Contoh skor 0</b>${esc((it.skor0 || []).join("; "))}</div></div>
        <div class="nilai-baris">
          <fieldset><legend>Penilai 1</legend>${radio("p1", r.id, a)}</fieldset>
          <fieldset><legend>Penilai 2</legend>${radio("p2", r.id, b)}</fieldset>
          <fieldset><legend>Skor akhir</legend>${radio("akhir", r.id, pv.akhir[r.id])}</fieldset>
          ${beda ? '<span class="beda">Penilai berbeda — putuskan skor akhir lewat diskusi dan catat.</span>' : ""}
        </div></div>`;
    }).join("");
    return `<div class="kartu no-print" id="panel-v3"><h2>Penilaian manual V3 (${esc(bank.V3.nama)})</h2>
      <p class="kecil">Dua penilai menilai secara terpisah dengan rubrik. Skor akhir diisi setelah ketidaksepakatan dibahas. Contoh pada rubrik hanya panduan; jawaban yang tidak tercantum dinilai menurut aturan umum.</p>
      <ul class="pola kecil">${bank.V3.aturanSkor.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
      <div class="penilai-kode"><label>Kode penilai 1 <input data-kode="0" value="${esc(pv.penilai[0].kode)}" maxlength="20" /></label><label>Kode penilai 2 <input data-kode="1" value="${esc(pv.penilai[1].kode)}" maxlength="20" /></label></div>
      ${butir}
      <div class="aksi"><button class="tbl" data-aksi="salin-sepakat">Isi skor akhir untuk butir yang disepakati</button></div>
      <p class="muted kecil" id="v3-simpan">${sumber === "perangkat" ? "Penilaian disimpan otomatis di perangkat ini." : "Unduh data sesi + penilaian V3 agar penilaian tidak hilang."}</p></div>`;
  }

  function simpanPenilaian() {
    if (sumber === "perangkat") { try { localStorage.setItem(KUNCI, JSON.stringify(S)); } catch (_) { /* abaikan */ } }
  }

  document.addEventListener("change", (e) => {
    const el = e.target;
    if (!S) return;
    if (el.dataset.v3) {
      const pv = S.penilaianV3, id = el.dataset.id, v = Number(el.value);
      if (el.dataset.v3 === "p1") pv.penilai[0].skor[id] = v;
      else if (el.dataset.v3 === "p2") pv.penilai[1].skor[id] = v;
      else pv.akhir[id] = v;
      pv.diperbaruiISO = new Date().toISOString();
      simpanPenilaian();
      const y = window.scrollY; render(); window.scrollTo(0, y);
    }
  });
  document.addEventListener("input", (e) => {
    if (S && e.target.dataset.kode !== undefined) { S.penilaianV3.penilai[Number(e.target.dataset.kode)].kode = e.target.value.trim(); simpanPenilaian(); }
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-aksi]");
    if (!b || !S) return;
    const a = b.dataset.aksi;
    if (a === "cetak") window.print();
    if (a === "csv") unduh(skor.keCSV(skor.barisRingkas(skor.nilai(S, bank))), `${S.idSesi}-ringkasan.csv`, "text/csv");
    if (a === "laporan-json") unduh(JSON.stringify(skor.nilai(S, bank), null, 2), `${S.idSesi}-laporan.json`, "application/json");
    if (a === "sesi-json") unduh(JSON.stringify(S, null, 2), `${S.idSesi}.json`, "application/json");
    if (a === "salin-sepakat") {
      const pv = S.penilaianV3;
      for (const r of S.hasil.V3.respons || []) {
        const x = pv.penilai[0].skor[r.id], y = pv.penilai[1].skor[r.id];
        if (x !== undefined && x === y && pv.akhir[r.id] === undefined) pv.akhir[r.id] = x;
      }
      simpanPenilaian();
      const yy = window.scrollY; render(); window.scrollTo(0, yy);
    }
  });

  if (new URLSearchParams(location.search).get("dari") === "perangkat") $("dari-perangkat").click();
})();
