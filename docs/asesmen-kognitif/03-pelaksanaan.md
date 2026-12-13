# Tahap 3 — Aplikasi pelaksanaan (versi 0.1.0)

Status: **prototipe untuk uji coba.** Aplikasi ini sudah dicoba menyeluruh dengan pengisi otomatis dalam mode uji sistem. Belum pernah dipakai peserta sungguhan. Waktu respons dicatat oleh browser. Pencatatan ini cukup untuk uji coba, tetapi tidak setara perangkat laboratorium (lihat bagian 7).

Buka `asesmen/index.html` melalui server web (misalnya `python3 -m http.server`, lalu buka `/asesmen/`). Halaman telaah (`asesmen/telaah.html`) tetap terpisah. Halaman pelaksanaan tidak menampilkan kunci atau skor.

## 1. Alur

| Urutan | Langkah | Isi |
| --- | --- | --- |
| 1 | Persetujuan | Tujuan, bukan diagnosis, tanpa skor IQ, durasi, data hanya di perangkat, sukarela, aturan pengerjaan (tanpa kalkulator, kamus, pencarian, bantuan orang, atau mencatat stimulus ingatan) |
| 2 | Data latar | Kode peserta (opsional, tanpa nama), usia (ditandai bila di luar 18–64), bahasa dominan dan bahasa pertama, pendidikan, psikotes 12 bulan terakhir, kacamata, buta warna, kebutuhan aksesibilitas |
| 3 | Cek perangkat | Ukuran jendela dan layar, rasio piksel, zoom, jenis penunjuk (sentuh atau tetikus), perkiraan laju segar layar, contoh matriks "muat tanpa menggulir?", jenis perangkat dan input menurut peserta, opsi layar penuh |
| 4 | K3 Waktu reaksi pilihan | Diletakkan di awal sebagai pemanasan penggunaan tombol |
| 5 | Sesi A | V1, V2, V3, P1, P2, P3 |
| 6 | Istirahat wajib 3 menit | Tombol "Mulai Sesi B" baru aktif setelah 3 menit. Ada opsi "Simpan dan lanjutkan nanti"; jeda dicatat |
| 7 | Sesi B | S1, S2, M1, M2, M3, K1, K2 |
| 8 | Kuesioner penutup | Gangguan, bantuan orang lain, alat (kalkulator, mencatat stimulus, kamus/pencarian, kertas hitungan yang diizinkan), masalah teknis, jam tidur, kelelahan 1–5, kesungguhan 1–5, instruksi yang membingungkan |
| 9 | Selesai | Ringkasan status tiap bagian tanpa skor, unduh JSON dan CSV, hapus data dari perangkat |

Setiap subtes berjalan dengan urutan instruksi baku, latihan dengan umpan balik, lalu bagian inti tanpa umpan balik. Kata-kata instruksi dan latihan diambil langsung dari bank butir (Tahap 2), sehingga semua peserta membaca teks yang sama.

## 2. Bentuk uji coba A dan B

Bank berisi sekitar 150% dari jumlah butir yang dikerjakan satu peserta. Kalau seluruh bank diberikan, durasinya akan melewati 100 menit. Karena itu setiap peserta mengerjakan satu dari dua bentuk:

| Subtes | Bank | Per bentuk | Jangkar (sama di A dan B) | Khas A | Khas B |
| --- | --- | --- | --- | --- | --- |
| V1 | 23 | 15 | 7 | 8 | 8 |
| V2 | 18 | 12 | 6 | 6 | 6 |
| V3 | 7 | 5 | 3 | 2 | 2 |
| P1 | 23 | 15 | 7 | 8 | 8 |
| P2 | 15 | 10 | 5 | 5 | 5 |
| P3 | 15 | 10 | 5 | 5 | 5 |
| S2 | 15 | 10 | 5 | 5 | 5 |

- Butir jangkar disebar merata sepanjang urutan perkiraan kesulitan. Sisanya dibagi bergantian ke A dan B, sehingga sebaran perkiraan kesulitan kedua bentuk mirip.
- Jangkar memungkinkan penautan kedua bentuk (*common-item linking*) saat analisis. Dengan begitu semua butir bank mendapat data tanpa ada peserta yang mengerjakan seluruh bank.
- Bentuk diundi untuk setiap sesi. Peneliti dapat menetapkannya dengan `?bentuk=A` atau `?bentuk=B`; penetapan ini dicatat.
- S1, memori (M1–M3), dan kecepatan (K1–K3) memakai stimulus yang sama untuk semua peserta.
- Kesetaraan kedua bentuk baru berupa **rancangan**. Kesetaraannya harus diperiksa dari data uji coba.

