/* Inti aplikasi pelaksanaan: sesi, pencatatan, penyimpanan lokal, ekspor, komponen UI. */
(function (G) {
  "use strict";
  const AKD = (G.AKD = G.AKD || {});
  const VERSI = "0.1.0";
  const KUNCI = "akd-sesi-v1";
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const tidur = (ms) => new Promise((r) => setTimeout(r, ms));
  const kini = () => performance.now();

  /* ------------------------- Konfigurasi dari URL ------------------------- */
  const q = new URLSearchParams(location.search);
  const UJI = q.get("uji") === "1";
  const CFG = {
    uji: UJI,
    // Mode uji sistem mempersingkat waktu agar alur dapat dicoba cepat. Data ditandai dan tidak untuk analisis.
    skalaWaktu: UJI ? 0.12 : 1,
    istirahatMs: UJI ? 3000 : 180000,
    bentuk: ["A", "B"].includes(q.get("bentuk")) ? q.get("bentuk") : null,
    subtes: q.get("subtes") ? q.get("subtes").split(",").map((s) => s.trim().toUpperCase()) : null,
  };

  /* ------------------------- Sesi ------------------------- */
  let S = null;
  const acakId = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => b.toString(36).padStart(2, "0")).join("").toUpperCase().slice(0, 6);

  function sesiBaru(langkah) {
    S = {
      versi: VERSI,
      idSesi: `S-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${acakId()}`,
      mode: CFG.uji ? "uji-sistem" : "uji-coba",
      bentuk: CFG.bentuk || (crypto.getRandomValues(new Uint8Array(1))[0] % 2 ? "B" : "A"),
      bentukDitetapkan: !!CFG.bentuk,
      subtesDibatasi: CFG.subtes,
      mulaiMs: Date.now(),
      mulaiISO: new Date().toISOString(),
      langkah, posisi: 0,
      peserta: {}, perangkat: {}, kuesioner: {},
      hasil: {}, kejadian: [], sedang: null, parsial: null,
      status: "berjalan",
    };
    simpan();
    return S;
  }
  function simpan() {
    try { localStorage.setItem(KUNCI, JSON.stringify(S)); } catch (_) { /* penyimpanan tidak tersedia */ }
  }
  function muat() {
    try { const x = JSON.parse(localStorage.getItem(KUNCI)); return x && x.versi === VERSI ? x : null; } catch (_) { return null; }
  }
  function hapusSimpanan() { try { localStorage.removeItem(KUNCI); } catch (_) { /* abaikan */ } }
  function pakai(x) { S = x; return S; }

  /** Catat kejadian dengan waktu relatif terhadap awal sesi (ms). */
  function catat(jenis, data = {}) {
    if (!S) return;
    S.kejadian.push({ t: Date.now() - S.mulaiMs, jenis, subtes: S.sedang, ...data });
    if (S.kejadian.length % 10 === 0) simpan();
  }

  /* ------------------------- Pemantauan lingkungan ------------------------- */
  const gangguan = { tersembunyi: 0 }; // dibaca oleh tugas untuk menandai percobaan terganggu
  function pantau() {
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) gangguan.tersembunyi++;
      catat(document.hidden ? "tab_tersembunyi" : "tab_terlihat");
    });
    window.addEventListener("blur", () => catat("jendela_tidak_fokus"));
    window.addEventListener("focus", () => catat("jendela_fokus"));
    let rt;
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => catat("ukuran_layar_berubah", { lebar: innerWidth, tinggi: innerHeight, dpr: devicePixelRatio }), 300); });
    document.addEventListener("fullscreenchange", () => catat(document.fullscreenElement ? "layar_penuh_masuk" : "layar_penuh_keluar"));
    window.addEventListener("beforeunload", (e) => { if (S && S.status === "berjalan" && S.posisi > 0) { simpan(); e.preventDefault(); e.returnValue = ""; } });
  }

  /** Perkiraan laju segar layar dari median selang requestAnimationFrame. */
  function ukurRefresh(n = 90) {
    return new Promise((res) => {
      const t = [];
      const f = (ts) => { t.push(ts); if (t.length < n) requestAnimationFrame(f); else { const d = t.slice(1).map((x, i) => x - t[i]).sort((a, b) => a - b); const med = d[Math.floor(d.length / 2)]; res({ selangMs: +med.toFixed(2), hz: Math.round(1000 / med) }); } };
      requestAnimationFrame(f);
    });
  }

  /* ------------------------- Komponen UI ------------------------- */
  const panggung = () => $("#panggung");
  function tampil(html, opsi = {}) {
    const p = panggung();
    p.innerHTML = html;
    p.className = opsi.kelas || "";
    const h = p.querySelector("h1, h2, [data-fokus]");
    if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
    window.scrollTo(0, 0);
    return p;
  }
  function kepala({ judul = "", bagian = "", waktu = false } = {}) {
    $("#k-judul").textContent = judul;
    $("#k-bagian").textContent = bagian;
    $("#k-waktu").hidden = !waktu;
  }
  function setWaktu(ms) {
    const el = $("#k-waktu");
    const s = Math.max(0, Math.ceil(ms / 1000));
    el.textContent = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
    el.classList.toggle("habis", ms < 60000 * CFG.skalaWaktu && ms > 0);
  }
  /** Tunggu klik pada elemen yang cocok dengan selektor di dalam panggung. */
  function tungguKlik(sel) {
    return new Promise((res) => {
      const h = (e) => { const t = e.target.closest(sel); if (t && !t.disabled && panggung().contains(t)) { panggung().removeEventListener("click", h); res(t); } };
      panggung().addEventListener("click", h);
    });
  }
  /** Dialog konfirmasi di dalam halaman. */
  function tanya(teks, ya = "Ya", tidak = "Batal") {
    return new Promise((res) => {
      const d = document.createElement("div");
      d.className = "dialog-latar";
      d.innerHTML = `<div class="dialog" role="dialog" aria-modal="true"><p>${esc(teks)}</p><div class="baris"><button class="tbl" data-j="0">${esc(tidak)}</button><button class="tbl utama" data-j="1">${esc(ya)}</button></div></div>`;
      document.body.appendChild(d);
      d.querySelector('[data-j="1"]').focus();
      d.addEventListener("click", (e) => { const b = e.target.closest("[data-j]"); if (b) { d.remove(); res(b.dataset.j === "1"); } });
    });
  }
  /** Layar teks dengan satu tombol lanjut. */
  async function layarLanjut(html, label = "Lanjut") {
    tampil(`<div class="kartu">${html}<div class="aksi"><button class="tbl utama" data-aksi="lanjut">${esc(label)}</button></div></div>`);
    await tungguKlik('[data-aksi="lanjut"]');
  }
  /** Hitung mundur; mengembalikan objek dengan sisa() dan berhenti(). */
  function hitungMundur(ms, onTick, onHabis) {
    const akhir = kini() + ms;
    let id = null, aktif = true;
    const tick = () => {
      if (!aktif) return;
      const sisa = akhir - kini();
      onTick && onTick(sisa);
      if (sisa <= 0) { aktif = false; clearInterval(id); onHabis && onHabis(); }
    };
    id = setInterval(tick, 200);
    tick();
    return { sisa: () => Math.max(0, akhir - kini()), berhenti: () => { aktif = false; clearInterval(id); } };
  }
  /** Tunggu tombol papan ketik (daftar kode) atau klik tombol respons. */
  function tungguRespons(peta, batasMs) {
    // peta: { "f": "kiri", "j": "kanan" } untuk tombol, dan elemen [data-respon] untuk klik.
    return new Promise((res) => {
      const t0 = kini();
      let tm = null;
      const selesai = (nilai, cara) => { document.removeEventListener("keydown", k); panggung().removeEventListener("click", c); clearTimeout(tm); res({ nilai, rt: kini() - t0, cara }); };
      const k = (e) => { const v = peta[e.key.toLowerCase()]; if (v !== undefined && !e.repeat) { e.preventDefault(); selesai(v, "papan-ketik"); } };
      const c = (e) => { const b = e.target.closest("[data-respon]"); if (b && panggung().contains(b)) selesai(b.dataset.respon, "klik"); };
      document.addEventListener("keydown", k);
      panggung().addEventListener("click", c);
      if (batasMs) tm = setTimeout(() => selesai(null, "waktu-habis"), batasMs);
    });
  }

  /* ------------------------- Ekspor ------------------------- */
  function unduh(isi, nama, tipe) {
    const url = URL.createObjectURL(new Blob([isi], { type: tipe }));
    const a = Object.assign(document.createElement("a"), { href: url, download: nama });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }
  const csvSel = (v) => { const s = v === null || v === undefined ? "" : typeof v === "object" ? JSON.stringify(v) : String(v); return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  /** CSV format panjang: satu baris per respons butir/percobaan. */
  function keCSV(x) {
    const kol = ["id_sesi", "mode", "bentuk", "subtes", "status_subtes", "bagian", "urutan", "id_butir", "jangkar", "jawaban", "benar", "waktu_ms", "kunjungan", "ganti_jawaban", "terganggu", "catatan"];
    const rows = [kol.join(",")];
    for (const [kode, h] of Object.entries(x.hasil)) {
      for (const r of h.respons || []) {
        rows.push([x.idSesi, x.mode, x.bentuk, kode, h.status, r.bagian ?? "", r.urutan, r.id, r.jangkar ?? "", r.jawaban, r.benar, r.waktuMs !== undefined ? Math.round(r.waktuMs) : "", r.kunjungan ?? "", r.ganti ?? "", r.terganggu ?? "", r.catatan ?? ""].map(csvSel).join(","));
      }
    }
    return rows.join("\n");
  }

  AKD.inti = { VERSI, CFG, $, esc, tidur, kini, sesiBaru, simpan, muat, pakai, hapusSimpanan, catat, pantau, gangguan, ukurRefresh, tampil, kepala, setWaktu, tungguKlik, tanya, layarLanjut, hitungMundur, tungguRespons, unduh, keCSV, get S() { return S; } };
})(typeof window !== "undefined" ? window : globalThis);
