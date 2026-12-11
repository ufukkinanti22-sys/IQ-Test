/* Tes IQ — logika aplikasi, penilaian, dan pembuatan sertifikat. */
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
  const erf = (x) => {
    // Abramowitz & Stegun 7.1.26
    const s = Math.sign(x); x = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * x);
    const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return s * y;
  };
  const normCdf = (z) => 0.5 * (1 + erf(z / Math.SQRT2));

  function classify(iq) {
    if (iq >= 130) return ["Sangat Superior", "Kemampuan penalaran Anda berada di kelompok teratas populasi. Anda sangat cepat mengenali pola abstrak, menarik kesimpulan logis, dan memecahkan masalah kompleks."];
    if (iq >= 120) return ["Superior", "Kemampuan kognitif Anda jauh di atas rata-rata. Anda mampu memahami konsep rumit dengan cepat dan menalar secara sistematis."];
    if (iq >= 110) return ["Di Atas Rata-rata", "Anda memiliki kemampuan penalaran yang baik dan cukup cepat dalam mengenali pola serta hubungan antarkonsep."];
    if (iq >= 90) return ["Rata-rata", "Kemampuan kognitif Anda setara dengan sebagian besar populasi. Latihan teka-teki dan soal logika dapat membantu mengasahnya lebih jauh."];
    if (iq >= 80) return ["Di Bawah Rata-rata", "Hasil Anda sedikit di bawah rata-rata. Faktor seperti kelelahan, tergesa-gesa, atau kurang terbiasa dengan jenis soal dapat memengaruhi skor."];
    if (iq >= 70) return ["Batas Bawah", "Skor Anda berada di batas bawah. Coba ulangi tes dalam kondisi tenang dan fokus untuk hasil yang lebih mencerminkan kemampuan Anda."];
    return ["Rendah", "Skor Anda rendah pada tes ini. Hasil tes daring bisa sangat dipengaruhi kondisi saat mengerjakan; coba ulangi saat lebih segar."];
  }

  function score(elapsed) {
    let pts = 0, max = 0, correct = 0;
    const cats = {};
    Object.keys(CATEGORIES).forEach((k) => (cats[k] = { pts: 0, max: 0, correct: 0, total: 0 }));
    state.order.forEach((q, i) => {
      const ok = state.answers[i] === q.a;
      max += q.d; cats[q.cat].max += q.d; cats[q.cat].total++;
      if (ok) { pts += q.d; correct++; cats[q.cat].pts += q.d; cats[q.cat].correct++; }
    });
    const p = pts / max;
    // Proporsi poin berbobot dipetakan ke skala IQ (rerata 100, SD 15).
    const iq = Math.round(Math.max(55, Math.min(145, 100 + 15 * (p - 0.52) / 0.165)));
    const pct = Math.min(99.9, Math.max(0.1, normCdf((iq - 100) / 15) * 100));
    const [label, desc] = classify(iq);
    const date = new Date();
    const id = certId(state.name, iq, date);
    return { pts, max, correct, total: state.order.length, iq, pct, label, desc, cats, elapsed, date, id };
  }

  function certId(name, iq, date) {
    let h = 2166136261;
    for (const ch of `${name}|${iq}|${date.getTime()}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    const ymd = date.toISOString().slice(0, 10).replace(/-/g, "");
    return `CLD-IQ-${ymd}-${(h >>> 0).toString(36).toUpperCase().padStart(7, "0")}`;
  }

  /* ===================== Tampilan hasil ===================== */
  function renderResult(timeUp) {
    const r = state.result;
    $("r-name").textContent = state.name;
    $("r-iq").textContent = r.iq;
    $("r-class").textContent = r.label;
    $("r-pct").textContent = `${r.pct >= 10 ? Math.round(r.pct) : r.pct.toFixed(1)}`;
    $("r-correct").textContent = `${r.correct} / ${r.total}`;
    $("r-time").textContent = fmtTime(r.elapsed) + (timeUp ? " ⏰" : "");
    $("r-desc").textContent = `${r.desc} Skor Anda lebih tinggi dari sekitar ${Math.round(r.pct)}% populasi.`;
    drawBell(r.iq);

    $("r-cats").innerHTML = Object.entries(r.cats).map(([k, c]) => {
      const v = Math.round((c.pts / c.max) * 100);
      return `<div class="bar-row"><div class="top"><span>${CATEGORIES[k].label} <small>· ${CATEGORIES[k].desc}</small></span><span>${c.correct}/${c.total} · ${v}%</span></div><div class="bar"><i style="width:${v}%"></i></div></div>`;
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

  function drawBell(iq) {
    const W = 600, H = 190, base = 160, x0 = 20, x1 = 580;
    const toX = (v) => x0 + ((v - 40) / 120) * (x1 - x0);
    const pdf = (v) => Math.exp(-0.5 * ((v - 100) / 15) ** 2);
    let path = `M ${toX(40)} ${base}`;
    let fill = `M ${toX(40)} ${base}`;
    for (let v = 40; v <= 160; v += 1) {
      const y = base - pdf(v) * 130;
      path += ` L ${toX(v).toFixed(1)} ${y.toFixed(1)}`;
      if (v <= iq) fill += ` L ${toX(v).toFixed(1)} ${y.toFixed(1)}`;
    }
    fill += ` L ${toX(iq)} ${base} Z`;
    const ticks = [55, 70, 85, 100, 115, 130, 145].map((v) =>
      `<line x1="${toX(v)}" y1="${base}" x2="${toX(v)}" y2="${base + 5}" stroke="#9ca3af"/><text x="${toX(v)}" y="${base + 20}" text-anchor="middle" font-size="12" fill="#6b7280">${v}</text>`
    ).join("");
    const mx = toX(iq), my = base - pdf(iq) * 130;
    $("bell").innerHTML = `
      <defs><linearGradient id="bf" x1="0" x2="1"><stop offset="0" stop-color="#1f3a5f" stop-opacity=".15"/><stop offset="1" stop-color="#b8893b" stop-opacity=".45"/></linearGradient></defs>
      <path d="${fill}" fill="url(#bf)"/>
      <path d="${path}" fill="none" stroke="#1f3a5f" stroke-width="2.5"/>
      <line x1="${x0}" y1="${base}" x2="${x1}" y2="${base}" stroke="#9ca3af"/>
      ${ticks}
      <line x1="${mx}" y1="${my - 14}" x2="${mx}" y2="${base}" stroke="#b8893b" stroke-width="2.5" stroke-dasharray="4 3"/>
      <circle cx="${mx}" cy="${my}" r="6" fill="#b8893b" stroke="#fff" stroke-width="2"/>
      <text x="${mx}" y="${Math.max(14, my - 20)}" text-anchor="middle" font-weight="700" font-size="14" fill="#1f3a5f">Anda: ${iq}</text>`;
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
    spaced(g, "TES KECERDASAN · CLAUDE IQ ASSESSMENT", cx, 175, 6);
    g.fillStyle = NAVY; g.font = `700 128px ${SERIF}`;
    g.fillText("Sertifikat IQ", cx, 315);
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
    g.fillText(`atas keberhasilannya menyelesaikan Tes IQ ${r.total} soal yang mencakup penalaran numerik,`, cx, 685);
    g.fillText("verbal, logika, dan spasial, dengan hasil sebagai berikut:", cx, 730);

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
    g.fillStyle = "#e9d6ad"; g.font = `600 28px ${SANS}`; spaced(g, "SKOR IQ", cx, my - 62, 6);
    g.fillStyle = "#fff"; g.font = `700 132px ${SERIF}`; g.fillText(String(r.iq), cx, my + 52);
    g.fillStyle = "#e9d6ad"; g.font = `600 22px ${SANS}`; spaced(g, "★ ★ ★", cx, my + 98, 8);

    // Panel kiri: klasifikasi
    g.textAlign = "center";
    infoBlock(g, cx - 520, my - 40, "KLASIFIKASI", r.label, NAVY, GOLD, MUTED);
    infoBlock(g, cx - 520, my + 85, "PERSENTIL", `Lebih tinggi dari ${Math.round(r.pct)}% populasi`, NAVY, GOLD, MUTED, 34);

    // Panel kanan: kategori
    g.textAlign = "left";
    const bx = cx + 300, bw = 360;
    g.fillStyle = GOLD; g.font = `600 24px ${SANS}`; spacedLeft(g, "PROFIL KEMAMPUAN", bx, my - 95, 4);
    Object.entries(r.cats).forEach(([k, c], i) => {
      const y = my - 45 + i * 52, v = c.pts / c.max;
      g.fillStyle = INK; g.font = `600 26px ${SANS}`; g.textAlign = "left"; g.fillText(CATEGORIES[k].label, bx, y);
      g.textAlign = "right"; g.fillStyle = MUTED; g.font = `400 24px ${SANS}`; g.fillText(`${Math.round(v * 100)}%`, bx + bw, y);
      g.fillStyle = "#e7dfcd"; roundRect(g, bx, y + 10, bw, 12, 6); g.fill();
      g.fillStyle = NAVY; roundRect(g, bx, y + 10, Math.max(12, bw * v), 12, 6); g.fill();
    });

    // Tanda tangan & tanggal
    const fy = 1225;
    g.textAlign = "center";
    const dateStr = r.date.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
    g.fillStyle = INK; g.font = `500 36px ${SERIF}`; g.fillText(dateStr, 430, fy - 18);
    g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(250, fy); g.lineTo(610, fy); g.stroke();
    g.fillStyle = MUTED; g.font = `400 26px ${SANS}`; g.fillText("Tanggal Tes", 430, fy + 40);

    g.fillStyle = NAVY; g.font = `100px ${SCRIPT}`; g.fillText("Claude", W - 430, fy - 22);
    g.strokeStyle = INK; g.beginPath(); g.moveTo(W - 610, fy); g.lineTo(W - 250, fy); g.stroke();
    g.fillStyle = MUTED; g.font = `400 26px ${SANS}`; g.fillText("Claude · Asisten AI pembuat tes", W - 430, fy + 40);

    // Nomor sertifikat & catatan
    g.fillStyle = INK; g.font = `600 24px ${SANS}`; g.fillText(`No. Sertifikat: ${r.id}`, cx, fy + 2);
    g.fillStyle = MUTED; g.font = `400 22px ${SANS}`;
    g.fillText(`${r.correct}/${r.total} benar · ${r.pts}/${r.max} poin · waktu ${fmtTime(r.elapsed)}`, cx, fy + 40);
    g.font = `italic 400 19px ${SANS}`; g.fillStyle = "#8a8f99";
    g.fillText("Sertifikat ini dibuat oleh Claude. Skor merupakan estimasi untuk latihan, bukan hasil tes psikologi resmi.", cx, H - 108);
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
  const fileBase = () => `Sertifikat-IQ-${state.name.trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "Peserta"}`;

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
      obj(6, () => push(`<< /Title (Sertifikat IQ) /Creator (Claude IQ Test) /Producer (Claude) >>`));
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
