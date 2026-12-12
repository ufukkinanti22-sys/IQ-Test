/* Permainan latihan logika — alur, penilaian skor mentah, dan sertifikat penyelesaian.
 * Tidak ada konversi ke IQ, persentil, atau kategori: soal belum memiliki norma. */
(() => {
  "use strict";

  const TIME_LIMIT_MIN = 40;
  const KEYS = ["A", "B", "C", "D"];
  const $ = (id) => document.getElementById(id);

  const state = {
    name: "",
    order: [],        // daftar soal sesuai urutan tampil
    perm: [],         // urutan opsi (indeks asli) per soal
    answers: [],      // indeks opsi asli yang dipilih, atau null
    cur: 0,
    startedAt: 0,
    deadline: 0,
    timer: null,
    result: null,
  };

  /* ===================== Utilitas ===================== */
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmtTime = (ms) => {
    const s = Math.max(0, Math.round(ms / 1000));
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  };
  const show = (id) => {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    $(id).classList.add("active");
    window.scrollTo(0, 0);
  };

  /** Urutkan soal dari mudah ke sulit, kategori diselang-seling di setiap tingkat. */
  function buildOrder() {
    const out = [];
    [1, 2, 3].forEach((d) => {
      const byCat = {};
      QUESTIONS.filter((q) => q.d === d).forEach((q) => (byCat[q.cat] ||= []).push(q));
      const lists = Object.values(byCat).map(shuffle);
      while (lists.some((l) => l.length)) lists.forEach((l) => l.length && out.push(l.shift()));
    });
    return out;
  }

  /* ===================== Gambar SVG untuk soal spasial ===================== */
  let svgUid = 0;
  const LAYOUT = {
    1: [[50, 50]],
    2: [[29, 50], [71, 50]],
    3: [[50, 29], [28, 70], [72, 70]],
    4: [[30, 30], [70, 30], [30, 70], [70, 70]],
    5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]],
    6: [[22, 33], [50, 33], [78, 33], [22, 67], [50, 67], [78, 67]],
  };
  const SIZE = { 1: 30, 2: 18, 3: 16, 4: 15, 5: 12, 6: 11 };

  function shapePath(s, z) {
    const pts = (arr) => `<polygon points="${arr.map(([x, y]) => `${(x * z).toFixed(2)},${(y * z).toFixed(2)}`).join(" ")}"`;
    switch (s) {
      case "circle": return `<circle r="${z * 0.85}"`;
      case "square": return `<rect x="${-z * 0.78}" y="${-z * 0.78}" width="${z * 1.56}" height="${z * 1.56}"`;
      case "triangle": return pts([[0, -1], [0.95, 0.72], [-0.95, 0.72]]);
      case "diamond": return pts([[0, -1], [0.72, 0], [0, 1], [-0.72, 0]]);
      case "arrow": return pts([[0, -1], [0.72, -0.12], [0.27, -0.12], [0.27, 1], [-0.27, 1], [-0.27, -0.12], [-0.72, -0.12]]);
      case "star": {
        const p = [];
        for (let i = 0; i < 10; i++) {
          const r = i % 2 ? 0.43 : 1, a = (Math.PI / 5) * i - Math.PI / 2;
          p.push([Math.cos(a) * r, Math.sin(a) * r + 0.08]);
        }
        return pts(p);
      }
    }
    return "";
  }

  function cellSVG(cell) {
    const id = `g${++svgUid}`;
    const n = cell.n, z = SIZE[n];
    const fill = cell.f === "solid" ? "#1c2333" : cell.f === "half" ? `url(#${id})` : "#fff";
    const shapes = LAYOUT[n].map(([x, y]) =>
      `<g transform="translate(${x} ${y}) rotate(${cell.r})">${shapePath(cell.s, z)} fill="${fill}" stroke="#1c2333" stroke-width="3" stroke-linejoin="round"/></g>`
    ).join("");
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${id}"><stop offset=".5" stop-color="#1c2333"/><stop offset=".5" stop-color="#fff"/></linearGradient></defs>${shapes}</svg>`;
  }

  /* ===================== Alur tes ===================== */
  function startTest(name) {
    state.name = name;
    state.order = buildOrder();
    state.perm = state.order.map((q) => shuffle(q.opts.map((_, i) => i)));
    state.answers = state.order.map(() => null);
    state.cur = 0;
    state.startedAt = Date.now();
    state.deadline = state.startedAt + TIME_LIMIT_MIN * 60 * 1000;
    $("timer").classList.remove("warn");
    clearInterval(state.timer);
    state.timer = setInterval(tick, 500);
    tick();
    buildNav();
    renderQuestion();
    show("screen-test");
  }

  function tick() {
    const left = state.deadline - Date.now();
    $("timer").textContent = fmtTime(left);
    $("timer").classList.toggle("warn", left < 5 * 60 * 1000);
    if (left <= 0) finish(true);
  }

  function buildNav() {
    $("q-nav").innerHTML = state.order.map((_, i) => `<button data-i="${i}">${i + 1}</button>`).join("");
  }

  function updateNav() {
    $("q-nav").querySelectorAll("button").forEach((b, i) => {
      b.classList.toggle("done", state.answers[i] !== null);
      b.classList.toggle("cur", i === state.cur);
    });
    const answered = state.answers.filter((a) => a !== null).length;
    $("progress-bar").style.width = `${(answered / state.order.length) * 100}%`;
  }

  function renderQuestion() {
    const i = state.cur, q = state.order[i];
    $("q-count").textContent = `Soal ${i + 1} / ${state.order.length}`;
    $("q-cat").textContent = CATEGORIES[q.cat].label;
    $("q-diff").textContent = ["", "● MUDAH", "●● SEDANG", "●●● SULIT"][q.d];
    $("q-text").textContent = q.q;

    if (q.type === "matrix") {
      $("q-visual").innerHTML = `<div class="matrix">${q.grid.map((c) => `<div>${cellSVG(c)}</div>`).join("")}<div class="q">?</div></div>`;
    } else {
      $("q-visual").innerHTML = "";
    }

    const opts = $("q-options");
    opts.classList.toggle("visual", q.type === "matrix");
    opts.innerHTML = state.perm[i].map((orig, k) => {
      const body = q.type === "matrix" ? cellSVG(q.opts[orig]) : `<span>${esc(q.opts[orig])}</span>`;
      const sel = state.answers[i] === orig ? " sel" : "";
      return `<button class="opt${sel}" data-orig="${orig}"><span class="key">${KEYS[k]}</span>${body}</button>`;
    }).join("");

    $("btn-prev").disabled = i === 0;
    $("btn-next").textContent = i === state.order.length - 1 ? "Selesai ✓" : "Berikutnya →";
    updateNav();
  }

  function choose(orig) {
    state.answers[state.cur] = orig;
    renderQuestion();
    // Lanjut otomatis setelah jeda singkat agar pilihan terlihat.
    const at = state.cur;
    setTimeout(() => {
      if (state.cur === at && at < state.order.length - 1 && $("screen-test").classList.contains("active")) go(at + 1);
    }, 350);
  }

  function go(i) {
    state.cur = Math.max(0, Math.min(state.order.length - 1, i));
    renderQuestion();
  }

  function finish(timeUp = false) {
    if (!$("screen-test").classList.contains("active")) return;
    if (!timeUp) {
      const empty = state.answers.filter((a) => a === null).length;
      const msg = empty
        ? `Masih ada ${empty} soal yang belum dijawab. Selesaikan tes sekarang?`
        : "Selesaikan tes dan lihat hasil?";
      if (!confirm(msg)) return;
    }
    clearInterval(state.timer);
    const elapsed = Math.min(Date.now(), state.deadline) - state.startedAt;
    state.result = score(elapsed);
    renderResult(timeUp);
  }

  /* ===================== Penilaian ===================== */
  function score(elapsed) {
    let pts = 0, max = 0, correct = 0;
    const cats = {};
    Object.keys(CATEGORIES).forEach((k) => (cats[k] = { pts: 0, max: 0, correct: 0, total: 0 }));
    state.order.forEach((q, i) => {
      const ok = state.answers[i] === q.a;
      max += q.d; cats[q.cat].max += q.d; cats[q.cat].total++;
      if (ok) { pts += q.d; correct++; cats[q.cat].pts += q.d; cats[q.cat].correct++; }
    });
    const date = new Date();
    const answered = state.answers.filter((a) => a !== null).length;
    const id = certId(state.name, correct, date);
    return { pts, max, correct, answered, total: state.order.length, cats, elapsed, date, id };
  }

  function certId(name, correct, date) {
    let h = 2166136261;
    for (const ch of `${name}|${correct}|${date.getTime()}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    const ymd = date.toISOString().slice(0, 10).replace(/-/g, "");
    return `LATIHAN-${ymd}-${(h >>> 0).toString(36).toUpperCase().padStart(7, "0")}`;
  }

  /* ===================== Tampilan hasil ===================== */
  function renderResult(timeUp) {
    const r = state.result;
    $("r-name").textContent = state.name;
    $("r-correct-big").textContent = r.correct;
    $("r-of").textContent = `dari ${r.total} soal`;
    $("r-pts").textContent = `${r.pts} / ${r.max}`;
    $("r-skip").textContent = `${r.total - r.answered}`;
    $("r-time").textContent = fmtTime(r.elapsed) + (timeUp ? " ⏰" : "");
    $("r-desc").textContent = "Gunakan pembahasan di bawah untuk melihat pola soal yang belum terpecahkan. Skor ini hanya menggambarkan hasil pada 36 soal latihan ini.";

    $("r-cats").innerHTML = Object.entries(r.cats).map(([k, c]) => {
      const v = Math.round((c.correct / c.total) * 100);
      return `<div class="bar-row"><div class="top"><span>${CATEGORIES[k].label} <small>· ${CATEGORIES[k].desc}</small></span><span>${c.correct} dari ${c.total} benar</span></div><div class="bar"><i style="width:${v}%"></i></div></div>`;
    }).join("");

    $("review").innerHTML = state.order.map((q, i) => {
      const ans = state.answers[i], ok = ans === q.a;
      const fmtAns = (idx) => idx === null ? "<i>tidak dijawab</i>" : q.type === "matrix" ? cellSVG(q.opts[idx]) : esc(q.opts[idx]);
      const qText = q.type === "matrix" ? `Matriks pola visual (${CATEGORIES[q.cat].label})` : esc(q.q);
      return `<div class="review-item"><div class="mark ${ok ? "ok" : "bad"}">${ok ? "✓" : "✗"}</div><div>
        <p><b>${i + 1}.</b> ${qText}</p>
        <p>Jawaban Anda: ${fmtAns(ans)} ${ok ? "" : `&nbsp;·&nbsp; Benar: ${fmtAns(q.a)}`}</p>
        <p class="ex">${esc(q.ex)}</p></div></div>`;
    }).join("");

    show("screen-result");
    drawCertificate();
  }

  /* ===================== Sertifikat ===================== */
  const SERIF = '"Playfair Display", Georgia, "Times New Roman", serif';
  const SANS = '"Inter", "Segoe UI", Arial, sans-serif';
  const SCRIPT = '"Great Vibes", "Brush Script MT", cursive';

  async function drawCertificate() {
    try {
      await Promise.all([
        document.fonts.load(`700 60px "Playfair Display"`),
        document.fonts.load(`60px "Great Vibes"`),
        document.fonts.load(`600 30px "Inter"`),
        document.fonts.load(`400 30px "Inter"`),
      ]);
    } catch (_) { /* fallback ke font sistem */ }

    const r = state.result;
    const cv = $("cert"), g = cv.getContext("2d");
    const W = cv.width, H = cv.height, cx = W / 2;
    const NAVY = "#1f3a5f", GOLD = "#b8893b", INK = "#1c2333", MUTED = "#6b7280";

    // Latar
    const bg = g.createRadialGradient(cx, H / 2, 100, cx, H / 2, W * 0.7);
    bg.addColorStop(0, "#fffdf8"); bg.addColorStop(1, "#f3ecdc");
    g.fillStyle = bg; g.fillRect(0, 0, W, H);

    // Pola guilloche halus di latar
    g.save(); g.globalAlpha = 0.05; g.strokeStyle = NAVY; g.lineWidth = 1.5;
    for (let k = 0; k < 36; k++) {
      g.beginPath(); g.ellipse(cx, H / 2 + 40, 520, 200, (Math.PI / 36) * k, 0, Math.PI * 2); g.stroke();
    }
    g.restore();

    // Bingkai
    g.fillStyle = NAVY; g.fillRect(0, 0, W, 34); g.fillRect(0, H - 34, W, 34); g.fillRect(0, 0, 34, H); g.fillRect(W - 34, 0, 34, H);
    g.strokeStyle = GOLD; g.lineWidth = 6; g.strokeRect(60, 60, W - 120, H - 120);
    g.lineWidth = 2; g.strokeRect(78, 78, W - 156, H - 156);
    // Ornamen sudut
    [[78, 78, 1, 1], [W - 78, 78, -1, 1], [78, H - 78, 1, -1], [W - 78, H - 78, -1, -1]].forEach(([x, y, sx, sy]) => {
      g.save(); g.translate(x, y); g.scale(sx, sy); g.fillStyle = GOLD;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(90, 0); g.lineTo(0, 90); g.closePath(); g.globalAlpha = 0.18; g.fill();
      g.globalAlpha = 1; g.beginPath(); g.arc(26, 26, 9, 0, Math.PI * 2); g.fill();
      g.restore();
    });

    g.textAlign = "center"; g.textBaseline = "alphabetic";

    // Kop
    g.fillStyle = GOLD; g.font = `600 30px ${SANS}`;
    spaced(g, "PERMAINAN LATIHAN LOGIKA", cx, 175, 6);
    g.fillStyle = NAVY; g.font = `700 128px ${SERIF}`;
    g.fillText("Sertifikat Penyelesaian", cx, 315);
    ornamentLine(g, cx, 360, 260, GOLD);

    g.fillStyle = MUTED; g.font = `400 34px ${SANS}`;
    g.fillText("Dengan bangga diberikan kepada", cx, 440);

    // Nama
    let size = 150;
    g.font = `${size}px ${SCRIPT}`;
    while (g.measureText(state.name).width > 1300 && size > 70) { size -= 6; g.font = `${size}px ${SCRIPT}`; }
    g.fillStyle = INK; g.fillText(state.name, cx, 585);
    g.strokeStyle = GOLD; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 560, 620); g.lineTo(cx + 560, 620); g.stroke();

    g.fillStyle = "#374151"; g.font = `400 32px ${SANS}`;
    g.fillText(`telah menyelesaikan permainan latihan logika berisi ${r.total} soal angka, kata,`, cx, 685);
    g.fillText("penalaran, dan pola gambar, dengan hasil sebagai berikut:", cx, 730);

    // Medali skor
    const my = 925;
    g.save();
    g.shadowColor = "rgba(0,0,0,.18)"; g.shadowBlur = 24; g.shadowOffsetY = 8;
    g.fillStyle = NAVY; g.beginPath(); g.arc(cx, my, 150, 0, Math.PI * 2); g.fill();
    g.restore();
    // gerigi emas
    g.fillStyle = GOLD; g.beginPath();
    for (let i = 0; i <= 72; i++) {
      const a = (Math.PI * 2 * i) / 72, rr = i % 2 ? 150 : 162;
      g.lineTo(cx + Math.cos(a) * rr, my + Math.sin(a) * rr);
    }
    g.fill();
    g.fillStyle = NAVY; g.beginPath(); g.arc(cx, my, 146, 0, Math.PI * 2); g.fill();
    g.strokeStyle = GOLD; g.lineWidth = 3; g.beginPath(); g.arc(cx, my, 128, 0, Math.PI * 2); g.stroke();
    g.fillStyle = "#e9d6ad"; g.font = `600 28px ${SANS}`; spaced(g, "BENAR", cx, my - 62, 6);
    g.fillStyle = "#fff"; g.font = `700 112px ${SERIF}`; g.fillText(`${r.correct}/${r.total}`, cx, my + 46);
    g.fillStyle = "#e9d6ad"; g.font = `600 22px ${SANS}`; spaced(g, "★ ★ ★", cx, my + 98, 8);

    // Panel kiri: klasifikasi
    g.textAlign = "center";
    infoBlock(g, cx - 520, my - 40, "POIN LATIHAN", `${r.pts} dari ${r.max}`, NAVY, GOLD, MUTED);
    infoBlock(g, cx - 520, my + 85, "WAKTU PENGERJAAN", fmtTime(r.elapsed), NAVY, GOLD, MUTED, 40);

    // Panel kanan: kategori
    g.textAlign = "left";
    const bx = cx + 300, bw = 360;
    g.fillStyle = GOLD; g.font = `600 24px ${SANS}`; spacedLeft(g, "BENAR PER JENIS SOAL", bx, my - 95, 4);
    Object.entries(r.cats).forEach(([k, c], i) => {
      const y = my - 45 + i * 52, v = c.correct / c.total;
      g.fillStyle = INK; g.font = `600 26px ${SANS}`; g.textAlign = "left"; g.fillText(CATEGORIES[k].label, bx, y);
      g.textAlign = "right"; g.fillStyle = MUTED; g.font = `400 24px ${SANS}`; g.fillText(`${c.correct}/${c.total}`, bx + bw, y);
      g.fillStyle = "#e7dfcd"; roundRect(g, bx, y + 10, bw, 12, 6); g.fill();
      g.fillStyle = NAVY; roundRect(g, bx, y + 10, Math.max(12, bw * v), 12, 6); g.fill();
    });

    // Tanda tangan & tanggal
    const fy = 1225;
    g.textAlign = "center";
    const dateStr = r.date.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
    g.fillStyle = INK; g.font = `500 36px ${SERIF}`; g.fillText(dateStr, 430, fy - 18);
    g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(250, fy); g.lineTo(610, fy); g.stroke();
    g.fillStyle = MUTED; g.font = `400 26px ${SANS}`; g.fillText("Tanggal", 430, fy + 40);

    g.fillStyle = NAVY; g.font = `100px ${SCRIPT}`; g.fillText("Claude", W - 430, fy - 22);
    g.strokeStyle = INK; g.beginPath(); g.moveTo(W - 610, fy); g.lineTo(W - 250, fy); g.stroke();
    g.fillStyle = MUTED; g.font = `400 26px ${SANS}`; g.fillText("Claude · Asisten AI pembuat soal", W - 430, fy + 40);

    // Nomor sertifikat & catatan
    g.fillStyle = INK; g.font = `600 24px ${SANS}`; g.fillText(`No. Sertifikat: ${r.id}`, cx, fy + 2);
    g.fillStyle = MUTED; g.font = `400 22px ${SANS}`;
    g.fillText(`${r.answered} dari ${r.total} soal dijawab`, cx, fy + 40);
    g.font = `italic 400 19px ${SANS}`; g.fillStyle = "#8a8f99";
    g.fillText("Sertifikat penyelesaian permainan latihan, dibuat oleh Claude. Bukan tes IQ dan bukan ukuran kecerdasan.", cx, H - 108);
  }

  function spaced(g, text, x, y, sp) {
    const w = [...text].reduce((s, ch) => s + g.measureText(ch).width + sp, -sp);
    spacedLeft(g, text, x - w / 2, y, sp);
  }
  function spacedLeft(g, text, x, y, sp) {
    const al = g.textAlign; g.textAlign = "left";
    for (const ch of text) { g.fillText(ch, x, y); x += g.measureText(ch).width + sp; }
    g.textAlign = al;
  }
  function ornamentLine(g, x, y, half, color) {
    g.strokeStyle = color; g.fillStyle = color; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x - half, y); g.lineTo(x - 22, y); g.moveTo(x + 22, y); g.lineTo(x + half, y); g.stroke();
    g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x + 12, y); g.lineTo(x, y + 12); g.lineTo(x - 12, y); g.closePath(); g.fill();
  }
  function infoBlock(g, x, y, label, value, navy, gold, muted, vsize = 48) {
    g.textAlign = "center";
    g.fillStyle = gold; g.font = `600 24px ${SANS}`; spaced(g, label, x, y - 50, 4);
    g.fillStyle = navy; g.font = `700 ${vsize}px ${SERIF}`;
    let s = vsize;
    while (g.measureText(value).width > 520 && s > 22) { s -= 2; g.font = `700 ${s}px ${SERIF}`; }
    g.fillText(value, x, y);
  }
  function roundRect(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }

  /* ===================== Unduhan ===================== */
  const fileBase = () => `Sertifikat-Latihan-${state.name.trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "Peserta"}`;

  function download(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement("a"), { href: url, download: filename });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  function downloadPNG() {
    $("cert").toBlob((b) => download(b, `${fileBase()}.png`), "image/png");
  }

  /** Membuat PDF A4 lanskap berisi gambar sertifikat (JPEG) tanpa pustaka eksternal. */
  function downloadPDF() {
    const cv = $("cert");
    cv.toBlob(async (blob) => {
      const jpg = new Uint8Array(await blob.arrayBuffer());
      const enc = new TextEncoder();
      const PW = 842, PH = 595; // A4 lanskap (pt)
      const content = `q ${PW} 0 0 ${PH} 0 0 cm /Im0 Do Q`;
      const parts = [], offsets = [];
      let len = 0;
      const push = (x) => { const b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); len += b.length; };
      const obj = (n, body) => { offsets[n] = len; push(`${n} 0 obj\n`); body(); push("\nendobj\n"); };

      push("%PDF-1.4\n"); push(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));
      obj(1, () => push("<< /Type /Catalog /Pages 2 0 R >>"));
      obj(2, () => push("<< /Type /Pages /Kids [3 0 R] /Count 1 >>"));
      obj(3, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`));
      obj(4, () => {
        push(`<< /Type /XObject /Subtype /Image /Width ${cv.width} /Height ${cv.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`);
        push(jpg); push("\nendstream");
      });
      obj(5, () => push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
      obj(6, () => push(`<< /Title (Sertifikat Penyelesaian Latihan) /Creator (Permainan Latihan Logika) /Producer (Claude) >>`));
      const xref = len;
      let x = "xref\n0 7\n0000000000 65535 f \n";
      for (let n = 1; n <= 6; n++) x += `${String(offsets[n]).padStart(10, "0")} 00000 n \n`;
      push(x + `trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
      download(new Blob(parts, { type: "application/pdf" }), `${fileBase()}.pdf`);
    }, "image/jpeg", 0.93);
  }

  /* ===================== Event ===================== */
  $("start-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("name").value.trim().replace(/\s+/g, " ");
    if (name) startTest(name);
  });
  $("q-options").addEventListener("click", (e) => {
    const b = e.target.closest(".opt");
    if (b) choose(Number(b.dataset.orig));
  });
  $("q-nav").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) go(Number(b.dataset.i));
  });
  $("btn-prev").addEventListener("click", () => go(state.cur - 1));
  $("btn-next").addEventListener("click", () => (state.cur === state.order.length - 1 ? finish() : go(state.cur + 1)));
  $("btn-finish").addEventListener("click", () => finish());
  $("btn-retry").addEventListener("click", () => { $("name").value = state.name; show("screen-start"); });
  $("dl-png").addEventListener("click", downloadPNG);
  $("dl-pdf").addEventListener("click", downloadPDF);

  document.addEventListener("keydown", (e) => {
    if (!$("screen-test").classList.contains("active")) return;
    const k = e.key.toUpperCase();
    const idx = KEYS.indexOf(k) >= 0 ? KEYS.indexOf(k) : ["1", "2", "3", "4"].indexOf(k);
    if (idx >= 0 && idx < state.perm[state.cur].length) choose(state.perm[state.cur][idx]);
    else if (e.key === "ArrowRight") go(state.cur + 1);
    else if (e.key === "ArrowLeft") go(state.cur - 1);
  });
  window.addEventListener("beforeunload", (e) => {
    if ($("screen-test").classList.contains("active")) { e.preventDefault(); e.returnValue = ""; }
  });
})();
