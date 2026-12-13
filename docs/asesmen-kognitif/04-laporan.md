# Tahap 4 — Laporan deskriptif (penskor versi 0.1.0)

Status: **sudah berfungsi dan sudah diuji dengan data buatan serta data dari bot otomatis.** Belum pernah dipakai untuk melaporkan hasil peserta sungguhan.

Laporan ini hanya melaporkan apa yang dikerjakan peserta pada tugas-tugas ini. Belum ada norma dan belum ada bukti reliabilitas. Karena itu laporan **tidak** memuat IQ, skor standar, persentil, usia mental, interval kepercayaan, kategori ("rata-rata", "di atas rata-rata"), skor gabungan ranah, atau perbandingan antarranah.

## 1. Komponen

| Berkas | Fungsi |
| --- | --- |
| `asesmen/lib/skor.js` | Penskor: mengubah data sesi menjadi skor mentah, ketepatan, pola kesalahan, faktor pembatas, dan temuan deskriptif. Dipakai bersama oleh halaman laporan dan alat rekap, sehingga hasilnya selalu sama |
| `asesmen/laporan.html` | Halaman laporan untuk peneliti. Memuat sesi dari perangkat atau dari berkas JSON, menyediakan penilaian manual V3, lalu cetak/PDF dan unduh CSV/JSON |
| `asesmen/tools/rekap.js` | Mengolah banyak berkas sesi menjadi `ringkasan.csv`, `butir.csv`, dan `faktor.csv` untuk analisis Tahap 5 |
| `asesmen/tools/uji-skor.js` | Uji penskoran dengan sesi buatan yang hasilnya diketahui |

Layar selesai aplikasi pelaksanaan kini memiliki tautan "Buka laporan deskriptif" untuk peneliti. Halaman laporan memuat rubrik V3, jadi jangan dibuka di depan peserta yang belum mengerjakan asesmen.

## 2. Susunan laporan

1. **Identitas sesi:** ID, kode peserta, bentuk A/B, mode, waktu, durasi, usia, pendidikan, bahasa dominan, perangkat.
2. **Skor mentah per subtes:** satu baris per subtes, dikelompokkan per ranah. Tidak ada grafik batang atau profil, karena bentuk visual seperti itu mengundang perbandingan antarsubtes yang belum sah.
3. **Rincian, pola kesalahan, dan pengamatan** per subtes.
4. **Temuan deskriptif:** satu kalimat faktual per subtes, misalnya "Matriks Pola: 9 dari 15 soal dijawab benar, 2 tidak dijawab."
5. **Faktor yang membatasi penafsiran**, dibagi menjadi *berat* dan *perhatikan*.
6. **Yang tidak dapat disimpulkan:** teks tetap, berlaku untuk setiap laporan.

## 3. Aturan skor per subtes

