# Asesmen Kemampuan Kognitif Dewasa: Tahap 1 (Rancangan)

**Status dokumen:** draf rancangan v0.1, belum diuji pada peserta.
Semua jumlah butir, rentang kesulitan, dan alokasi waktu di dokumen ini adalah **keputusan rancangan awal**. Belum ada bukti empiris tentang reliabilitas, validitas, atau norma. Dokumen ini belum memuat butir soal.

---

## 1. Tujuan dan batas penggunaan

**Tujuan.** Membuat prototipe asesmen kemampuan kognitif orang dewasa (18 tahun ke atas) berbahasa Indonesia yang dikerjakan lewat aplikasi web. Prototipe ini dirancang supaya kelak bisa diuji kualitas psikometrinya dan dibandingkan dengan asesmen inteligensi terstandar.

**Boleh dipakai untuk:**
- eksplorasi kemampuan secara pribadi;
- uji coba butir dan penelitian pengembangan tes.

**Tidak boleh dipakai untuk:**
- diagnosis atau keputusan klinis;
- seleksi kerja atau pendidikan;
- penetapan disabilitas intelektual atau keberbakatan;
- keputusan hukum apa pun.

**Batas klaim yang berlaku sampai ada data:**

| Boleh dinyatakan | Tidak boleh dinyatakan |
| --- | --- |
| Butir disusun orisinal dengan aturan rancangan yang terdokumentasi | "Setara tes psikolog", "tervalidasi", "terstandar" |
| Skor mentah dan ketepatan per subtes pada butir yang diberikan | IQ, persentil, usia mental, kategori kecerdasan |
| Tingkat kesulitan *perkiraan* penyusun | Koefisien reliabilitas atau kesalahan baku pengukuran tertentu |
| Waktu yang tercatat oleh perangkat peserta | "Adaptif terkalibrasi" |

**Orisinalitas.** Semua butir ditulis baru. Beberapa *paradigma tugas* yang umum dalam literatur riset kognitif dipakai sebagai bentuk tugas, misalnya matriks pola, rentang angka, rotasi mental, dan pencocokan simbol. Bentuk-bentuk ini milik umum. Tidak ada butir, stimulus, urutan, atau norma yang disalin atau direkonstruksi dari WAIS, WISC, Stanford–Binet, Raven, atau instrumen berlisensi lain. Nama subtes sengaja dibuat berbeda dari nama subtes instrumen komersial.

**Kerangka konstruk.** Pembagian ranah merujuk secara longgar pada model kemampuan kognitif hierarkis yang banyak dipakai dalam literatur (tradisi Cattell–Horn–Carroll). Rujukan ini hanya kerangka berpikir. Belum ada klaim bahwa struktur faktor tes ini sesuai dengan model tersebut. Struktur itu harus diuji di Tahap 5.

---

## 2. Lima ranah

Setiap ranah dijelaskan dari empat sisi:
- **Kemampuan:** yang hendak diukur;
- **Bentuk tugas:** yang dipakai;
- **Faktor lain:** faktor bukan sasaran yang dapat memengaruhi skor;
- **Keterbatasan digital:** keterbatasan pengukuran lewat perangkat digital.

### 2.1 Pemahaman verbal (VER)

**Kemampuan.** Penguasaan makna kata, pemahaman hubungan antarkonsep, dan kemampuan menyatakan kesamaan konsep secara abstrak dengan bahasa.

**Bentuk tugas.**
- **V1 Makna Kata.** Kata sasaran muncul di dalam kalimat netral, lalu peserta memilih padanan makna terdekat dari 5 opsi. Konteks kalimat mengurangi ambiguitas kata bermakna ganda.
- **V2 Hubungan Konsep.** Analogi ("A : B = C : …") dan pengelompokan konsep, dengan 5 opsi.
- **V3 Kesamaan Konsep.** Jawaban terbuka singkat atas pertanyaan "Dalam hal apa X dan Y serupa?". Skor 0/1/2 diberikan dengan rubrik dan contoh jawaban. Skor dihitung manual oleh penilai, bukan otomatis.

