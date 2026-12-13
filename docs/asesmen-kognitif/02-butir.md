# Asesmen Kemampuan Kognitif Dewasa: Tahap 2 (Pembuatan Butir)

**Status:** bank uji coba v0.1, mode pengembangan. Belum ada satu pun butir yang diuji pada peserta.
Semua tingkat kesulitan adalah **perkiraan penyusun**. Lolos pemeriksaan otomatis berarti bebas dari kesalahan mekanis yang dapat dideteksi. Itu tidak berarti butirnya baik secara psikometri.

**Cara menelaah:** buka `asesmen/telaah.html` di browser. Halaman itu menampilkan setiap butir beserta:
- kunci jawaban dan alasan setiap pengecoh;
- rubrik penilaian (untuk jawaban terbuka);
- kesulitan perkiraan;
- hasil pemeriksaan otomatis.

Kotak centang di bagian atas dapat menyembunyikan kunci, sehingga penelaah bisa mencoba mengerjakan dulu sebelum melihat jawaban.

---

## 1. Keputusan dari Tahap 1

| Keputusan | Pilihan |
| --- | --- |
| Mode | Pengembangan: butir, kunci, dan pembahasan ditampilkan untuk ditelaah |
| Kisi-kisi dan durasi | Tidak diubah (lihat `01-rancangan.md`) |
| Aplikasi tes IQ lama | Diubah menjadi permainan latihan (lihat bagian 7) |

**Profil peserta sasaran** (rekomendasi penyusun, disetujui):

- **Usia 18–64 tahun.** Usia 65 tahun ke atas belum dicakup. Kecepatan dan memori kerja berubah tajam pada rentang itu, dan keakraban dengan perangkat digital lebih beragam, sehingga kelompok ini memerlukan uji coba dan norma tersendiri.
- **Bahasa.** Fasih berbahasa Indonesia, baik sebagai bahasa sehari-hari maupun bahasa pendidikan. Bahasa dominan peserta dicatat sebagai variabel, karena sangat mungkin memengaruhi skor verbal.
- **Pendidikan.** Kosakata dan soal cerita disusun untuk literasi setingkat tamat SMP. Pendidikan terakhir dicatat.
- **Perangkat.**
  - Utama: laptop atau komputer dengan layar ≥13 inci, tetikus atau trackpad, dan papan ketik.
  - Diperbolehkan dengan catatan: tablet ≥10 inci.
  - Tidak dianjurkan: ponsel. Matriks dan jaring kubus terlalu kecil, dan waktu respons tidak sebanding.
- **Aksesibilitas yang sudah dirancang:**
  - tidak ada informasi yang bergantung pada warna (aman bagi buta warna);
  - kontras tinggi;
  - teks dapat diperbesar lewat zoom browser;
  - tidak ada stimulus suara.
- **Belum diakomodasi:**
  - gangguan penglihatan berat;
  - gangguan motorik yang memengaruhi kecepatan;
  - disleksia (terutama pada subtes verbal yang berbatas waktu).

  Setiap akomodasi, misalnya tambahan waktu, mengubah kondisi baku dan harus dicatat dalam laporan.

---

## 2. Isi bank uji coba

| Subtes | Butir di bank | Bentuk peserta | Sebaran kesulitan perkiraan (M/S/T) | Berkas |
| --- | --- | --- | --- | --- |
| V1 Makna Kata | 23 | 15 | 6 / 9 / 8 | `bank/verbal.js` |
| V2 Hubungan Konsep | 18 | 12 | 5 / 8 / 5 | `bank/verbal.js` |
| V3 Kesamaan Konsep | 7 | 5 | 2 / 3 / 2 | `bank/verbal.js` |
| P1 Matriks Pola | 23 | 15 | 6 / 10 / 7 | `bank/penalaran.js` |
| P2 Penalaran Deduktif | 15 | 10 | 3 / 6 / 6 | `bank/penalaran.js` |
| P3 Penalaran Kuantitatif | 15 | 10 | 3 / 6 / 6 | `bank/penalaran.js` |
| S1 Rotasi Bentuk | 24 percobaan | 24 | 8 / 8 / 8 (menurut sudut) | `bank/spasial.js` |
| S2 Jaring Kubus | 15 | 10 | 5 / 5 / 5 | `bank/spasial.js` |
| M1 Rentang Angka | 14 maju + 14 mundur | sama | menurut panjang urutan | `bank/memori.js` |
| M2 Rentang Lokasi | 14 | sama | menurut panjang urutan | `bank/memori.js` |
| M3 Hitung & Ingat | 12 set (42 hitungan) | sama | menurut panjang set | `bank/memori.js` |
| K1 Sama–Beda | 120 percobaan | 90 detik | homogen | `bank/kecepatan.js` |
| K2 Cari Target | 100 percobaan | 90 detik | homogen | `bank/kecepatan.js` |
| K3 Waktu Reaksi Pilihan | 40 percobaan | sama | homogen, bukan skor ranah | `bank/kecepatan.js` |

