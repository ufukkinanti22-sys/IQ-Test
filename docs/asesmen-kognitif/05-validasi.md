# Tahap 5 — Rencana validasi

**Status: rencana. Belum ada data peserta.** Dokumen ini tidak memuat hasil penelitian. Setiap angka di bawah adalah *target perencanaan* atau *aturan keputusan yang ditetapkan sebelum data ada*, bukan temuan. Ukuran sampel adalah titik awal yang lazim dipakai, dan harus dijustifikasi ulang dengan analisis daya atau presisi sebelum tiap studi dimulai.

## 1. Posisi saat ini: apa yang sudah dan belum terbukti

| Sudah ada (kualitas rancangan) | Belum ada (kualitas yang terbukti secara empiris) |
| --- | --- |
| Kisi-kisi lima ranah dengan alasan pemilihan tugas (Tahap 1) | Bukti bahwa butir dipahami sebagaimana dimaksud oleh orang dewasa Indonesia yang beragam |
| Bank butir orisinal; kunci, keunikan jawaban, dan keabsahan pengecoh diperiksa otomatis (429/429), lipatan kubus diuji silang (360/360) | Tingkat kesulitan, daya beda, dan fungsi pengecoh yang sebenarnya |
| Aplikasi pelaksanaan dengan prosedur baku, pencatatan waktu, dan log gangguan (Tahap 3) | Reliabilitas apa pun (konsistensi internal, tes-ulang, antarpenilai) |
| Laporan deskriptif yang menolak IQ, persentil, dan kategori (Tahap 4) | Struktur faktor; hubungan dengan tes terstandar; keadilan antarkelompok; norma |
| Alat rekap dan analisis butir yang sudah diuji dengan data simulasi | Apa pun yang berasal dari peserta sungguhan |

Pemeriksaan otomatis membuktikan bahwa kunci konsisten dengan aturan pembuatnya. Pemeriksaan itu tidak membuktikan bahwa butir mengukur kemampuan yang dimaksud, dan tidak membuktikan bahwa butir adil.

## 2. Tangga klaim: data apa yang diperlukan sebelum klaim apa

Sebuah klaim baru boleh dibuat setelah bukti di kolom kedua tersedia **dan** memenuhi kriteria yang ditetapkan sebelumnya (bagian 5). Klaim di anak tangga atas mensyaratkan anak tangga di bawahnya.

| # | Klaim yang mungkin ingin dibuat | Bukti minimum | Fase | Status |
| --- | --- | --- | --- | --- |
| 1 | "Butir bebas kesalahan kunci yang jelas dan tidak ambigu" | Telaah ahli independen, wawancara kognitif, analisis pengecoh pada uji coba | F1–F4 | Sebagian (pemeriksaan otomatis saja) |
| 2 | "Instruksi dan latihan dipahami" | Wawancara kognitif lintas pendidikan dan usia; proporsi lulus latihan pada uji coba kecil | F2–F3 | Belum |
| 3 | "Skor subtes X konsisten secara internal pada sampel Y" | Reliabilitas yang sesuai jenis subtes dari uji coba utama, beserta interval kepercayaannya | F4 | Belum |
| 4 | "Skor subtes X stabil dalam beberapa minggu" | Studi tes-ulang: ICC, efek latihan, SEM, perubahan terkecil yang dapat dideteksi | F6 | Belum |
| 5 | "Subtes mengelompok menjadi lima ranah seperti rancangan" | Analisis faktor konfirmatori, dibandingkan dengan model alternatif, pada sampel yang cukup | F5 | Belum |
| 6 | "Skor berkaitan dengan tes inteligensi terstandar sesuai harapan" | Studi validitas konvergen dan diskriminan dengan instrumen berlisensi yang dilaksanakan psikolog berwenang | F7 | Belum |
| 7 | "Butir dan skor berfungsi setara antara kelompok gender, usia, pendidikan, bahasa, dan perangkat" | Analisis DIF dan invariansi pengukuran | F8 | Belum |
| 8 | "Skor dapat dibandingkan dengan populasi orang dewasa Indonesia usia 18–64" | Sampel normatif representatif per kelompok usia, setelah F4–F8 memadai | F9 | Belum |
| 9 | Klaim 3–8 berlaku di luar sampel pengembangan | Replikasi pada sampel independen | F10 | Belum |
| — | "Adaptif terkalibrasi" | Kalibrasi IRT pada bank yang cukup besar, uji invariansi parameter, simulasi CAT, validasi CAT pada sampel baru | Di luar rencana ini | Tidak diklaim |
| — | "Setara dengan tes psikolog" atau "menghasilkan IQ" | Tidak direncanakan. Bahkan setelah F9, skor yang sah adalah *skor standar asesmen ini*. Menamainya IQ akan menyiratkan kesetaraan dengan instrumen lain yang harus dibuktikan tersendiri | — | Tidak diklaim |