**Faktor lain.**
- Lama dan mutu pendidikan formal, serta kebiasaan membaca.
- Bahasa dominan. Peserta yang sehari-hari berbahasa daerah atau berbahasa asing dapat dirugikan.
- Variasi kosakata antarwilayah.
- Untuk V3: kemampuan dan kecepatan mengetik.

Kata dipilih dari kosakata baku umum. Kata daerah, slang, istilah teknis, dan istilah keagamaan atau budaya yang spesifik dihindari.

**Keterbatasan digital.**
- Tidak ada penguji yang dapat menanyakan lebih lanjut jawaban yang kurang jelas, seperti pada tes individual.
- Jawaban terbuka diketik, sehingga ketepatan ejaan dan kelancaran mengetik ikut berperan.
- Peserta bisa membuka kamus atau mesin pencari. Hal ini tidak dapat dicegah, hanya bisa dicatat lewat laporan diri dan log perpindahan tab.

### 2.2 Penalaran cair (PC)

**Kemampuan.** Memecahkan masalah baru yang tidak bergantung pada pengetahuan yang telah dipelajari, dalam tiga bentuk penalaran:
- **induktif:** menemukan aturan dari contoh;
- **deduktif:** menarik kesimpulan yang pasti dari premis;
- **kuantitatif:** bernalar dengan bilangan dan hubungan jumlah.

**Bentuk tugas.**
- **P1 Matriks Pola (induktif, nonverbal).** Matriks gambar 3×3 dengan satu sel kosong dan 6 opsi jawaban. Butir dibangun dari aturan yang eksplisit, misalnya progresi, distribusi tiga nilai, penjumlahan atau pengurangan unsur, dan rotasi. Kesulitan dinaikkan lewat jumlah aturan (1 sampai 3) dan jumlah atribut yang berubah.
- **P2 Penalaran Deduktif.** Premis pendek tentang urutan, syarat ("jika … maka …"), atau kuantor ("semua/beberapa/tidak ada"). Peserta menilai sebuah pernyataan sebagai *pasti benar*, *pasti salah*, atau *tidak dapat ditentukan*. Isi premis dibuat netral supaya keyakinan pribadi tentang dunia nyata tidak memengaruhi jawaban.
- **P3 Penalaran Kuantitatif.** Deret bilangan dan soal cerita pendek yang hanya membutuhkan aritmetika setingkat SD–SMP. Bentuk jawabannya pilihan ganda atau isian angka.

**Faktor lain.**
- Kecemasan matematika dan riwayat pendidikan matematika (P3).
- Beban membaca pada soal cerita (P2, P3).
- Strategi menebak.
- Pengalaman sebelumnya dengan soal sejenis, misalnya tes masuk kerja atau perguruan tinggi.
- Kelelahan.

**Keterbatasan digital.**
- Ukuran layar memengaruhi keterbacaan detail matriks. Di ponsel, matriks dan opsi jawaban mungkin tidak muat sekaligus dalam satu layar.
- Penggunaan kalkulator atau bantuan orang lain tidak bisa dicegah, hanya bisa dicatat lewat laporan diri.
- Kertas coret-coretan diizinkan dan dicatat, karena pada tes tertulis pun umumnya diizinkan untuk soal kuantitatif.

### 2.3 Kemampuan visual-spasial (VS)

**Kemampuan.**
- Membayangkan dan memanipulasi bentuk secara mental: memutar, mencerminkan, dan melipat.
- Memahami hubungan antara representasi 2D dan objek 3D.