**Kelebihan bank.** Pada subtes kemampuan, bank sekitar 150% dari bentuk peserta. Bentuk peserta baru akan dipilih **setelah** analisis butir uji coba, bukan sekarang.

**Setiap subtes memuat:**
- instruksi baku;
- 1–3 contoh latihan dengan umpan balik (hanya pada latihan);
- butir inti yang disusun dari perkiraan mudah ke sulit.

**Urutan opsi tetap sama untuk semua peserta.** Posisi kunci pada pilihan ganda teks digilir seimbang (A–E). Urutan pengecoh diacak secara deterministik per butir.

---

## 3. Cara butir dibuat

### Verbal (V1–V3)

- **V1 Makna Kata.**
  - Kata sasaran selalu berada di dalam kalimat, untuk mengurangi ambiguitas kata bermakna ganda.
  - Pengecoh diambil dari jenis kesalahan yang dapat dijelaskan: lawan kata, kata yang cocok dengan kalimat tetapi berbeda arti, arti lain dari kata bermakna ganda (misalnya *menekan* = memaksa), dan derajat yang keliru.
- **V2 Hubungan Konsep.** Setiap butir mencantumkan jenis hubungan yang dimaksud. Pengecoh mewakili:
  - asosiasi tematik;
  - hubungan yang terbalik arah;
  - unsur lain dari kata yang sama;
  - "terbawa" pasangan pertama.

  Format "pilih yang tidak termasuk kelompok" sengaja tidak dipakai, karena format ini rawan memiliki lebih dari satu jawaban yang dapat dibela.
- **V3 Kesamaan Konsep.**
  - Rubrik 0/1/2 dengan contoh jawaban untuk tiap skor.
  - Dinilai oleh dua penilai secara terpisah.
  - Pasangan kata dipilih baru dan sengaja menghindari pasangan yang dikenal luas dari instrumen terbitan.

### Penalaran cair (P1–P3)

**P1 Matriks Pola.**
- Butir didefinisikan sebagai aturan per atribut (bentuk, jumlah, isian, ukuran, arah, garis), bukan gambar jadi. Gambar dihitung dari aturan (`lib/matriks.js`).
- Pengecoh memakai **desain seimbang 2×3**:
  - Atribut A punya 2 nilai (benar/salah) dan atribut B punya 3 nilai.
  - Kombinasinya menghasilkan 6 opsi, dengan setiap nilai muncul sama sering.
  - Hasilnya, kunci tidak dapat ditebak dengan memilih opsi yang "paling mirip dengan opsi lain". Kelemahan ini dikenal pada matriks buatan yang pengecohnya hanya berbeda satu atribut dari kunci.
- Setiap pengecoh diberi label jenis kesalahannya, misalnya:
  - menyalin sel di kiri;
  - mengambil nilai dari baris lain;
  - memakai gabungan, bukan beda simetris.

**P2 Penalaran Deduktif.**
- Setiap butir memiliki model formal: urutan, himpunan (diagram Venn), atau proposisi.
- Jawaban dibagi seimbang: 5 *pasti benar*, 5 *pasti salah*, 5 *tidak dapat ditentukan*.
- Isi premis dibuat netral supaya keyakinan pribadi tidak memengaruhi jawaban.