Sampai klaim 8 terpenuhi, laporan tetap seperti Tahap 4: skor mentah, tanpa norma.

## 3. Prasyarat sebelum mengumpulkan data peserta (F0)

1. **Persetujuan etik** dari komisi etik penelitian yang berwenang. Dokumen yang diajukan: protokol, lembar informasi dan persetujuan, rencana pengelolaan data, prosedur jika peserta tertekan.
2. **Pelindungan data pribadi** sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi: tujuan pemrosesan, dasar hukum (persetujuan), minimisasi data (aplikasi sudah tidak meminta nama), retensi, keamanan, hak peserta untuk menarik data.
3. **Server pelaksanaan.** Kunci jawaban saat ini terlihat di kode sumber (Tahap 2–3). Untuk uji coba sungguhan, bank dan penskoran harus berada di server, dan butir hanya dikirim satu per satu. Data dikirim terenkripsi ke penyimpanan peneliti, sehingga tidak bergantung pada peserta mengunduh berkas.
4. **Pembekuan versi.** Setiap studi memakai versi bank, aplikasi, dan penskor yang dibekukan dan dicatat di data (sudah ada `versi` dan `versiSkor`).
5. **Praregistrasi** hipotesis, ukuran sampel, kriteria eksklusi, dan aturan keputusan butir (misalnya di OSF) sebelum data dilihat.
6. **Keterlibatan psikolog berwenang** sejak F1, dan wajib pada F7 (instrumen terstandar berlisensi), sesuai kode etik profesi psikologi yang berlaku.

## 4. Fase studi

### F1 — Telaah ahli
- **Panel:** 6–8 orang dari bidang psikometri, psikologi kognitif, linguistik bahasa Indonesia, pendidikan orang dewasa, dan pemahaman keragaman budaya daerah. Sebaiknya bukan pembuat butir.
- **Prosedur:** setiap butir dinilai terpisah untuk relevansi dengan ranah, kejelasan bahasa, kebenaran dan keunikan kunci, kewajaran pengecoh, serta potensi bias (pengetahuan khusus, daerah, gender, sosial-ekonomi). Telaah dilakukan pada halaman telaah dengan kunci tersembunyi dulu, lalu dengan kunci terlihat.
- **Ukuran:** indeks validitas isi per butir (I-CVI) dari penilaian relevansi 4 poin. Butir dengan I-CVI di bawah kriteria (misalnya 0,78 untuk ≥ 6 ahli, mengikuti Lynn, 1986) atau yang dicatat ambigu oleh ≥ 2 ahli direvisi atau dibuang.
- **Fokus khusus:** V1–V3 (variasi pemakaian kata antardaerah), P3 (konteks soal cerita), P2 (rumusan kuantor seperti "semua", "beberapa", "tidak ada"), instruksi S2 dan M3.
- **Hasil:** log revisi per butir dan versi bank v0.2.

### F2 — Wawancara kognitif dan uji kebergunaan
- **Peserta:** sekitar 15–30 orang dewasa dalam 2–3 putaran, dengan variasi usia (termasuk 50–64), pendidikan (SMP sampai pascasarjana), daerah, dan bahasa pertama. Putaran dihentikan bila tidak muncul masalah besar baru.
- **Metode:** berpikir lantang (*think-aloud*) dan pertanyaan probing terencana (Willis, 2005) setelah tiap subtes: "Apa yang diminta soal ini menurut Anda?", "Mengapa memilih jawaban itu?", "Kata apa yang membingungkan?". Pengamatan pemakaian aplikasi di laptop dan, terpisah, di tablet.
- **Yang dicari:** salah paham instruksi, jawaban benar dengan alasan keliru (kunci terlalu mudah ditebak), jawaban "salah" yang sebenarnya dapat dibela (kunci ambigu), strategi tak terduga (misalnya mencatat pada M1–M3), dan kelelahan.
- **Hasil:** revisi instruksi, latihan, dan butir; laporan temuan kualitatif.