**Bentuk tugas** (tetap berupa gambar, tidak diganti deskripsi verbal):
- **S1 Rotasi Bentuk.** Dua bentuk poligon tak beraturan ditampilkan berdampingan. Peserta memutuskan apakah bentuk kanan adalah bentuk kiri yang *diputar* atau *dicerminkan*. Ketepatan dan waktu respons dicatat.
- **S2 Jaring Kubus.** Sebuah jaring kubus bertanda ditampilkan. Peserta memilih kubus yang dapat dibentuk dari jaring itu dari 4 opsi.

**Faktor lain.**
- Pengalaman bermain gim 3D, menggambar teknik, atau kerajinan.
- Ketajaman penglihatan.
- Buta warna. Stimulus memakai bentuk dan pola, bukan warna, sebagai pembeda.
- Ukuran layar dan perbesaran (zoom).
- Strategi verbal, misalnya menamai sudut, yang dapat mengurangi tuntutan spasial.

**Keterbatasan digital.**
- Tugas konstruksi fisik, seperti menyusun balok, tidak dapat dilakukan.
- Pilihan ganda mengukur *pengenalan* solusi, bukan *konstruksi* solusi, jadi tuntutannya berbeda dari tugas manipulasi fisik.
- Representasi 3D di layar datar menambahkan tuntutan membaca gambar perspektif.

### 2.4 Memori kerja (MK)

**Kemampuan.** Menyimpan informasi sementara sambil mengolah atau menata ulang informasi itu.

**Bentuk tugas.**
- **M1 Rentang Angka.**
  - Angka muncul satu per satu di layar, masing-masing 1 detik. Peserta mengulang urutan angka sesuai urutan tampil (maju) atau dari belakang (mundur).
  - Panjang urutan bertambah bertahap, dengan 2 percobaan per panjang.
  - Tugas berhenti bila kedua percobaan pada satu panjang gagal.
- **M2 Rentang Lokasi.** Kotak pada grid 4×4 menyala berurutan, lalu peserta mengetuk ulang urutannya. Ini versi visual-spasial yang tidak bergantung pada bahasa.
- **M3 Hitung & Ingat (rentang kompleks).** Peserta bergantian memverifikasi pernyataan hitungan sederhana (benar/salah) dan mengingat huruf yang muncul sesudahnya. Di akhir set, huruf-huruf dipanggil kembali sesuai urutan. Paradigma ini umum dipakai dalam riset memori kerja.

**Catatan.** Aturan henti pada M1 dan M2 hanyalah aturan penghentian prosedural, bukan pengujian adaptif terkalibrasi.

**Faktor lain.**
- Kecemasan dan gangguan di lingkungan sekitar.
- Strategi pengelompokan (*chunking*) atau pengulangan dalam hati.
- Kelelahan.
- Untuk M3: kemampuan hitung dasar. Ketepatan verifikasi hitungan dilaporkan terpisah.

**Keterbatasan digital.**
- Peserta bisa menulis atau memotret stimulus. Instruksi melarangnya, tetapi tidak dapat diawasi. Kejadian semacam ini dicatat lewat laporan diri di akhir tes.
- Penyajian visual tidak setara dengan penyajian lisan pada tes individual.
- Ketepatan durasi tampil bergantung pada *refresh rate* layar.
- **Bila dikerjakan lewat chat:** stimulus tetap terlihat di riwayat percakapan, sehingga tugas ini tidak sah dikerjakan lewat chat.

### 2.5 Kecepatan pemrosesan (KP)

**Kemampuan.** Kecepatan dan ketelitian dalam mengerjakan keputusan visual sederhana secara berulang di bawah batas waktu.

**Bentuk tugas.**
- **K1 Sama–Beda.** Dua rangkaian simbol abstrak ditampilkan. Peserta memutuskan apakah keduanya identik. Skor terdiri dari jumlah benar dan jumlah salah dalam 90 detik.
- **K2 Cari Target.** Peserta memutuskan apakah satu atau dua simbol target ada di dalam sebuah baris simbol. Durasinya 90 detik.
- **K3 Waktu Reaksi Pilihan.** Terdiri dari 40 percobaan menekan tombol kiri/kanan sesuai arah panah. Tugas ini **bukan skor ranah**. Fungsinya mengukur latensi dasar gabungan perangkat dan motorik, untuk membantu menafsirkan K1–K2.