| Subtes | Skor mentah | Ukuran pendamping | Pola kesalahan yang dilaporkan |
| --- | --- | --- | --- |
| V1, V2, P1, P3 | Jumlah benar dari jumlah soal dalam bentuk | Dijawab/salah/kosong, ketepatan dari yang dijawab, waktu dipakai, median waktu per soal, benar pada butir jangkar | Pengecoh yang dipilih beserta alasannya dari bank (misalnya "Selisih dibaca 3"), soal yang tidak pernah dibuka, jawaban pertama < 2 detik |
| P2 | Sama | Sama | Memilih "Tidak dapat ditentukan" padahal dapat dipastikan; memilih jawaban pasti padahal tidak dapat ditentukan; tertukar antara "Pasti benar" dan "Pasti salah" |
| S2 | Sama | Sama | Jumlah pilihan per jenis pengecoh (seberang, orientasi, cermin) |
| V3 | Jumlah skor rubrik 0/1/2 (maksimum 10), dilaporkan hanya bila semua butir sudah diberi skor akhir | Sebaran skor 2/1/0, kesepakatan dua penilai, jawaban hasil tempel | Lebih banyak jawaban konkret (skor 1) daripada kategori umum (skor 2) |
| S1 | Jumlah benar dari 24 pasangan | Jumlah yang terjawab sebelum batas waktu, median waktu respons benar, benar pada pasangan sama dan cermin, rincian per selisih sudut | Kecenderungan menjawab satu pilihan (≥ 75% atau ≤ 25% "sama"), pasangan yang belum dikerjakan |
| M1 | Maju dan mundur dilaporkan **terpisah**: jumlah percobaan benar dan rentang terpanjang yang benar | Panjang saat aturan henti tercapai | Jenis kesalahan per percobaan: urutan tertukar, unsur terlewat, unsur tambahan, unsur salah, kosong, dan "tidak dibalik" (urutan mundur dijawab maju) |
| M2 | Jumlah percobaan benar dan rentang terpanjang yang benar | Sama dengan M1 | Sama dengan M1 |
| M3 | Huruf yang diingat pada posisi benar, plus skor kredit parsial (rata-rata proporsi per set) | Set yang diingat sempurna, ketepatan hitungan, hitungan yang melewati batas waktu, rincian per panjang set | Ketepatan hitungan < 85%; pemakaian tombol "Lupa" |
| K1, K2 | Jumlah benar dalam batas waktu; jumlah salah dilaporkan terpisah | Ketepatan, median waktu respons benar (tanpa percobaan terganggu) | Jenis salah (K1: deret berbeda dijawab sama / sama dijawab beda; K2: target terlewat / alarm palsu), ketepatan < 80%, respons < 200 ms, efek plafon |
| K3 | Bukan skor ranah | Median waktu reaksi benar, tekanan antisipasi, respons > 1,5 detik | Hanya konteks untuk membaca K1–K2 |

Catatan:
- Butir kosong tidak pernah dihitung benar. Di `butir.csv`, butir kosong ditulis sebagai sel kosong, bukan 0, agar dapat dibedakan dari jawaban salah.
- Skor bentuk A dan B dilaporkan apa adanya. Kedua bentuk belum disetarakan, jadi skornya tidak boleh dibandingkan langsung.
- Rincian S1 per sudut hanya bersifat deskriptif, karena tiap sudut hanya berisi 8 percobaan.

## 4. Faktor pembatas

**Berat** (penafsiran tidak layak, atau bagian yang terkena tidak dapat ditafsirkan):
- mode uji sistem;
- sesi belum selesai;
- subtes terputus;
- usia di luar 18–64;
- mendapat bantuan orang lain;
- memakai kalkulator (P3, M3), mencatat atau memotret stimulus ingatan (M1–M3), atau memakai kamus/pencarian (V1–V3);
- kesungguhan ≤ 2 dari 5.

**Perhatikan** (hasil masih dilaporkan, dengan catatan):
- bahasa dominan bukan bahasa Indonesia;
- seharusnya berkacamata tetapi tidak memakainya;
- ada kebutuhan aksesibilitas;
- pernah mengikuti psikotes dalam 12 bulan terakhir;
- ponsel atau tablet, layar sentuh, tampilan kurang jelas, laju segar < 50 Hz;
- pindah tab (dirinci per subtes);
- gangguan cukup banyak atau banyak;
- masalah teknis;
- tidur < 5 jam;
- kelelahan ≥ 4;
- instruksi dilaporkan membingungkan;
- lanjut di lain waktu;
- ketepatan hitungan M3 < 85%;
- ketepatan K1/K2 < 80%;
- banyak jawaban sangat cepat.

**Semua ambang angka (2 detik, 200 ms, 1,5 detik, 80%, 85%, 75%/25%) adalah heuristik rancangan, bukan nilai yang ditetapkan dari data.** Ambang ini harus ditinjau setelah uji coba (Tahap 5).

## 5. Penilaian manual V3