### F3 — Uji coba kelayakan
- **Peserta:** sekitar 50–100 orang, dengan pelaksanaan diawasi bila memungkinkan.
- **Tujuan:** memeriksa batas waktu (proporsi yang tidak mencapai soal akhir dan efek plafon atau lantai), kecukupan latihan (proporsi gagal latihan), durasi total, masalah teknis, serta tingkat pengisian kuesioner. Ini juga uji coba pertama alat `rekap.js` dan `analisis-butir.js` pada data nyata.
- **Keputusan:** menyesuaikan batas waktu, menambah atau mengurangi latihan, mengganti butir yang jelas rusak, lalu membekukan v1.0 untuk F4. Statistik butir dari F3 hanya dipakai sebagai petunjuk, karena sampelnya kecil.

### F4 — Uji coba utama: analisis butir dan reliabilitas
- **Sampel (target):** ≥ 200 peserta per bentuk (≥ 400 total). Sampel distratifikasi menurut kelompok usia, gender, pendidikan, wilayah, perkotaan atau perdesaan, dan latar bahasa. Perangkat dibakukan ke laptop/komputer; tablet diperlakukan sebagai substudi terpisah.
- **Analisis butir klasik** (`analisis-butir.js`): p, proporsi kosong, r_it terkoreksi, D, dan analisis pengecoh.
- **IRT:** model Rasch/1PL atau 2PL untuk subtes pilihan ganda. Penautan bentuk A dan B melalui butir jangkar (kalibrasi bersama). Pemeriksaan kecocokan butir, ketergantungan lokal, dan dimensionalitas per subtes. Disarankan memakai paket R yang mapan (misalnya `mirt`).
- **Reliabilitas, sesuai jenis subtes (lihat tabel 6):** dilaporkan dengan interval kepercayaan, beserta SEM dan fungsi informasi tes (IRT).
- **Pemeriksaan bentuk:** apakah p butir jangkar setara antara kelompok A dan B (menguji keacakan pembagian bentuk dan efek posisi).
- **Speededness:** proporsi tidak mencapai butir akhir. Bila tinggi, KR-20 menggelembung dan batas waktu perlu ditinjau.

### F5 — Struktur faktor
- **Sampel:** sampel F4 yang lengkap, dibelah dua secara acak: separuh untuk eksplorasi, separuh untuk konfirmasi. Bila memungkinkan, ditambah peserta agar ≥ 300 per belahan.
- **Model yang dibandingkan** (dipraregistrasi): (a) satu faktor umum; (b) lima faktor berkorelasi sesuai rancangan; (c) faktor umum hierarkis di atas lima faktor; (d) bifaktor; (e) alternatif yang masuk akal, misalnya penalaran cair dan visual-spasial digabung.
- **Kriteria:** indeks kecocokan dipakai sebagai panduan, bukan ambang mutlak (Hu & Bentler, 1999). Selain itu dilihat interpretabilitas muatan, perbandingan model bersarang, dan reliabilitas faktor (omega). Analisis memakai `lavaan` atau sejenisnya.
- **Catatan:** K3 bukan indikator ranah dan tidak dimasukkan ke model. M1 maju dan mundur dimodelkan sebagai indikator terpisah.

### F6 — Studi tes-ulang
- **Sampel:** subsampel ≥ 60–100 peserta F4, diuji ulang setelah 2–4 minggu dengan bentuk yang sama (stabilitas) dan, pada sebagian peserta, dengan bentuk lain (bentuk paralel dan waktu).
- **Ukuran:** ICC model kesepakatan absolut beserta interval kepercayaannya (Koo & Li, 2016), perubahan rata-rata (efek latihan), SEM, dan perubahan terkecil yang dapat dideteksi. Ini terutama penting untuk subtes kecepatan dan rentang, yang konsistensi internalnya kurang bermakna.
- **Risiko:** peserta berhenti sebelum sesi kedua (perlu direkrut lebih banyak) dan butir teringat (dicatat lewat pertanyaan "apakah Anda ingat soal tertentu?").