**Faktor lain.**
- Kemampuan motorik dan tremor.
- Jenis input: sentuh, tetikus, atau papan ketik.
- Kebiasaan memakai perangkat.
- Usia, karena kecepatan menurun seiring usia dan karena itu perlu norma usia.
- Kantuk, obat-obatan, dan kelelahan.
- Kompromi antara kecepatan dan ketelitian.

**Keterbatasan digital.**
- Waktu dicatat dengan `performance.now()` di perangkat peserta, tetapi tetap dipengaruhi:
  - *refresh rate* layar;
  - jeda pembacaan input;
  - beban proses lain;
  - mode hemat daya.
- **Skor antarperangkat tidak sebanding** tanpa kalibrasi. Jenis perangkat dan input dicatat dan wajib disertakan dalam laporan.
- **Bila dikerjakan lewat chat:** jeda antarpesan sama sekali bukan ukuran kecepatan pemrosesan, sehingga ranah ini tidak dapat diukur lewat chat.

---

## 3. Kisi-kisi

Kesulitan di tabel adalah **perkiraan penyusun** sebelum uji coba (M = mudah, S = sedang, T = sulit).

| Ranah | Subtes | Format | Butir (bentuk peserta) | Rentang kesulitan perkiraan | Waktu kerja |
| --- | --- | --- | --- | --- | --- |
| VER | V1 Makna Kata | PG 5 opsi, kata dalam kalimat | 15 | M→T (frekuensi kata tinggi → rendah) | 5 mnt |
| VER | V2 Hubungan Konsep | PG 5 opsi | 12 | M→T (hubungan konkret → abstrak) | 5 mnt |
| VER | V3 Kesamaan Konsep | Jawaban terbuka, rubrik 0/1/2 | 5 | M→T | ±4 mnt (lunak) |
| PC | P1 Matriks Pola | PG 6 opsi, gambar | 15 | M→T (1 → 3 aturan) | 10 mnt |
| PC | P2 Penalaran Deduktif | 3 opsi (pasti benar/salah/tak dapat ditentukan) | 10 | M→T (1 → 3 premis, negasi) | 6 mnt |
| PC | P3 Penalaran Kuantitatif | PG 5 opsi / isian angka | 10 | M→T | 7 mnt |
| VS | S1 Rotasi Bentuk | Diputar/dicerminkan | 24 percobaan | Sudut 0°→180°, bentuk sederhana → kompleks | ±3 mnt |
| VS | S2 Jaring Kubus | PG 4 opsi, gambar | 10 | M→T (tanda simetris → asimetris) | 6 mnt |
| MK | M1 Rentang Angka | Maju (panjang 3–9) & mundur (panjang 2–8), aturan henti | maks. 14 + 14 percobaan | Panjang urutan | ±6 mnt |
| MK | M2 Rentang Lokasi | Ketuk ulang urutan, panjang 2–8 | maks. 14 percobaan | Panjang urutan | ±4 mnt |
| MK | M3 Hitung & Ingat | Set panjang 2–5, masing-masing 3 set | 12 set | Panjang set | ±5 mnt |
| KP | K1 Sama–Beda | Benar/salah cepat | sebanyak mungkin | Tetap (homogen) | 90 dtk |
| KP | K2 Cari Target | Ada/tidak ada | sebanyak mungkin | Tetap (homogen) | 90 dtk |
| KP | K3 Waktu Reaksi Pilihan | Kiri/kanan | 40 percobaan | Tetap | ±1,5 mnt |