- Halaman laporan menampilkan setiap jawaban beserta contoh skor 2/1/0 dari bank dan aturan umum rubrik.
- Penilai 1 dan penilai 2 menilai terpisah, masing-masing dengan kodenya. Butir yang nilainya berbeda ditandai.
- "Isi skor akhir untuk butir yang disepakati" menyalin skor yang sama. Butir yang berbeda diputuskan lewat diskusi, lalu skor akhirnya diisi manual.
- Kesepakatan dilaporkan sebagai jumlah butir yang skornya sama persis. Kappa tidak dihitung per peserta, karena dengan 5 butir angkanya tidak stabil dan menyesatkan. Kesepakatan antarpenilai dihitung pada tingkat sampel di Tahap 5 dari `butir.csv` dan data penilai.
- Jika sesi dimuat dari perangkat, penilaian tersimpan otomatis. Jika dari berkas, unduh "data sesi + penilaian V3".
- Kalau ingin penilai benar-benar terpisah, setiap penilai mengisi pada salinan berkasnya sendiri. Halaman ini memperlihatkan kedua kolom sekaligus demi kepraktisan prototipe.

## 6. Rekap untuk analisis

```bash
node asesmen/tools/rekap.js folder-data/ --keluar rekap/
```

- `ringkasan.csv`: sesi × subtes (skor mentah, dijawab, salah, median RT, rentang, ketepatan hitungan M3).
- `butir.csv`: sesi × butir/percobaan (bentuk, perangkat, jangkar, jawaban, benar 1/0/kosong, skor V3, kredit huruf M3, pengecoh, waktu, terganggu). Ini bahan analisis tingkat kesulitan, daya beda, dan pengecoh.
- `faktor.csv`: faktor pembatas per sesi, untuk kriteria eksklusi yang ditetapkan **sebelum** melihat skor.

Sesi mode uji sistem dan ID sesi ganda dilewati secara otomatis.

## 7. Pemeriksaan yang sudah dilakukan

- `node asesmen/tools/uji-skor.js`: 61/61 uji lolos. Isinya:
  - sesi sempurna (semua skor maksimum, jangkar benar, rentang terpanjang sesuai bank);
  - pola kesalahan yang disengaja (P2 selalu "Tidak dapat ditentukan", M1 mundur dijawab maju, M2 dua unsur ditukar, M3 huruf pertama "Lupa", K1 alarm palsu);
  - fungsi jenis kesalahan urutan;
  - V3 dengan dua penilai;
  - 14 pemicu faktor pembatas;
  - tidak ada istilah terlarang (IQ, persentil, rata-rata, kategori, terstandar, dan sebagainya) dalam keluaran skor, dan tidak ada skor gabungan.
- **Uji mutasi:** 8 kesalahan disengaja disuntikkan ke penskor, dan 8/8 tertangkap oleh uji. Satu mutasi semula lolos (butir kosong tanpa nilai `benar`), lalu ujinya diperketat.
- Halaman laporan diuji di browser:
  - memuat berkas;
  - mengisi penilaian dua penilai dengan satu perbedaan (ditandai), menyalin yang disepakati, lalu mengisi skor akhir; skor V3 dan kesepakatan muncul benar;
  - unduhan CSV/JSON;
  - PDF A4;
  - tanpa galat konsol.
- Alur penuh mode uji: dari layar selesai, tautan laporan membuka laporan sesi yang sama.

Pemeriksaan ini membuktikan bahwa penskor menghitung sesuai aturannya. **Pemeriksaan ini tidak membuktikan bahwa skor-skor itu mengukur kemampuan yang dimaksud.** Itu tugas Tahap 5.

## 8. Keterbatasan

1. Aturan skor dan kategori pola kesalahan adalah rancangan. Apakah pola tertentu (misalnya "tidak dibalik") bermakna, dan seberapa sering muncul pada orang dewasa umumnya, belum diketahui.
2. Skor kredit parsial M3 dan skor percobaan benar M1/M2 dipilih berdasarkan praktik umum tugas sejenis. Mana yang lebih reliabel untuk prototipe ini harus diuji.
3. Laporan masih memakai istilah teknis. Jika kelak diberikan kepada peserta, laporan perlu versi bahasa awam dan sebaiknya disampaikan oleh peneliti yang dapat menjelaskan batasannya.
4. Penilaian V3 bergantung pada penilai. Pelatihan penilai dan data kesepakatan belum ada.
