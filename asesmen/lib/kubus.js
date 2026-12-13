/* Matematika kubus untuk subtes Jaring Kubus (S2).
 *
 * Konvensi koordinat dunia: x ke kanan, y ke atas, z ke arah pengamat (tangan kanan).
 * Jaring digambar dilihat dari atas (+z); sumbu y jaring di layar mengarah ke bawah,
 * sehingga "bawah" pada jaring = −y dunia.
 *
 * Melipat jaring dimodelkan sebagai menggulingkan kubus di bawah kertas: sel akar adalah
 * sisi atas (+z); berpindah ke sel tetangga = menggulingkan kubus sehingga sisi tetangga
 * naik ke atas. Pengamat selalu melihat sisi luar, jadi gambar tidak pernah tercermin.
 */
(function (G) {
  "use strict";
  const AKD = (G.AKD = G.AKD || {});

  const mul = (A, B) => A.map((r) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
  const app = (A, v) => A.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
  const tr = (A) => [0, 1, 2].map((i) => [0, 1, 2].map((j) => A[j][i]));
  const eq = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
  const neg = (a) => [-a[0], -a[1], -a[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const RX = (s) => [[1, 0, 0], [0, 0, -s], [0, s, 0]];
  const RY = (s) => [[0, 0, s], [0, 1, 0], [-s, 0, 0]];
  const RZ = (s) => [[0, -s, 0], [s, 0, 0], [0, 0, 1]];

  /** 24 rotasi kubus (grup rotasi oktahedral). */
  const ROTATIONS = (() => {
    const seen = new Map([[JSON.stringify(I), I]]);
    const queue = [I];
    while (queue.length) {
      const m = queue.shift();
      for (const g of [RX(1), RY(1), RZ(1)]) {
        const n = mul(g, m), k = JSON.stringify(n);
        if (!seen.has(k)) { seen.set(k, n); queue.push(n); }
      }
    }
    return [...seen.values()];
  })();

  /** Arah "atas" gambar pada sel jaring setelah diputar r × 90° searah jarum jam. */
  const upOnNet = (r) => {
    let v = [0, 1, 0];
    for (let i = 0; i < ((r % 4) + 4) % 4; i++) v = app(RZ(-1), v);
    return v;
  };

  /**
   * Lipat jaring. cells: [{x, y, g, r}] (x ke kanan, y ke bawah pada jaring).
   * Hasil: [{n, a, g}] per sel: normal sisi & arah atas gambar dalam kerangka kubus.
   * Melempar galat jika jaring tidak membentuk kubus.
   */
  function fold(cells) {
    const key = (x, y) => `${x},${y}`;
    const idx = new Map(cells.map((c, i) => [key(c.x, c.y), i]));
    const R = new Array(cells.length);
    R[0] = I;
    const queue = [0];
    const moves = [[1, 0, RY(-1)], [-1, 0, RY(1)], [0, 1, RX(-1)], [0, -1, RX(1)]];
    while (queue.length) {
      const i = queue.shift();
      for (const [dx, dy, M] of moves) {
        const j = idx.get(key(cells[i].x + dx, cells[i].y + dy));
        if (j !== undefined && !R[j]) { R[j] = mul(M, R[i]); queue.push(j); }
      }
    }
    if (R.some((m) => !m)) throw new Error("Jaring tidak terhubung");
    const faces = cells.map((c, i) => {
      const Rt = tr(R[i]);
      return { n: app(Rt, [0, 0, 1]), a: app(Rt, upOnNet(c.r || 0)), g: c.g };
    });
    const normals = new Set(faces.map((f) => f.n.join()));
    if (faces.length !== 6 || normals.size !== 6) throw new Error("Jaring tidak membentuk kubus (sisi bertumpuk)");
    return faces;
  }

  /** Normal sisi yang terlihat pada gambar isometrik: atas, kiri (+x), kanan (+y). */
  const VIEW = [[0, 0, 1], [1, 0, 0], [0, 1, 0]];

  /** Deskripsi tampilan kubus untuk rotasi Q: [{f, a}] untuk tiap sisi terlihat. */
  function describe(faces, Q) {
    return VIEW.map((nv) => {
      const f = faces.findIndex((fc) => eq(app(Q, fc.n), nv));
      return { f, a: app(Q, faces[f].a) };
    });
  }

  /** Apakah dua arah gambar setara, mengingat simetri putar gambar (k = 1, 2, atau 4). */
  function sameOri(a1, a2, k) {
    if (k === 4) return true;
    if (k === 2) return eq(a1, a2) || eq(a1, neg(a2));
    return eq(a1, a2);
  }

  function sameView(v1, v2, faces, symK) {
    return v1.every((p, i) => p.f === v2[i].f && sameOri(p.a, v2[i].a, symK(faces[p.f].g)));
  }

  /** Apakah sebuah tampilan dapat dihasilkan oleh jaring (ada rotasi yang cocok)? */
  function isValidView(faces, view, symK) {
    return ROTATIONS.some((Q) => sameView(describe(faces, Q), view, faces, symK));
  }

  /* ---- Operasi pengecoh ---- */
  const clone = (v) => v.map((p) => ({ f: p.f, a: p.a.slice() }));
  /** Putar gambar pada posisi i sebesar 90° (kesalahan orientasi). */
  function rotateGlyph(view, i) {
    const v = clone(view);
    v[i].a = cross(VIEW[i], v[i].a);
    return v;
  }
  /** Bayangan cermin susunan: sisi kiri ↔ kanan bertukar (kesalahan urutan/kiralitas). */
  function mirror(view) {
    const sw = (a) => [a[1], a[0], a[2]];
    const v = clone(view);
    return [{ f: v[0].f, a: sw(v[0].a) }, { f: v[2].f, a: sw(v[2].a) }, { f: v[1].f, a: sw(v[1].a) }];
  }
  /** Ganti sisi di posisi i dengan sisi seberang dari sisi di posisi j (kesalahan ketetanggaan). */
  function opposite(view, faces, i, j) {
    const v = clone(view);
    const opp = faces.findIndex((fc) => eq(fc.n, neg(faces[view[j].f].n)));
    v[i].f = opp;
    return v;
  }

  /** Jarak lintasan terpendek antarsel pada jaring (untuk heuristik kesulitan). */
  function netDistance(cells, i, j) {
    const key = (x, y) => `${x},${y}`;
    const idx = new Map(cells.map((c, k) => [key(c.x, c.y), k]));
    const dist = new Array(cells.length).fill(-1);
    dist[i] = 0;
    const q = [i];
    while (q.length) {
      const k = q.shift();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const m = idx.get(key(cells[k].x + dx, cells[k].y + dy));
        if (m !== undefined && dist[m] < 0) { dist[m] = dist[k] + 1; q.push(m); }
      }
    }
    return dist[j];
  }

  AKD.kubus = { ROTATIONS, VIEW, fold, describe, sameOri, sameView, isValidView, rotateGlyph, mirror, opposite, netDistance, cross, app };
})(typeof window !== "undefined" ? window : globalThis);