**Jumlah butir objektif bentuk peserta:** sekitar 101, ditambah percobaan rentang dan tugas kecepatan.
Pada fase uji coba (mode pengembangan), bank butir disusun **±150% dari jumlah di atas** untuk subtes kemampuan (V1, V2, P1–P3, S2). Kelebihan ini memberi ruang membuang butir yang buruk setelah analisis butir. Jumlah ini adalah keputusan rancangan, **bukan jaminan reliabilitas.**

**Setiap subtes memuat:** instruksi baku, 1–3 contoh latihan dengan umpan balik (hanya pada latihan), lalu butir inti tanpa umpan balik.

---

## 4. Durasi dan urutan

| Blok | Isi | Perkiraan |
| --- | --- | --- |
| Pembukaan | Persetujuan, data latar, cek perangkat & layar, K3 sebagai kalibrasi awal | 6 mnt |
| Sesi A | VER (V1, V2, V3) | 17 mnt |
|  | PC (P1, P2, P3) | 26 mnt |
| Istirahat | Wajib, dengan pengatur waktu | 3 mnt |
| Sesi B | VS (S1, S2) | 12 mnt |
|  | MK (M1, M2, M3) | 15 mnt |
|  | KP (K1, K2) | 6 mnt |
| Penutup | Kuesioner kondisi: gangguan, bantuan, catatan, kelelahan, perangkat | 3 mnt |
| **Total** |  | **±88 mnt** (sekitar 75 mnt waktu kerja + instruksi dan latihan) |

**Alasan durasi ±80–90 menit:**
1. **Keluasan konstruk.** Lima ranah, masing-masing minimal dua bentuk tugas, supaya skor ranah tidak bergantung pada satu format. Kurang dari ±60 menit berarti memangkas ranah atau membuat subtes terlalu pendek untuk analisis butir yang berarti.
2. **Batas kelelahan.** Di atas ±90 menit, kelelahan dan turunnya motivasi makin mungkin mencemari skor, terutama memori kerja dan kecepatan yang sensitif terhadap kondisi. Karena itu tes dibagi menjadi dua sesi dengan istirahat wajib. Sesi B boleh dikerjakan di hari lain, dan jedanya dicatat.
3. **Instruksi dan latihan dihitung.** Dalam tes daring tanpa penguji, latihan yang cukup adalah satu-satunya cara memastikan peserta memahami tugas.

**Urutan.**
- Subtes verbal dan penalaran yang menuntut konsentrasi diletakkan di awal.
- Tugas pendek dan bervariasi diletakkan setelah istirahat.
- Pada studi validasi, urutan sesi akan **diimbangi (counterbalanced)** untuk memeriksa efek urutan.

---

## 5. Prinsip penulisan butir (berlaku di Tahap 2)

1. **Satu jawaban terbaik.** Setiap butir objektif diperiksa terhadap kemungkinan jawaban alternatif yang dapat dibela, kesalahan hitung, dan ambiguitas bahasa. Butir yang meragukan dibuang, bukan dipertahankan dengan catatan.
2. **Pengecoh bermakna.** Setiap pengecoh mewakili kesalahan penalaran tertentu. Contohnya: menerapkan hanya satu dari dua aturan, salah arah rotasi, atau terbalik "beberapa" menjadi "semua". Jenis kesalahan ini dicatat agar bisa dipakai dalam analisis pengecoh dan pola kesalahan.
3. **Bebas pengetahuan khusus.** Butir tidak menuntut pengetahuan agama, daerah, merek, tokoh, atau istilah sekolah lanjut.
4. **Bahasa.**
   - Kalimat pendek, ragam baku yang lazim, dan tanpa negasi ganda, kecuali negasi itu memang yang diukur (P2).
   - Nama orang dalam soal dibuat beragam dan netral.
5. **Aksesibilitas visual.**
   - Kontras tinggi, tanpa ketergantungan pada warna.
   - Ukuran stimulus menyesuaikan layar.
   - Tidak ada animasi kecuali yang memang menjadi stimulus.
