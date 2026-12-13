# Asesmen Kognitif Dewasa (prototipe) dan Permainan Latihan Logika

Repositori ini berisi dua hal yang terpisah:

1. **Asesmen kemampuan kognitif dewasa berbahasa Indonesia** (`asesmen/`, `docs/asesmen-kognitif/`). Ini prototipe penelitian dalam tahap pengembangan. Belum diuji pada peserta, belum memiliki norma, dan belum ada bukti reliabilitas atau validitasnya. Prototipe ini tidak menghasilkan IQ, persentil, atau kategori kecerdasan, dan tidak boleh dipakai untuk diagnosis atau keputusan apa pun.
2. **Permainan Latihan Logika** (`index.html`): 36 soal latihan dengan pembahasan dan sertifikat penyelesaian. Ini bukan tes IQ.

## Asesmen kognitif dewasa

| Tahap | Status | Dokumen |
| --- | --- | --- |
| 1. Rancangan (ranah, kisi-kisi, durasi) | Selesai | `docs/asesmen-kognitif/01-rancangan.md` |
| 2. Pembuatan butir (bank uji coba v0.1) | Selesai, menunggu telaah ahli | `docs/asesmen-kognitif/02-butir.md` |
| 3. Aplikasi pelaksanaan (bentuk uji coba A/B) | Selesai, belum dicoba pada peserta | `docs/asesmen-kognitif/03-pelaksanaan.md` |
| 4. Laporan deskriptif (skor mentah, pola kesalahan, faktor pembatas) | Selesai, belum dipakai pada data peserta | `docs/asesmen-kognitif/04-laporan.md` |
| 5. Rencana validasi (tangga klaim, fase F0–F10, aturan keputusan butir) | Selesai sebagai rencana; belum ada data peserta | `docs/asesmen-kognitif/05-validasi.md` |

**Pelaksanaan:** jalankan `python3 -m http.server 8000`, lalu buka http://localhost:8000/asesmen/. Tambahkan `?uji=1` untuk mencoba alur dengan waktu dipersingkat (data mode ini tidak untuk analisis). Hasil disimpan di browser dan diunduh sebagai JSON/CSV; tidak ada skor yang ditampilkan.

**Laporan:** buka http://localhost:8000/asesmen/laporan.html, lalu muat sesi dari perangkat atau dari berkas JSON. Halaman ini menampilkan skor mentah per subtes, pola kesalahan, faktor yang membatasi penafsiran, dan penilaian manual V3. Tidak ada IQ, persentil, atau kategori kemampuan.

**Telaah bank butir:** buka `asesmen/telaah.html` di browser. Halaman ini menampilkan kunci, alasan pengecoh, rubrik, dan hasil pemeriksaan otomatis.

**Pemeriksaan otomatis** (Node.js):

```bash
node asesmen/tools/periksa.js     # kunci, keunikan jawaban, keseimbangan, batasan stimulus
node asesmen/tools/uji-lipat.js   # uji silang model lipatan kubus
node asesmen/tools/buat-bank.js   # bangkitkan ulang stimulus beku (S1, S2, memori, kecepatan)
node asesmen/tools/uji-skor.js    # uji penskoran laporan dengan sesi buatan
node asesmen/tools/rekap.js data/ --keluar rekap/   # rekap banyak sesi ke CSV untuk analisis
node asesmen/tools/analisis-butir.js rekap/butir.csv --keluar analisis/ --faktor rekap/faktor.csv   # analisis butir klasik (Tahap 5)
node asesmen/tools/uji-analisis.js # uji alat analisis dengan data simulasi (bukan hasil penelitian)
```

Struktur:

| Folder | Isi |
| --- | --- |
| `asesmen/bank/` | Bank butir per ranah (verbal, penalaran, spasial, memori, kecepatan) |
| `asesmen/lib/` | Penggambar stimulus, mesin aturan matriks, model lipatan kubus, pemeriksaan |
| `asesmen/app/` | Aplikasi pelaksanaan: sesi dan pencatatan (`inti.js`), pelaksana subtes (`tugas.js`), alur (`alur.js`) |
| `asesmen/tools/` | Skrip pembangkit dan pemeriksa |

## Permainan Latihan Logika

Buka `index.html`, atau jalankan `python3 -m http.server 8000` lalu buka http://localhost:8000. Hasil yang ditampilkan hanya jumlah benar, poin, waktu, pembahasan, dan sertifikat penyelesaian (PNG/PDF).