**P3 Penalaran Kuantitatif.**
- Hanya membutuhkan operasi hitung dasar.
- Setiap butir memiliki fungsi hitung ulang independen.
- Setiap pengecoh adalah hasil dari satu kesalahan prosedur yang spesifik, misalnya:
  - menjawab hasil antara;
  - berpikir aditif pada soal perbandingan;
  - merata-ratakan waktu pada soal kerja bersama.

### Visual-spasial (S1–S2)

**S1 Rotasi Bentuk.**
- Empat bentuk poliomino yang diperiksa kiral (bayangan cerminnya tidak dapat diperoleh dengan memutar).
- Selisih sudut 60°, 120°, dan 180°. Kunci *sama* dan *cermin* seimbang (12 : 12).

**S2 Jaring Kubus.**
- Jaring diambil dari 11 jaring kubus yang mungkin, dengan 6 gambar berbeda yang sebagian besar asimetris.
- Tiga jenis pengecoh:
  - **seberang:** dua sisi berseberangan ditampilkan bersebelahan;
  - **orientasi:** satu gambar diputar 90°;
  - **cermin:** susunan sisi tertukar seperti bayangan cermin.

### Memori kerja dan kecepatan (M1–M3, K1–K3)

Urutan dibangkitkan dengan benih tetap oleh `tools/buat-bank.js`, sehingga semua peserta mendapat stimulus yang sama. Batasannya:

- **M1:** tanpa angka berulang dan tanpa pasangan angka berurutan (misalnya 4–5).
- **M2:** tanpa kotak bersebelahan berturut-turut dan tanpa tiga kotak segaris berturut-turut.
- **M3:** separuh hitungan benar dan separuh salah. Huruf diambil dari 12 konsonan tanpa pengulangan dalam satu set.
- **K1/K2:**
  - Perbedaan dan pengecoh memakai pasangan simbol mirip.
  - Kunci seimbang.
  - Target K2 tidak pernah sepasang simbol mirip.
  - Tidak ada simbol kembar dalam satu deret.
- **K3:** arah seimbang, tidak lebih dari 3 arah sama berturut-turut, jeda acak 400–900 ms.

---

## 4. Pemeriksaan yang sudah dilakukan

| Pemeriksaan | Cara | Hasil |
| --- | --- | --- |
| Kunci P3 | Dihitung ulang dengan fungsi independen; teks kunci dicocokkan; pengecoh tidak boleh bernilai sama dengan kunci | Lolos |
| Kunci P2 | Enumerasi lengkap semua model (permutasi, diagram Venn, tabel kebenaran); butir himpunan juga diperiksa dengan dan tanpa praanggapan bahwa setiap kelompok tidak kosong | Lolos; tidak ada butir yang jawabannya bergantung pada praanggapan itu |
| Keunikan jawaban P1 | Setiap opsi diuji terhadap pustaka aturan (tetap, progresi, sebaran tiga nilai, tambah/kurang, operasi himpunan garis), per baris dan per kolom | Lolos; tidak ada pengecoh yang sah menurut aturan alternatif dalam pustaka |
| Heuristik kemiripan P1 | Kunci tidak boleh menjadi satu-satunya opsi yang paling mirip dengan opsi lain | Lolos |
| Kunci S2 | Simulasi lipatan dan 24 rotasi kubus: kunci harus dapat dibentuk, ketiga pengecoh tidak | Lolos |
| Model lipatan S2 | Uji silang dengan metode kedua yang independen (lipatan geometris di sepanjang engsel), `tools/uji-lipat.js` | 360/360 sisi cocok |
| Kiralitas S1 | Bentuk dicocokkan dengan keempat rotasi bayangan cerminnya | Lolos |
| Opsi kembar, kelengkapan alasan pengecoh, keseimbangan kunci | Otomatis | Lolos |
| Batasan stimulus memori dan kecepatan | Otomatis | Lolos |
| Daya deteksi pemeriksa | 11 kesalahan disisipkan dengan sengaja (kunci diubah, pengecoh dibuat sah, opsi kembar, dan lain-lain) | Ke-11 kesalahan terdeteksi |

**Total: 429/429 pemeriksaan lolos.** Jalankan ulang dengan:

```bash
node asesmen/tools/periksa.js     # pemeriksaan bank butir
node asesmen/tools/uji-lipat.js   # uji silang model lipatan kubus
node asesmen/tools/buat-bank.js   # membangkitkan ulang stimulus beku (S1, S2, M, K)
```