6. **Tingkat kesulitan ditandai perkiraan** sampai ada data uji coba.

---

## 6. Pelaksanaan

**Mode pengembangan.**
- Butir, kunci, pengecoh beserta alasannya, dan rubrik ditampilkan untuk ditelaah.
- Mode ini untuk pengembang dan penelaah ahli, bukan untuk peserta yang akan dites.

**Mode mengerjakan.**
- Kunci dan pembahasan tidak ditampilkan sampai tes selesai.
- Tidak ada umpan balik benar-salah selama butir inti.
- Peringatan jujur: pada aplikasi web tanpa server, kunci tetap tersimpan di kode sumber yang dapat dibuka siapa pun. Peserta diminta tidak membuka berkas sumber. Kerahasiaan sejati membutuhkan server, dan hal ini dicatat sebagai keterbatasan.

**Pencatatan lokal di aplikasi web:**
- waktu per butir dan waktu respons (`performance.now()`);
- perpindahan tab atau jendela hilang fokus;
- perubahan ukuran layar;
- jenis input dan perkiraan *refresh rate*;
- jeda antarsesi;
- laporan diri di akhir: gangguan, bantuan, penggunaan alat, pengulangan, dan perubahan prosedur.

Data disimpan di perangkat peserta dan dapat diekspor (JSON/CSV) atas keputusan peserta. Tidak ada pengiriman data otomatis.

**Bila hanya lewat chat:**
- Hanya VER, P2, dan P3 yang dapat dikerjakan dengan catatan keterbatasan.
- MK dan KP tidak dilaksanakan, karena riwayat chat memperlihatkan stimulus dan jeda antarpesan bukan ukuran kecepatan.
- Matriks dan tugas spasial membutuhkan gambar dan tidak boleh diganti deskripsi verbal.
- Kondisi chat tidak setara dengan pelaksanaan terstandar.

---

## 7. Rencana pelaporan (ringkas; dirinci di Tahap 4)

**Dilaporkan:**
- Skor mentah dan ketepatan (%) per subtes.
- Untuk tugas kecepatan: jumlah benar, jumlah salah, dan median waktu respons, disertai jenis perangkat.
- Ketepatan verifikasi hitungan pada M3.
- Pola kesalahan berdasarkan jenis pengecoh yang dipilih.
- Pengamatan selama pengerjaan, misalnya perpindahan tab, jeda panjang, dan laporan diri.
- Temuan deskriptif yang dibatasi pada tugas yang diberikan.
- Daftar faktor yang membatasi interpretasi.

**Tidak dilaporkan:**
- IQ, persentil, interval kepercayaan, usia mental, atau kategori ("di atas rata-rata", dan sejenisnya).
- Perbandingan skor mentah antarranah, karena skala dan kesulitannya berbeda.
- Sertifikat skor.

> **Catatan tentang aplikasi yang sudah ada di repositori.** Tes IQ di `index.html` saat ini mengubah persentase benar menjadi "skor IQ", persentil, dan sertifikat tanpa norma. Hal ini bertentangan dengan prinsip proyek baru. Asesmen baru akan dibangun terpisah, dan aplikasi lama perlu diputuskan: dihapus, diberi label ulang, atau diubah agar hanya melaporkan skor mentah.

---

## 8. Keputusan yang menunggu jawaban

1. Mode yang dipilih: pengembangan atau mengerjakan.
2. Profil peserta, yaitu peserta yang akan mengerjakan (mode mengerjakan) atau populasi sasaran (mode pengembangan):
   - usia;
   - bahasa dominan;
   - pendidikan terakhir;
   - perangkat dan jenis input;
   - kebutuhan aksesibilitas.
3. Persetujuan atas kisi-kisi dan durasi, atau perubahan yang diinginkan.
4. Nasib aplikasi tes IQ lama.