Urutan butir di dalam bentuk mengikuti bank (perkiraan mudah ke sulit). Posisi kunci pilihan ganda diseimbangkan dan urutan pengecoh ditetapkan dengan benih tetap. Hasilnya, semua peserta melihat tampilan yang sama untuk butir yang sama.

## 3. Aturan pelaksanaan per jenis tugas

| Jenis | Subtes | Aturan |
| --- | --- | --- |
| Soal berbatas waktu | V1, V2, V3, P1, P2, P3, S2 | Penghitung waktu per subtes. Peserta boleh melewati soal dan kembali lewat nomor soal. Setelah memilih jawaban, aplikasi pindah otomatis ke soal berikutnya (350 ms). Tombol A–F atau 1–6 untuk memilih, panah untuk berpindah. "Selesai bagian ini" meminta konfirmasi. Saat waktu habis, jawaban yang ada disimpan |
| Jawaban terbuka | V3 | Kotak isian maksimal 200 karakter. Tempel (paste) dicatat. Penilaian manual dengan rubrik 0/1/2 |
| Rotasi mental | S1 | Titik fiksasi 400 ms. F = sama, J = cermin (atau klik). Batas 180 detik untuk seluruh percobaan |
| Rentang angka | M1 | Satu angka per detik. Peserta menjawab dengan papan angka di layar atau tombol angka. Maju lalu mundur. Berhenti setelah dua percobaan gagal pada panjang yang sama |
| Rentang lokasi | M2 | Kotak 4×4 menyala satu per satu. Peserta mengklik ulang urutannya. Aturan berhenti sama dengan M1 |
| Hitung-ingat | M3 | Latihan huruf, latihan hitung (batas waktu hitung pribadi = rata-rata + 2,5 SD waktu latihan, dibatasi 2,5–10 detik), latihan gabungan, lalu 12 set. Persamaan yang tidak dijawab dalam batas waktu dicatat sebagai habis waktu |
| Kecepatan | K1, K2 | 90 detik. F/J atau klik. Percobaan yang terpotong waktu tidak dihitung |
| Waktu reaksi pilihan | K3 | Fiksasi "+" dengan jeda acak dari bank. Panah kiri/kanan atau F/J. Tekanan sebelum stimulus muncul dicatat sebagai antisipasi |

Tidak ada umpan balik benar atau salah, petunjuk, atau skor selama bagian inti. Umpan balik hanya ada pada latihan.

## 4. Data yang dicatat

**Per respons:** urutan tampil, ID butir, indeks bank, status jangkar, jawaban (indeks dan huruf yang terlihat), benar/salah (kecuali V3), jenis pengecoh yang dipilih, total waktu pada butir, waktu sampai jawaban pertama, jumlah kunjungan, jumlah ganti jawaban, tempel teks (V3). Pada tugas berkecepatan juga dicatat cara menjawab (papan ketik atau klik), antisipasi, dan tanda "terganggu" bila tab tersembunyi selama percobaan.

**Kejadian sesi** (waktu relatif terhadap awal sesi, dalam ms): persetujuan; mulai dan selesai subtes; butir tampil; jawab; tab tersembunyi atau terlihat; jendela kehilangan fokus; ukuran layar berubah; masuk/keluar layar penuh; istirahat; lanjut nanti; sesi dilanjutkan; subtes terputus; konfigurasi khusus.

**Ekspor**
- JSON: seluruh sesi, termasuk data latar, perangkat, kuesioner, hasil mentah, dan log kejadian.
- CSV (format panjang, satu baris per respons): `id_sesi, mode, bentuk, subtes, status_subtes, bagian, urutan, id_butir, jangkar, jawaban, benar, waktu_ms, kunjungan, ganti_jawaban, terganggu, catatan`.