**Batas pemeriksaan otomatis:**
- Pustaka aturan P1 tidak mencakup semua aturan yang mungkin terpikir oleh manusia. Butir yang lolos masih bisa memiliki tafsiran alternatif di luar pustaka.
- Kejelasan bahasa, kewajaran pengecoh verbal, dan bias budaya **tidak** dapat diperiksa otomatis.

---

## 5. Butir yang perlu perhatian khusus penelaah

| Butir | Alasan |
| --- | --- |
| V1-17 *mufakat* | Kolokasi "musyawarah … mufakat" sangat umum, sehingga butir mungkin lebih mudah dari perkiraan |
| V1-23 *bersahaja* | Frasa "meskipun kaya" memberi petunjuk kontras |
| V2-10 KEDELAI : TAHU | Membutuhkan pengetahuan makanan olahan; perlu dicek keakrabannya antarwilayah |
| V2-11 PEDAGANG : UNTUNG | Hubungan "pelaku : hasil yang diharapkan" mungkin ditafsirkan berbeda |
| V2-18 PROLOG : EPILOG | Membutuhkan istilah sekolah; perlu dicek bias pendidikan |
| P2-08 (buku di rak) | Peserta mungkin mengira urutan penyebutan warna adalah urutan di rak |
| P2-14 ("hanya buka bila") | Arah syarat "hanya … bila" sering disalahpahami; perlu dicek apakah yang diukur penalaran atau pemahaman bahasa |
| P3-04, P3-13 (persen) | Bergantung pada keakraban dengan persen; perlu dicek bias pendidikan matematika |
| P1-16, P1-19, P1-20, P1-23 (garis) | Garis tepi dan garis tengah yang berimpitan perlu dicek keterbacaannya di layar kecil |
| S2 seluruhnya | Kesulitan perkiraan memakai heuristik jarak pada jaring; heuristik ini belum teruji |

---

## 6. Keterbatasan yang sudah diketahui

- **Kunci tidak rahasia di aplikasi web tanpa server.** Bank butir berada di kode sumber dan dapat dibuka siapa pun. Untuk uji coba sungguhan, bank butir sebaiknya disajikan dari server, atau peserta direkrut tanpa akses ke repositori.
- **Kesulitan perkiraan bisa meleset jauh.** Urutan butir di bentuk peserta harus disusun ulang berdasarkan proporsi benar hasil uji coba.
- **V3 butuh penilai manusia.** Kesepakatan antarpenilai belum diketahui.
- **Bentuk tugas memori dan kecepatan memerlukan aplikasi pelaksanaan (Tahap 3)** untuk pengaturan waktu tampil, pencatatan waktu respons, dan aturan henti. Halaman telaah hanya menampilkan stimulusnya.

---

## 7. Aplikasi lama menjadi permainan latihan

Tes di `index.html` kini menjadi **Permainan Latihan Logika**. Yang dihapus:
- konversi ke IQ;
- persentil;
- kategori kecerdasan;
- kurva distribusi.

Hasil yang ditampilkan kini hanya:
- jumlah benar, poin, soal tidak dijawab, dan waktu;
- jumlah benar per jenis soal;
- pembahasan setiap soal.

Sertifikat diganti menjadi *sertifikat penyelesaian* yang mencantumkan jumlah benar dan pernyataan "bukan tes IQ dan bukan ukuran kecerdasan". Soal permainan ini terpisah dari bank asesmen dan tidak dipakai di dalamnya.

---

## 8. Langkah berikutnya

**Tahap 3 (Pelaksanaan):** aplikasi web untuk mengerjakan asesmen. Isinya:
- persetujuan dan data latar;
- cek perangkat;
- pelaksanaan setiap subtes sesuai instruksi baku;
- pencatatan waktu lokal dan gangguan (perpindahan tab, perubahan ukuran layar);
- kuesioner kondisi di akhir;
- ekspor data JSON/CSV.

Sebelum aplikasi dipakai pada peserta, bank butir ini sebaiknya ditelaah dulu oleh ahli: psikolog, ahli bahasa Indonesia, dan pendidik matematika.
