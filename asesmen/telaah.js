/* Halaman telaah (mode pengembangan): menampilkan seluruh bank butir dengan kunci. */
{
  const { bank, gambar, matriks, periksa } = window.AKD;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const bold = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b><u>$1</u></b>");
  const L = (i) => String.fromCharCode(65 + i);
  const EST = { M: "mudah", S: "sedang", T: "sulit" };
  const { hasil, catatan } = periksa.runAll(bank);

  const RANAH = [
    { kode: "VER", nama: "Pemahaman verbal", sub: ["V1", "V2", "V3"] },
    { kode: "PC", nama: "Penalaran cair", sub: ["P1", "P2", "P3"] },
    { kode: "VS", nama: "Visual-spasial", sub: ["S1", "S2"] },
    { kode: "MK", nama: "Memori kerja", sub: ["M1", "M2", "M3"] },
    { kode: "KP", nama: "Kecepatan pemrosesan", sub: ["K3", "K1", "K2"] },
  ];

  const status = (kode, id) => {
    const r = hasil[kode]?.[id];
    if (!r) return "";
    return r.ok ? `<span class="badge ok">✓ lolos pemeriksaan otomatis</span>` : `<span class="badge bad">✗ ${r.issues.length} masalah</span>`;
  };
  const issues = (kode, id) => { const r = hasil[kode]?.[id]; return r && !r.ok ? `<p class="issues">${r.issues.map(esc).join("<br>")}</p>` : ""; };
  const head = (kode, b, latihan) => `<div class="item-head"><b>${esc(b.id)}</b>${latihan ? `<span class="badge latihan">latihan (dengan umpan balik)</span>` : `<span class="badge est">kesulitan perkiraan: ${EST[b.est] || "—"}</span>`}${status(kode, b.id)}</div>`;
  const note = (b) => (b.catatan ? `<div class="note">Catatan telaah: ${esc(b.catatan)}</div>` : "") + (b.umpanBalik ? `<div class="note keytxt">Umpan balik latihan: ${esc(b.umpanBalik)}</div>` : "");
  const instr = (lines) => `<div class="instr"><b>Instruksi baku</b><ol>${lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ol></div>`;
  const meta = (s, extra = []) => `<div class="meta"><span>Kode ${s.kode}</span>${s.waktuDetik ? `<span>Batas waktu ${s.waktuDetik >= 60 ? `${s.waktuDetik / 60} menit` : `${s.waktuDetik} detik`}</span>` : ""}${s.targetButir ? `<span>Bentuk peserta: ${s.targetButir} butir</span>` : ""}${extra.map((e) => `<span>${esc(e)}</span>`).join("")}</div>`;

  /* ---------- Penyaji per format ---------- */
  function pgItem(kode, b, idx, latihan) {
    const order = latihan ? b.opts.map((_, i) => i) : periksa.displayOrder(b, idx).order;
    const lis = order.map((oi, k) => `<li class="${oi === 0 ? "key" : ""}"><span class="l">${L(k)}</span><span>${esc(b.opts[oi])}${oi === 0 ? ' <span class="keytxt">✓ kunci</span>' : ""}</span>${b.why && b.why[oi] ? `<span class="why">Pengecoh: ${esc(b.why[oi])}</span>` : ""}</li>`).join("");
    return `<div class="item">${head(kode, b, latihan)}<p class="stem">${bold(b.stem)}</p>${b.rel ? `<p class="rule">Hubungan yang dimaksud: ${esc(b.rel)}</p>` : ""}<ul class="opts">${lis}</ul>${note(b)}${issues(kode, b.id)}</div>`;
  }

  function openItem(kode, b, latihan) {
    const row = (label, arr) => `<tr><th>${label}</th><td>${arr.map(esc).join("; ")}</td></tr>`;
    const body = latihan
      ? `<table class="rubrik"><tr><th>Contoh skor 2</th><td>${esc(b.contoh2)}</td></tr><tr><th>Contoh skor 1</th><td>${esc(b.contoh1)}</td></tr><tr><th>Contoh skor 0</th><td>${esc(b.contoh0)}</td></tr></table>`
      : `<table class="rubrik">${row("Skor 2", b.skor2)}${row("Skor 1", b.skor1)}${row("Skor 0", b.skor0)}</table>`;
    return `<div class="item">${head(kode, b, latihan)}<p class="stem"><b>${esc(b.stem)}</b></p>${body}${note(b)}${issues(kode, b.id)}</div>`;
  }

  function matrixItem(b, latihan) {
    const m = matriks.build(b);
    const opts = m.options.map((o, i) => `<div class="vopt ${o.isKey ? "key" : ""}"><div><b>${L(i)}</b>${o.isKey ? ' <span class="keytxt">✓ kunci</span>' : ""}</div>${gambar.cellSVG(o.cell)}${o.why ? `<div class="why">${esc(o.why)}</div>` : ""}</div>`).join("");
    return `<div class="item">${head("P1", b, latihan)}${gambar.matrixHTML(m.grid)}<div class="vopts">${opts}</div>${b.aturan ? `<p class="rule">Aturan: ${esc(b.aturan)}</p>` : ""}${note(b)}${issues("P1", b.id)}</div>`;
  }

  function dedItem(b, latihan) {
    const P = bank.P2.pilihan, K = { B: 0, S: 1, T: 2 };
    const lis = P.map((p, i) => { const key = K[b.kunci] === i; const code = "BST"[i]; return `<li class="${key ? "key" : ""}"><span class="l">${L(i)}</span><span>${p}${key ? ' <span class="keytxt">✓ kunci</span>' : ""}</span>${b.why && b.why[code] ? `<span class="why">Pengecoh: ${esc(b.why[code])}</span>` : ""}</li>`; }).join("");
    const info = hasil.P2?.[b.id]?.info;
    return `<div class="item">${head("P2", b, latihan)}<ol class="premis">${b.premis.map((p) => `<li>${esc(p)}</li>`).join("")}</ol><p class="stem">Pernyataan: <b>${esc(b.pernyataan)}</b></p><ul class="opts">${lis}</ul>${info ? `<p class="rule">Diperiksa dengan enumerasi lengkap (${esc(b.model.jenis)}): ${esc(info)}</p>` : ""}${note(b)}${issues("P2", b.id)}</div>`;
  }

  function rotItem(t, latihan) {
    const cells = bank.POLIOMINO[t.bentuk];
    return `<div class="item">${head("S1", t, latihan)}<div class="pair">${gambar.polyominoSVG(cells, t.kiri, false, 130)}${gambar.polyominoSVG(cells, t.kanan, t.cermin, 130)}<div><p class="keytxt">Kunci: <b>${t.kunci.toUpperCase()}</b></p><p class="rule">Bentuk ${esc(t.bentuk)} · selisih sudut ${t.selisih ?? Math.abs(t.kanan - t.kiri)}°</p></div></div>${note(t)}${issues("S1", t.id)}</div>`;
  }

  function cubeItem(b, latihan) {
    const J = bank.S2.jenisPengecoh;
    const opts = b.opsi.map((v, i) => `<div class="vopt ${i === b.kunci ? "key" : ""}"><div><b>${L(i)}</b>${i === b.kunci ? ' <span class="keytxt">✓ kunci</span>' : ""}</div>${gambar.cubeSVG(v, b.cells, 110)}${i !== b.kunci ? `<div class="why">${esc(J[b.jenis[i]] || b.jenis[i])}</div>` : ""}</div>`).join("");
    return `<div class="item">${head("S2", b, latihan)}${gambar.netSVG(b.cells, 230)}<div class="vopts" style="margin-top:10px">${opts}</div>${b.jarakJaring ? `<p class="rule">Jarak terjauh antarsisi terlihat pada jaring: ${b.jarakJaring} langkah</p>` : ""}${note(b)}${issues("S2", b.id)}</div>`;
  }

  /* ---------- Subtes ---------- */
  function subtes(kode) {
    const s = bank[kode];
    let html = `<section class="card" id="${kode}"><h2>${kode} ${esc(s.nama)}</h2>`;
    switch (kode) {
      case "V1": case "V2": case "P3":
        html += meta(s, [`Bank uji coba: ${s.butir.length} butir`, "5 opsi"]) + instr(s.instruksi);
        html += s.latihan.map((b) => pgItem(kode, b, 0, true)).join("") + s.butir.map((b, i) => pgItem(kode, b, i, false)).join("");
        break;
      case "V3":
        html += meta(s, [`Bank uji coba: ${s.butir.length} butir`, "Jawaban terbuka, skor 0/1/2 manual"]) + instr(s.instruksi);
        html += `<div class="instr rubrik"><b>Aturan pemberian skor</b><ol>${s.aturanSkor.map((l) => `<li>${esc(l)}</li>`).join("")}</ol></div><p class="muted">${esc(s.catatanOrisinalitas)}</p>`;
        html += s.latihan.map((b) => openItem(kode, b, true)).join("") + s.butir.map((b) => openItem(kode, b, false)).join("");
        break;
      case "P1":
        html += meta(s, [`Bank uji coba: ${s.butir.length} butir`, "6 opsi, desain pengecoh seimbang 2×3"]) + instr(s.instruksi);
        html += s.latihan.map((b) => matrixItem(b, true)).join("") + s.butir.map((b) => matrixItem(b, false)).join("");
        break;
      case "P2":
        html += meta(s, [`Bank uji coba: ${s.butir.length} butir`, "3 pilihan tetap"]) + instr(s.instruksi);
        html += s.latihan.map((b) => dedItem(b, true)).join("") + s.butir.map((b) => dedItem(b, false)).join("");
        break;
      case "S1":
        html += meta(s, ["Akurasi dan waktu respons"]) + instr(s.instruksi) + `<p class="muted">${esc(s.catatan)}</p>`;
        html += s.latihan.map((t) => rotItem(t, true)).join("") + s.butir.map((t) => rotItem(t, false)).join("");
        break;
      case "S2":
        html += meta(s, [`Bank uji coba: ${s.butir.length} butir`, "4 opsi"]) + instr(s.instruksi) + `<p class="muted">${esc(s.catatan)}</p>`;
        html += s.latihan.map((b) => cubeItem(b, true)).join("") + s.butir.map((b) => cubeItem(b, false)).join("");
        break;
      case "M1": {
        html += meta(s, [`Tampil ${s.tampilMs} ms per angka`]) + instr(s.instruksi.maju) + instr(s.instruksi.mundur);
        html += `<p>${esc(s.aturanHenti)} ${esc(s.skor)}</p>`;
        const tab = (rows) => `<div class="scroll"><table><tr><th>ID</th><th>Panjang</th><th>Urutan tampil</th><th>Jawaban benar</th><th>Cek</th></tr>${rows.map(([t, back]) => `<tr><td>${t.id}</td><td>${t.panjang}</td><td class="seq">${t.urutan.join(" ")}</td><td class="seq keytxt">${(back ? [...t.urutan].reverse() : t.urutan).join(" ")}</td><td>${hasil.M1[t.id].ok ? "✓" : "✗ " + esc(hasil.M1[t.id].issues.join("; "))}</td></tr>`).join("")}</table></div>`;
        html += `<h3>Latihan</h3><p class="seq">Maju: ${s.latihanMaju.map((x) => x.join(" ")).join(" | ")} · Mundur: ${s.latihanMundur.map((x) => x.join(" ")).join(" | ")}</p>`;
        html += `<h3>Maju</h3>${tab(s.maju.map((t) => [t, false]))}<h3>Mundur</h3>${tab(s.mundur.map((t) => [t, true]))}`;
        break;
      }
      case "M2":
        html += meta(s, [`Grid ${s.grid}×${s.grid}`, `Tampil ${s.tampilMs} ms per kotak`]) + instr(s.instruksi) + `<p>${esc(s.aturanHenti)} ${esc(s.skor)} ${esc(s.catatan)}</p>`;
        html += `<div class="vopts">${s.butir.map((t) => `<div class="vopt"><b>${t.id}</b>${gambar.gridSVG(4, t.urutan, 110)}<div class="why">${hasil.M2[t.id].ok ? "✓" : "✗"} urutan: ${t.urutan.join(", ")}</div></div>`).join("")}</div>`;
        break;
      case "M3":
        html += meta(s, [`Huruf tampil ${s.hurufMs} ms`]) + instr(s.instruksi) + `<p>${esc(s.batasHitung)} ${esc(s.skor)}</p>`;
        html += `<div class="scroll"><table><tr><th>ID</th><th>Panjang</th><th>Urutan hitungan → huruf</th><th>Jawaban huruf</th><th>Cek</th></tr>${s.butir.map((t) => `<tr><td>${t.id}</td><td>${t.panjang}</td><td>${t.unsur.map((u) => `${esc(u.soal.teks)} <span class="keytxt">(${u.soal.benar ? "B" : "S"})</span> → <b>${u.huruf}</b>`).join("<br>")}</td><td class="seq keytxt">${t.unsur.map((u) => u.huruf).join(" ")}</td><td>${hasil.M3[t.id].ok ? "✓" : "✗"}</td></tr>`).join("")}</table></div>`;
        break;
      case "K1": case "K2": {
        const extra = kode === "K1" ? s.catatan : "";
        html += meta(s, [`${s.butir.length} percobaan tersedia`]) + instr(s.instruksi) + `<p>${esc(s.skor)} ${esc(extra)}</p>`;
        const row = (gs) => `<span class="krow">${gs.map((g) => gambar.glyphSVG(g, 30)).join("")}</span>`;
        const fails = Object.values(hasil[kode]).filter((r) => !r.ok).length;
        html += `<p>${s.butir.length - fails}/${s.butir.length} percobaan lolos pemeriksaan kunci. Sepuluh percobaan pertama:</p>`;
        html += `<div class="scroll"><table>${s.butir.slice(0, 10).map((t, i) => kode === "K1"
          ? `<tr><td>${i + 1}</td><td>${row(t.kiri)}${row(t.kanan)}</td><td class="keytxt">${t.kunci.toUpperCase()}${t.posisiBeda !== null ? ` (posisi ${t.posisiBeda + 1})` : ""}</td></tr>`
          : `<tr><td>${i + 1}</td><td>Target: ${row(t.target)}</td><td>${row(t.baris)}</td><td class="keytxt">${t.kunci.toUpperCase()}</td></tr>`).join("")}</table></div>`;
        break;
      }
      case "K3":
        html += meta(s, [`${s.butir.length} percobaan`]) + instr(s.instruksi) + `<p>${esc(s.peran)}</p><p class="seq">${s.butir.map((t) => (t.arah === "kiri" ? "←" : "→")).join(" ")}</p>`;
        break;
    }
    return html + "</section>";
  }

  /* ---------- Rakit halaman ---------- */
  $("toc").innerHTML = `<a href="#ringkasan">Pemeriksaan</a>` + RANAH.flatMap((r) => r.sub.map((k) => `<a href="#${k}">${k} ${esc(bank[k].nama)}</a>`)).join("");
  const rows = Object.entries(hasil).map(([k, items]) => { const v = Object.values(items); const bad = v.filter((r) => !r.ok).length; return `<tr><td>${k}</td><td>${v.length - bad}/${v.length}</td><td>${bad ? `<span class="badge bad">${bad} bermasalah</span>` : `<span class="badge ok">semua lolos</span>`}</td></tr>`; }).join("");
  $("sum").innerHTML = `<div class="scroll"><table class="sumtab"><tr><th>Subtes</th><th>Lolos</th><th>Status</th></tr>${rows}</table></div><h3>Catatan sebaran</h3><ul>${catatan.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>`;
  $("content").innerHTML = RANAH.map((r) => `<div class="ranah"><h2>${esc(r.nama)}</h2>${r.sub.map(subtes).join("")}</div>`).join("");
  $("hide-keys").addEventListener("change", (e) => document.body.classList.toggle("hide", e.target.checked));
}