Waktu diukur dengan `performance.now()`. Kebenaran jawaban disimpan sebagai data mentah untuk analisis. Tidak ada skor gabungan yang dihitung atau ditampilkan.

## 5. Gangguan, penghentian, dan perubahan prosedur

- **Memuat ulang atau menutup halaman:** sesi disimpan di `localStorage` setelah setiap langkah dan setiap jawaban. Saat dibuka kembali, peserta memilih "Lanjutkan" atau "Mulai sesi baru".
- **Subtes yang terputus tidak diulang**, karena peserta sudah melihat soal atau stimulusnya. Subtes itu ditandai `terputus`, jawaban yang sempat tersimpan tetap ada, dan aplikasi lanjut ke langkah berikutnya.
- **Lanjut nanti** hanya tersedia di istirahat antar-sesi dan harus memakai perangkat dan browser yang sama. Lama jeda tercatat.
- **Perubahan prosedur** (mode uji, bentuk ditetapkan, subtes dibatasi) tercatat sebagai `konfigurasi_khusus`.
- Bantuan orang lain, alat, dan gangguan dilaporkan sendiri oleh peserta di kuesioner penutup. Aplikasi tidak dapat memastikannya.

## 6. Mode untuk peneliti

| Parameter URL | Efek |
| --- | --- |
| `?uji=1` | Mode uji sistem: semua batas waktu dikali 0,12, tampilan stimulus memori dan kecepatan dipercepat, istirahat 3 detik. Data diberi label `mode: uji-sistem` dan **tidak boleh dianalisis** |
| `?bentuk=A` / `?bentuk=B` | Menetapkan bentuk |
| `?subtes=P1,S2` | Hanya menjalankan subtes tertentu (untuk telaah alur atau wawancara kognitif) |

## 7. Keterbatasan

1. **Ketelitian waktu.** Waktu tampil stimulus dan waktu respons bergantung pada browser, sistem operasi, laju segar layar (dicatat), dan papan ketik. Biasanya ada kelambatan dan ketidakpastian sekitar satu frame (±17 ms pada 60 Hz) ditambah latensi input. Untuk K3 dan S1, selisih antarperangkat bisa sebesar selisih antarorang. Karena itu jenis perangkat harus dicatat dan dikendalikan dalam analisis.
2. **Keterbandingan perangkat.** Laptop, tablet, dan ponsel mengubah ukuran stimulus dan cara menjawab (klik, sentuh, tombol). Uji coba sebaiknya memakai satu jenis perangkat atau menganalisis perangkat sebagai faktor.
3. **Tanpa pengawas.** Aplikasi tidak dapat mencegah bantuan, catatan, atau pencarian. Aplikasi hanya mencatat perpindahan tab dan pengakuan peserta.
4. **Kunci ada di kode sumber.** Siapa pun yang membuka berkas bank dapat melihat kunci. Untuk uji coba sungguhan, bank harus disajikan dari server yang menyembunyikan kunci. Rancangan ini belum dibuat.
5. **Penyimpanan lokal.** Data hilang bila data browser dihapus sebelum diunduh. Tidak ada pengiriman otomatis ke peneliti, dan ini disengaja karena belum ada persetujuan etik atau infrastruktur keamanan data.
6. **Belum diuji pada peserta.** Kejelasan instruksi, kecukupan latihan, dan kesesuaian batas waktu masih perkiraan. Semuanya perlu dicek lewat wawancara kognitif dan uji coba kecil (Tahap 5).
7. **Aksesibilitas.** Pembaca layar, input khusus motorik, dan disleksia belum diakomodasi. Peserta dengan kebutuhan itu belum dapat dinilai secara adil dengan prototipe ini.

## 8. Pemeriksaan yang sudah dilakukan

- Pemeriksaan bank (`node asesmen/tools/periksa.js`) dan uji lipatan kubus tetap lulus.
- Pengisi otomatis (Playwright, mode `?uji=1`) menjalankan seluruh alur dari persetujuan sampai unduhan: tanpa galat konsol, berkas JSON dan CSV terbentuk, dan setiap subtes berstatus selesai.
- Uji muat ulang di tengah subtes: subtes ditandai terputus dan tidak diulang.

Pemeriksaan ini membuktikan bahwa alur berjalan. **Pemeriksaan ini tidak membuktikan kualitas pengukuran.**