### F7 — Validitas konvergen dan diskriminan
- **Desain:** subsampel ≥ 100–150 peserta mengerjakan prototipe ini dan satu tes inteligensi terstandar berlisensi yang tersedia secara sah di Indonesia. Tes terstandar itu dipilih dan **dilaksanakan oleh psikolog berwenang** sesuai lisensi penerbit. Urutan pelaksanaan diimbangkan.
- **Etika dan lisensi:** butir instrumen terstandar tidak disalin dan tidak dibandingkan isinya. Yang dibandingkan hanya skor yang diizinkan lisensi. Hasil tes terstandar dikembalikan kepada peserta oleh psikolog sesuai prosedurnya.
- **Hipotesis (ditetapkan sebelum data):** setiap subtes berkorelasi lebih tinggi dengan indeks yang serumpun daripada dengan indeks yang berbeda. Contohnya, P1 lebih tinggi dengan indeks penalaran daripada dengan indeks verbal, dan M1/M3 lebih tinggi dengan indeks memori kerja daripada dengan indeks kecepatan. Besaran korelasi yang diharapkan ditulis di praregistrasi. Dokumen ini sengaja tidak menyebut angka hasil.
- **Diskriminan:** ukuran yang secara teori kurang berkaitan (misalnya satu skala kepribadian singkat) untuk memeriksa bahwa skor tidak sekadar mencerminkan gaya respons.
- **Tambahan:** hubungan dengan lama pendidikan dilaporkan, tetapi bukan sebagai bukti validitas tunggal, karena pendidikan juga merupakan sumber bias.

### F8 — Keadilan: DIF dan invariansi pengukuran
- **Kelompok:** gender, kelompok usia, jenjang pendidikan, bahasa pertama (Indonesia/daerah), wilayah, dan jenis perangkat (substudi).
- **Metode:** DIF dengan Mantel–Haenszel (Holland & Thayer, 1988) dan regresi logistik untuk butir dikotomus, atau IRT-DIF. Butir yang terdeteksi diberi kategori besaran efek dan ditelaah ulang oleh panel: DIF tidak otomatis berarti bias, tetapi harus dijelaskan. Invariansi pengukuran multikelompok (konfigural, metrik, skalar) dicek pada model F5 terpilih.
- **Sampel:** sebagai titik awal perencanaan, sekitar ≥ 200 per kelompok yang dibandingkan untuk Mantel–Haenszel. Kelompok yang lebih kecil dianalisis secara eksploratif dan dilaporkan sebagai keterbatasan.
- **Keputusan:** butir dengan DIF besar yang tidak dapat dibenarkan oleh konstruk direvisi atau dibuang **sebelum** norma disusun.

### F9 — Norma (hanya bila F4–F8 memadai)
- **Sampel normatif:** baru, representatif terhadap populasi dewasa Indonesia usia 18–64 menurut data kependudukan resmi terbaru (usia, gender, pendidikan, wilayah, perkotaan atau perdesaan), dengan pelaksanaan diawasi dan perangkat baku.
- **Kelompok usia:** misalnya 18–24, 25–34, 35–44, 45–54, 55–64. Sebagai titik awal, ≥ 200 per kelompok. Metode norma kontinu (misalnya paket R `cNORM`; Lenhard dkk., 2018) dapat mengurangi kebutuhan per kelompok dan menghaluskan batas usia.
- **Keluaran:** skor standar per subtes dengan SEM dan interval kepercayaan, dokumentasi lengkap sampel dan prosedur, serta jadwal pembaruan norma.
- **Batas:** skor ini adalah skor standar asesmen ini. Skor itu tidak boleh disebut IQ atau dibandingkan dengan skor tes lain tanpa studi penyetaraan tersendiri.

### F10 — Revalidasi pada sampel independen
- Replikasi struktur faktor, reliabilitas, korelasi konvergen, dan DIF pada sampel baru yang tidak dipakai untuk memilih butir atau menetapkan aturan. Idealnya dilakukan oleh tim yang berbeda.
- Validasi silang aturan dan ambang Tahap 4 (misalnya 2 detik, 200 ms, 80%, 85%) yang selama ini masih heuristik.

## 5. Aturan keputusan butir (ditetapkan sebelum data; dipraregistrasi)

