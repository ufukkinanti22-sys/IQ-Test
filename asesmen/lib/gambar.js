/* Penggambar stimulus visual (SVG) untuk semua subtes bergambar.
 * Semua gambar hitam-putih/abu-abu; tidak ada informasi yang bergantung pada warna.
 */
(function (G) {
  "use strict";
  const AKD = (G.AKD = G.AKD || {});
  let uid = 0;
  const INK = "#111";
  const f2 = (n) => Math.round(n * 100) / 100;
  const ring = (cx, cy, r, n = 32) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos((2 * Math.PI * i) / n), cy + r * Math.sin((2 * Math.PI * i) / n)]);

  /* ------------------------------------------------------------------
   * Pustaka glif. Koordinat lokal: u ke kanan, v ke atas, rentang ±1.
   * k = orde simetri putar terhadap kelipatan 90° (1 = tanpa simetri, 2, atau 4).
   * ------------------------------------------------------------------ */
  const sq = (h) => [[-h, -h], [h, -h], [h, h], [-h, h]];
  const GLYPHS = {
    // Glif sisi kubus (S2)
    lingkaran: { k: 4, prims: [{ pts: ring(0, 0, 0.55), closed: true }, { pts: ring(0, 0, 0.14, 16), closed: true, fill: true }] },
    plus: { k: 4, prims: [{ pts: [[-0.6, 0], [0.6, 0]] }, { pts: [[0, -0.6], [0, 0.6]] }] },
    garis: { k: 2, prims: [{ pts: [[-0.65, -0.13], [0.65, -0.13], [0.65, 0.13], [-0.65, 0.13]], closed: true, fill: true }] },
    panah: { k: 1, prims: [{ pts: [[0, 0.72], [0.45, 0.15], [0.17, 0.15], [0.17, -0.7], [-0.17, -0.7], [-0.17, 0.15], [-0.45, 0.15]], closed: true, fill: true }] },
    setengah: { k: 1, prims: [{ pts: [[-0.6, -0.6], [0, -0.6], [0, 0.6], [-0.6, 0.6]], closed: true, fill: true }, { pts: sq(0.6), closed: true }] },
    sudut: { k: 1, prims: [{ pts: [[-0.5, 0.62], [-0.5, -0.5], [0.62, -0.5]] }] },
    segitiga: { k: 1, prims: [{ pts: [[0, 0.62], [0.55, -0.45], [-0.55, -0.45]], closed: true, fill: true }] },
    titik: { k: 1, prims: [{ pts: ring(-0.42, 0.42, 0.2, 16), closed: true, fill: true }] },
    // Glif tugas kecepatan (K1, K2): berpasangan mirip
    ka: { k: 1, prims: [{ pts: [[-0.4, 0.65], [-0.4, -0.6], [0.45, -0.6]] }] },
    kb: { k: 1, prims: [{ pts: [[0.4, 0.65], [0.4, -0.6], [-0.45, -0.6]] }] },
    kc: { k: 2, prims: [{ pts: ring(0, 0, 0.6), closed: true }, { pts: [[0, -0.6], [0, 0.6]] }] },
    kd: { k: 2, prims: [{ pts: ring(0, 0, 0.6), closed: true }, { pts: [[-0.6, 0], [0.6, 0]] }] },
    ke: { k: 1, prims: [{ pts: [[0, 0.62], [0.62, -0.5], [-0.62, -0.5]], closed: true }] },
    kf: { k: 1, prims: [{ pts: [[0, -0.62], [0.62, 0.5], [-0.62, 0.5]], closed: true }] },
    kg: { k: 2, prims: [{ pts: sq(0.58), closed: true }, { pts: [[-0.58, -0.58], [0.58, 0.58]] }] },
    kh: { k: 2, prims: [{ pts: sq(0.58), closed: true }, { pts: [[-0.58, 0.58], [0.58, -0.58]] }] },
    ki: { k: 4, prims: [{ pts: [[-0.55, -0.55], [0.55, 0.55]] }, { pts: [[-0.55, 0.55], [0.55, -0.55]] }] },
    kj: { k: 4, prims: [{ pts: [[-0.65, 0], [0.65, 0]] }, { pts: [[0, -0.65], [0, 0.65]] }] },
    kk: { k: 1, prims: [{ pts: [[-0.65, -0.4], [-0.22, 0.45], [0.22, -0.4], [0.65, 0.45]] }] },
    kl: { k: 1, prims: [{ pts: [[-0.65, 0.4], [-0.22, -0.45], [0.22, 0.4], [0.65, -0.45]] }] },
  };
  const symK = (g) => GLYPHS[g].k;

  /** Gambar glif dengan pemetaan titik lokal (u,v) → layar. */
  function glyphPaths(name, map, sw) {
    return GLYPHS[name].prims.map((p) => {
      const d = p.pts.map(([u, v], i) => { const [x, y] = map(u, v); return `${i ? "L" : "M"}${f2(x)} ${f2(y)}`; }).join("") + (p.closed ? "Z" : "");
      return `<path d="${d}" fill="${p.fill ? INK : "none"}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
    }).join("");
  }

  /** Glif 2D di dalam kotak; rot = kelipatan 90° searah jarum jam. */
  function glyph2D(name, cx, cy, half, rot = 0, sw = 2.4) {
    let R = [1, 0], U = [0, -1];
    for (let i = 0; i < ((rot % 4) + 4) % 4; i++) { R = [-R[1], R[0]]; U = [-U[1], U[0]]; }
    return glyphPaths(name, (u, v) => [cx + half * (u * R[0] + v * U[0]), cy + half * (u * R[1] + v * U[1])], sw);
  }

  function glyphSVG(name, size = 40, rot = 0) {
    return `<svg class="glyph" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="simbol">${glyph2D(name, 50, 50, 42, rot, 6)}</svg>`;
  }

  /* ------------------------------------------------------------------
   * Sel matriks (P1)
   * ------------------------------------------------------------------ */
  const LAYOUT = {
    1: [[50, 50]], 2: [[30, 50], [70, 50]], 3: [[50, 30], [29, 69], [71, 69]],
    4: [[31, 31], [69, 31], [31, 69], [69, 69]], 5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]],
    6: [[23, 34], [50, 34], [77, 34], [23, 66], [50, 66], [77, 66]],
  };
  const OBJ_R = { 1: 26, 2: 16, 3: 14, 4: 14, 5: 11, 6: 10.5 };
  const SIZE_K = [0.55, 0.8, 1.08];
  const LINES = {
    t: [18, 18, 82, 18], b: [18, 82, 82, 82], l: [18, 18, 18, 82], r: [82, 18, 82, 82],
    h: [18, 50, 82, 50], v: [50, 18, 50, 82], d1: [18, 18, 82, 82], d2: [82, 18, 18, 82],
  };

  function polyPts(sides, cx, cy, r, rotDeg) {
    if (sides === 0) return null;
    const out = [];
    for (let i = 0; i < sides; i++) {
      const a = ((rotDeg - 90) * Math.PI) / 180 + (2 * Math.PI * i) / sides;
      out.push(`${f2(cx + r * Math.cos(a))},${f2(cy + r * Math.sin(a))}`);
    }
    return out.join(" ");
  }

  function cellSVG(cell, cls = "") {
    const id = `ar${++uid}`;
    let body = "";
    if (cell.lines) {
      body = cell.lines.map((k) => { const [x1, y1, x2, y2] = LINES[k]; return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`; }).join("");
    } else {
      const n = cell.count || 1;
      const r = OBJ_R[n] * (n === 1 ? SIZE_K[cell.size ?? 1] : 1);
      const fill = cell.fill === 2 ? INK : cell.fill === 1 ? `url(#${id})` : "#fff";
      body = LAYOUT[n].map(([x, y]) => {
        const p = polyPts(cell.shape, x, y, cell.shape === 3 ? r * 1.12 : r, cell.rot || 0);
        const attrs = `fill="${fill}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"`;
        return p ? `<polygon points="${p}" ${attrs}/>` : `<circle cx="${x}" cy="${y}" r="${f2(r * 0.9)}" ${attrs}/>`;
      }).join("");
    }
    const defs = `<defs><pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#fff"/><line x1="0" y1="0" x2="0" y2="6" stroke="${INK}" stroke-width="2.4"/></pattern></defs>`;
    return `<svg class="cell ${cls}" viewBox="0 0 100 100" role="img" aria-label="gambar">${defs}${body}</svg>`;
  }

  function matrixHTML(grid) {
    return `<div class="matrix">${grid.map((c) => `<div>${cellSVG(c)}</div>`).join("")}<div class="tanya">?</div></div>`;
  }

  /* ------------------------------------------------------------------
   * Bentuk poliomino (S1)
   * ------------------------------------------------------------------ */
  function polyominoSVG(cells, angle, mirror, size = 150) {
    const xs = cells.map((c) => c[0]), ys = cells.map((c) => c[1]);
    const cx = (Math.min(...xs) + Math.max(...xs) + 1) / 2, cy = (Math.min(...ys) + Math.max(...ys) + 1) / 2;
    const u = 15;
    const rects = cells.map(([x, y]) => `<rect x="${f2((x - cx) * u)}" y="${f2((y - cy) * u)}" width="${u}" height="${u}"/>`).join("");
    return `<svg class="poly" viewBox="-50 -50 100 100" width="${size}" height="${size}" role="img" aria-label="bentuk">
      <g transform="rotate(${angle}) scale(${mirror ? -1 : 1} 1)" fill="#333" stroke="#fff" stroke-width="1.2">${rects}</g></svg>`;
  }

  /* ------------------------------------------------------------------
   * Jaring dan kubus (S2)
   * ------------------------------------------------------------------ */
  function netSVG(cells, size = 220) {
    const xs = cells.map((c) => c.x), ys = cells.map((c) => c.y);
    const w = Math.max(...xs) + 1, h = Math.max(...ys) + 1, u = 40;
    const body = cells.map((c) => {
      const x = c.x * u, y = c.y * u;
      return `<rect x="${x}" y="${y}" width="${u}" height="${u}" fill="#fff" stroke="${INK}" stroke-width="1.6"/>` + glyph2D(c.g, x + u / 2, y + u / 2, u * 0.4, c.r || 0, 2.2);
    }).join("");
    return `<svg class="net" viewBox="-4 -4 ${w * u + 8} ${h * u + 8}" width="${size}" style="max-width:100%" role="img" aria-label="jaring kubus">${body}</svg>`;
  }

  const S2 = Math.SQRT2, S6 = Math.sqrt(6);
  const proj = ([x, y, z]) => [(-x + y) / S2, (x + y - 2 * z) / S6];

  /** Kubus isometrik dari deskripsi tampilan [{f,a}] untuk sisi atas, +x, +y. */
  function cubeSVG(view, faces, size = 120) {
    const { VIEW, cross } = AKD.kubus;
    const shade = ["#ffffff", "#e6e6e6", "#cfcfcf"];
    const sc = 34;
    const P = (v) => { const [x, y] = proj(v); return [60 + x * sc, 62 + y * sc]; };
    const body = view.map((p, i) => {
      const N = VIEW[i];
      const e1 = N[0] ? [0, 1, 0] : [1, 0, 0];
      const e2 = cross(N, e1);
      const corner = (s1, s2) => P([N[0] + s1 * e1[0] + s2 * e2[0], N[1] + s1 * e1[1] + s2 * e2[1], N[2] + s1 * e1[2] + s2 * e2[2]]);
      const quad = [corner(1, 1), corner(1, -1), corner(-1, -1), corner(-1, 1)].map((q) => q.map(f2).join(",")).join(" ");
      const a = p.a, b = cross(a, N);
      const map = (u, v) => P([N[0] + 0.78 * (u * b[0] + v * a[0]), N[1] + 0.78 * (u * b[1] + v * a[1]), N[2] + 0.78 * (u * b[2] + v * a[2])]);
      return `<polygon points="${quad}" fill="${shade[i]}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` + glyphPaths(faces[p.f].g, map, 2.2);
    }).join("");
    return `<svg class="cube" viewBox="0 0 120 124" width="${size}" role="img" aria-label="kubus">${body}</svg>`;
  }

  /* ------------------------------------------------------------------
   * Grid lokasi (M2)
   * ------------------------------------------------------------------ */
  function gridSVG(n = 4, lit = [], size = 200) {
    const u = 100 / n;
    let s = "";
    for (let i = 0; i < n * n; i++) {
      const x = (i % n) * u, y = Math.floor(i / n) * u;
      s += `<rect x="${x + 2}" y="${y + 2}" width="${u - 4}" height="${u - 4}" rx="3" fill="${lit.includes(i) ? INK : "#fff"}" stroke="${INK}" stroke-width="1.5"/>`;
      if (lit.includes(i) && lit.length > 1) s += `<text x="${x + u / 2}" y="${y + u / 2 + 5}" text-anchor="middle" font-size="14" fill="#fff">${lit.indexOf(i) + 1}</text>`;
    }
    return `<svg class="grid" viewBox="0 0 100 100" width="${size}" role="img" aria-label="grid lokasi">${s}</svg>`;
  }

  AKD.gambar = { GLYPHS, symK, glyph2D, glyphSVG, cellSVG, matrixHTML, polyominoSVG, netSVG, cubeSVG, gridSVG, LINES };
})(typeof window !== "undefined" ? window : globalThis);
