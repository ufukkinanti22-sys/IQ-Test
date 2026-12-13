#!/usr/bin/env node
/* Uji silang model lipatan kubus (lib/kubus.js) dengan metode independen:
 * setiap sel jaring dilipat secara geometris 90° di sepanjang engselnya (rumus Rodrigues),
 * lalu normal luar dan arah "atas" gambar dihitung dari posisi 3D hasil lipatan.
 * Kedua metode harus memberi hasil identik untuk semua jaring, semua rotasi gambar,
 * dan semua butir S2.  Jalankan: node asesmen/tools/uji-lipat.js
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, "..");
const ctx = {}; ctx.globalThis = ctx; vm.createContext(ctx);
for (const f of ["lib/kubus.js", "lib/gambar.js", "lib/matriks.js", "bank/spasial.js"]) vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx);
const { kubus, bank } = ctx.AKD;

const sub = (a, b) => a.map((x, i) => x - b[i]);
const add = (a, b) => a.map((x, i) => x + b[i]);
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const scale = (a, k) => a.map((x) => x * k);
const rnd = (v) => v.map((x) => Math.round(x));
/** Putar titik p mengelilingi sumbu (titik o, arah satuan k) sebesar sudut t (Rodrigues). */
const rotP = (p, o, k, t) => { const v = sub(p, o); return add(o, add(add(scale(v, Math.cos(t)), scale(cross(k, v), Math.sin(t))), scale(k, dot(k, v) * (1 - Math.cos(t))))); };

function geomFold(cells) {
  // Koordinat bidang: x = x jaring, y = −y jaring (y dunia ke atas), z = 0.
  const key = (x, y) => `${x},${y}`;
  const idx = new Map(cells.map((c, i) => [key(c.x, c.y), i]));
  // Setiap sel diwakili tiga titik: pusat, pusat + atas-gambar, pusat + normal kertas.
  const up0 = (r) => [[0, 1], [1, 0], [0, -1], [-1, 0]][((r % 4) + 4) % 4];
  const pts = cells.map((c) => { const C = [c.x + 0.5, -c.y - 0.5, 0], u = up0(c.r || 0); return [C, add(C, [u[0], u[1], 0]), add(C, [0, 0, 1])]; });
  // Pohon BFS; lipat setiap subpohon di engselnya, dimulai dari engsel terdekat ke akar.
  const parent = new Array(cells.length).fill(-1), order = [0], seen = new Set([0]);
  for (let q = 0; q < order.length; q++) {
    const i = order[q];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const j = idx.get(key(cells[i].x + dx, cells[i].y + dy));
      if (j !== undefined && !seen.has(j)) { seen.add(j); parent[j] = i; order.push(j); }
    }
  }
  const children = (i) => order.filter((j) => parent[j] === i);
  const subtree = (i) => [i, ...children(i).flatMap(subtree)];
  // Lipat dari daun ke akar agar engsel masih di bidang semula saat dilipat.
  const hinges = [];
  for (const j of order.slice(1)) {
    const i = parent[j], a = cells[i], b = cells[j];
    const mid = [(a.x + b.x) / 2 + 0.5, -((a.y + b.y) / 2) - 0.5, 0];
    const axis = a.x !== b.x ? [0, 1, 0] : [1, 0, 0];
    hinges.push({ j, mid, axis });
  }
  for (const h of hinges.reverse()) {
    const members = subtree(h.j);
    // Pilih arah putar yang membuat sel anak turun ke −z (kubus di bawah kertas, gambar di luar).
    const testP = pts[h.j][0];
    let t = Math.PI / 2;
    if (rotP(testP, h.mid, h.axis, t)[2] > rotP(testP, h.mid, h.axis, -t)[2]) t = -t;
    for (const m of members) pts[m] = pts[m].map((p) => rotP(p, h.mid, h.axis, t));
    // Perbarui sumbu engsel yang belum dilipat dan berada di subpohon ini.
    for (const g of hinges) if (members.includes(g.j) && g !== h) { g.mid = rotP(g.mid, h.mid, h.axis, t); g.axis = sub(rotP(add(g.mid, g.axis), h.mid, h.axis, t), rotP(g.mid, h.mid, h.axis, t)); }
  }
  return pts.map(([C, U, N]) => ({ n: rnd(sub(N, C)), a: rnd(sub(U, C)) }));
}

let fails = 0, checks = 0;
function compare(cells, label) {
  const A = kubus.fold(cells), B = geomFold(cells);
  // Normal dari model geometri menunjuk ke sisi kertas yang bergambar; untuk kubus di bawah kertas
  // sisi itu adalah sisi luar. Bandingkan setelah menyamakan kerangka (akar = identitas di keduanya).
  A.forEach((f, i) => {
    checks++;
    if (f.n.join() !== B[i].n.join() || f.a.join() !== B[i].a.join()) { fails++; console.log(`✗ ${label} sel ${i}: rolling n=${f.n} a=${f.a} | geometri n=${B[i].n} a=${B[i].a}`); }
  });
}
const NETS = [
  [[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [0, 2]], [[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [1, 2]],
  [[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [2, 2]], [[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [3, 2]],
  [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [1, 2]], [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [2, 2]],
  [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [1, 2]], [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [2, 2]],
  [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [3, 2]], [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]],
  [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]],
];
NETS.forEach((net, k) => { for (let r = 0; r < 4; r++) compare(net.map(([x, y], i) => ({ x, y, r: (r + i) % 4, g: "panah" })), `jaring ${k + 1} rot ${r}`); });
[...bank.S2.butir, ...bank.S2.latihan].forEach((b) => compare(b.cells, b.id));
console.log(`${checks - fails}/${checks} sisi cocok antara model gulingan dan lipatan geometris.`);
process.exit(fails ? 1 : 0);