| Kriteria | Ambang awal (untuk butir pilihan ganda tanpa kecepatan) | Tindakan |
| --- | --- | --- |
| Kesulitan | p di luar 0,20–0,90 | Telaah; boleh dipertahankan bila mengisi ujung skala yang kurang |
| Daya beda | r_it terkoreksi < 0,20 | Telaah dan revisi; < 0 → periksa kunci dan ambiguitas terlebih dahulu |
| Pengecoh | Dipilih < 5% peserta | Revisi pengecoh |
| Pengecoh | Pemilihnya memiliki skor sisa rata-rata lebih tinggi daripada pemilih kunci | Periksa kunci atau kemungkinan dua jawaban benar |
| Kosong | > 20% (bukan karena posisi akhir saja) | Periksa kejelasan dan batas waktu |
| Kecocokan IRT | Misfit di luar batas yang dipraregistrasi | Telaah |
| DIF | Besaran efek besar, tanpa pembenaran konstruk | Revisi atau buang sebelum norma |
| Telaah ahli | I-CVI di bawah kriteria, atau ambiguitas dicatat ≥ 2 ahli | Revisi sebelum F3 |

Ambang ini adalah konvensi kerja, bukan hukum. Penyimpangan dari ambang harus dicatat beserta alasannya. Butir tidak dibuang hanya karena satu statistik, tanpa telaah isi.

## 6. Reliabilitas yang sesuai per subtes

| Subtes | Jenis | Bukti reliabilitas yang sesuai | Yang tidak memadai |
| --- | --- | --- | --- |
| V1, V2, P1, P2, P3, S2 | Pilihan ganda berbatas waktu longgar | KR-20 / omega, informasi tes IRT, tes-ulang | KR-20 saja bila banyak peserta tidak mencapai butir akhir |
| V3 | Jawaban terbuka, rubrik | Kesepakatan antarpenilai pada tingkat sampel (ICC atau kappa berbobot, dihitung dari penilaian independen dua penilai), lalu konsistensi internal dan tes-ulang | Kesepakatan per peserta (5 butir terlalu sedikit) |
| S1 | Akurasi dan waktu respons | Belah ganjil–genap dengan Spearman–Brown (ketepatan), reliabilitas belah dua waktu respons, tes-ulang | KR-20 bila waktu habis sebelum percobaan selesai |
| M1, M2 | Rentang dengan aturan henti | Tes-ulang; konsistensi antarpercobaan pada panjang yang sama | KR-20 atas percobaan (aturan henti membuat percobaan bergantung satu sama lain) |
| M3 | Kredit parsial per set | Konsistensi internal antarset (alfa atas skor proporsi per set), tes-ulang | — |
| K1, K2 | Kecepatan murni 90 detik | Tes-ulang; korelasi antara paruh waktu pertama dan kedua dengan koreksi | Konsistensi internal biasa (menggelembung semu pada tes kecepatan) |
| K3 | Waktu reaksi | Reliabilitas belah dua median RT; tes-ulang | — (bukan skor ranah) |

Setiap koefisien dilaporkan dengan interval kepercayaan, ukuran sampel, dan deskripsi sampel. Koefisien adalah sifat skor pada sampel tertentu, bukan sifat tetap tes.

## 7. Alat yang tersedia dan yang masih perlu

| Kebutuhan | Tersedia di repositori | Masih perlu |
| --- | --- | --- |
| Rekap data sesi | `tools/rekap.js` → `ringkasan.csv`, `butir.csv`, `faktor.csv` | Pengiriman data ke server |
| Analisis butir klasik, KR-20, SEM sampel, pengecoh, jangkar A/B, belah dua S1 | `tools/analisis-butir.js` (diuji dengan data simulasi: 60/60, mutasi 9/9) | — |
| IRT, penautan, DIF, CFA, invariansi, norma kontinu | — | Skrip analisis di R (`mirt`, `lavaan`, `difR`, `cNORM`) yang ditulis dan dipraregistrasi sebelum data |
| Kesepakatan penilai V3 tingkat sampel | Data penilai ada di berkas sesi (`penilaianV3`) | Ekspor penilaian per penilai ke tabel; aplikasi penilaian yang memisahkan penilai |
| Penyimpanan kunci yang aman | — | Server pelaksanaan (prasyarat F0) |

Uji `tools/uji-analisis.js` memakai data **simulasi** dari model Rasch dengan parameter yang dikarang. Uji itu hanya membuktikan bahwa alat menghitung dengan benar: memulihkan urutan kesulitan, menandai butir yang kuncinya sengaja dibuat keliru, menandai pengecoh mati, dan menolak melaporkan koefisien bila n kecil. Angka-angkanya bukan informasi tentang butir asesmen ini. Alat juga menolak data mode simulasi dan mode uji sistem kecuali diminta, dan memberi label SIMULASI pada keluarannya.

## 8. Risiko dan mitigasi

| Risiko | Akibat | Mitigasi |
| --- | --- | --- |
| Kunci terlihat di kode sumber | Butir bocor, skor tidak bermakna | Server pelaksanaan (F0); bank cadangan untuk penggantian |
| Pelaksanaan tanpa pengawas | Bantuan, catatan, pencarian | Pengawasan pada F3, F7, dan F9; kuesioner kejujuran; analisis sensitivitas dengan dan tanpa sesi berfaktor berat |
| Perangkat beragam | Waktu dan tampilan tidak sebanding | Perangkat baku di studi inti; substudi perangkat; perangkat sebagai kovariat |
| Rekrutmen daring | Sampel condong ke yang terdidik dan berinternet | Rekrutmen tatap muka berstrata; bobot sampel; batas generalisasi dilaporkan |
| Literasi dan bahasa | Skor verbal dan soal cerita mencerminkan bahasa, bukan konstruk | F1, F2, dan F8 dengan bahasa pertama sebagai kelompok |
| Efek latihan pada tes-ulang | Reliabilitas atau perubahan salah tafsir | Perubahan rata-rata dilaporkan; bentuk paralel pada sebagian sampel |
| Godaan melaporkan "IQ" lebih awal | Klaim menyesatkan, risiko bagi peserta | Laporan Tahap 4 tetap dipakai sampai klaim 8 terpenuhi; tinjauan etik atas setiap laporan untuk peserta |
| Analisis fleksibel setelah melihat data | Hasil terlalu optimistis | Praregistrasi; pemisahan sampel eksplorasi dan konfirmasi; F10 |

## 9. Urutan kerja dan titik keputusan

```
F0 prasyarat ─► F1 telaah ahli ─► F2 wawancara kognitif ─► F3 uji kelayakan ─► [bekukan v1.0]
   ─► F4 uji coba utama ─┬─► F5 struktur faktor
                         ├─► F6 tes-ulang (subsampel)
                         ├─► F7 validitas konvergen (subsampel, psikolog berwenang)
                         └─► F8 DIF/invariansi
   ─► [keputusan: layak dinormakan?] ─► F9 norma ─► F10 revalidasi independen
```

Di setiap panah ada keputusan **lanjut, revisi, atau hentikan**. Jika F4–F8 menunjukkan subtes tertentu tidak reliabel, tidak sesuai struktur, atau tidak adil, subtes itu direvisi dan diuji ulang, atau dikeluarkan. Ini bukan kegagalan rencana; untuk itulah validasi dilakukan.

## 10. Yang tidak dilakukan dokumen ini

- Tidak melaporkan atau memperkirakan nilai reliabilitas, korelasi, muatan faktor, atau statistik butir. Belum ada data.
- Tidak menyatakan prototipe ini valid, terstandar, atau setara dengan tes psikolog.
- Tidak menjamin bahwa ukuran sampel di atas cukup. Ukuran itu adalah titik awal perencanaan yang harus dihitung ulang untuk presisi yang diinginkan.

## Rujukan umum

Rujukan berikut adalah titik awal metodologis. Periksa edisi terbaru sebelum dipakai dalam protokol.

- American Educational Research Association, American Psychological Association, & National Council on Measurement in Education. (2014). *Standards for Educational and Psychological Testing*.
- International Test Commission. *ITC Guidelines for Translating and Adapting Tests* (edisi ke-2, 2017) dan *ITC Guidelines on Test Use*.
- Holland, P. W., & Thayer, D. T. (1988). Differential item performance and the Mantel–Haenszel procedure. Dalam H. Wainer & H. I. Braun (Ed.), *Test Validity*.
- Hu, L., & Bentler, P. M. (1999). Cutoff criteria for fit indexes in covariance structure analysis. *Structural Equation Modeling, 6*(1).
- Koo, T. K., & Li, M. Y. (2016). A guideline of selecting and reporting intraclass correlation coefficients for reliability research. *Journal of Chiropractic Medicine, 15*(2).
- Lenhard, A., Lenhard, W., Suggate, S., & Segerer, R. (2018). A continuous solution to the norming problem. *Assessment, 25*(1).
- Lynn, M. R. (1986). Determination and quantification of content validity. *Nursing Research, 35*(6).
- Willis, G. B. (2005). *Cognitive Interviewing: A Tool for Improving Questionnaire Design*. Sage.
- Undang-Undang Republik Indonesia Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.
