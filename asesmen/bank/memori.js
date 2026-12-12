/* Bank butir ranah Memori Kerja (MK). Draf uji coba v0.1.
 * DIHASILKAN OLEH tools/buat-bank.js — jangan disunting manual.
 * est = tingkat kesulitan PERKIRAAN (heuristik penyusun), belum diuji pada peserta.
 */
(function (G) {
  "use strict";
  const AKD = (G.AKD = G.AKD || {});
  AKD.bank = AKD.bank || {};

  AKD.bank.M1 = {
    kode: "M1", nama: "Rentang Angka", ranah: "MK", format: "rentangAngka", targetButir: 28,
    instruksi: {
      maju: [
        "Angka akan muncul satu per satu di tengah layar.",
        "Setelah semua angka muncul, ketik kembali angka-angka itu SESUAI URUTAN kemunculannya.",
        "Jangan menulis atau mengucapkan angka dengan keras. Urutan akan makin panjang.",
      ],
      mundur: [
        "Sekarang angka muncul satu per satu seperti tadi.",
        "Ketik angka-angka itu dalam URUTAN TERBALIK, dari yang terakhir muncul sampai yang pertama.",
        "Contoh: jika muncul 3 – 8 – 5, ketik 5 8 3.",
      ],
    },
    tampilMs: 1000, jedaMs: 200,
    aturanHenti: "Bagian berhenti bila kedua percobaan pada panjang yang sama dijawab salah. Ini aturan prosedural, bukan pengujian adaptif terkalibrasi.",
    skor: "Skor: jumlah percobaan benar (urutan tepat seluruhnya) dan rentang terpanjang yang benar, dilaporkan terpisah untuk maju dan mundur.",
    latihanMaju: [[5,1],[7,2,6]],
    latihanMundur: [[3,1],[5,3]],
    maju: [{"id":"M1-F3a","panjang":3,"urutan":[7,1,6]},{"id":"M1-F3b","panjang":3,"urutan":[7,4,1]},{"id":"M1-F4a","panjang":4,"urutan":[7,9,3,8]},{"id":"M1-F4b","panjang":4,"urutan":[3,9,6,8]},{"id":"M1-F5a","panjang":5,"urutan":[6,3,7,4,9]},{"id":"M1-F5b","panjang":5,"urutan":[2,8,1,7,3]},{"id":"M1-F6a","panjang":6,"urutan":[1,5,3,6,9,7]},{"id":"M1-F6b","panjang":6,"urutan":[1,9,6,4,8,5]},{"id":"M1-F7a","panjang":7,"urutan":[6,4,2,5,3,1,8]},{"id":"M1-F7b","panjang":7,"urutan":[6,4,2,9,1,5,7]},{"id":"M1-F8a","panjang":8,"urutan":[5,1,3,6,4,8,2,7]},{"id":"M1-F8b","panjang":8,"urutan":[9,3,1,5,8,4,2,6]},{"id":"M1-F9a","panjang":9,"urutan":[7,2,4,1,9,6,8,3,5]},{"id":"M1-F9b","panjang":9,"urutan":[2,9,3,6,1,8,5,7,4]}],
    mundur: [{"id":"M1-B2a","panjang":2,"urutan":[9,7]},{"id":"M1-B2b","panjang":2,"urutan":[2,6]},{"id":"M1-B3a","panjang":3,"urutan":[5,1,4]},{"id":"M1-B3b","panjang":3,"urutan":[5,3,6]},{"id":"M1-B4a","panjang":4,"urutan":[2,9,3,5]},{"id":"M1-B4b","panjang":4,"urutan":[8,6,2,7]},{"id":"M1-B5a","panjang":5,"urutan":[7,3,8,1,6]},{"id":"M1-B5b","panjang":5,"urutan":[4,6,9,7,2]},{"id":"M1-B6a","panjang":6,"urutan":[7,4,9,3,8,1]},{"id":"M1-B6b","panjang":6,"urutan":[2,5,3,1,4,7]},{"id":"M1-B7a","panjang":7,"urutan":[2,9,5,8,1,3,7]},{"id":"M1-B7b","panjang":7,"urutan":[8,5,7,1,6,4,9]},{"id":"M1-B8a","panjang":8,"urutan":[7,4,6,2,8,1,5,3]},{"id":"M1-B8b","panjang":8,"urutan":[8,4,6,3,9,7,1,5]}],
  };

  AKD.bank.M2 = {
    kode: "M2", nama: "Rentang Lokasi", ranah: "MK", format: "rentangLokasi", targetButir: 14,
    instruksi: [
      "Anda akan melihat 16 kotak. Beberapa kotak akan menyala satu per satu.",
      "Setelah selesai, klik atau sentuh kotak-kotak itu SESUAI URUTAN menyalanya.",
      "Urutan akan makin panjang. Jangan menunjuk layar dengan jari selama urutan ditampilkan.",
    ],
    grid: 4, tampilMs: 900, jedaMs: 250,
    aturanHenti: "Berhenti bila kedua percobaan pada panjang yang sama salah.",
    skor: "Skor: jumlah percobaan benar dan rentang terpanjang yang benar.",
    catatan: "Urutan tidak memuat dua kotak bersebelahan berturut-turut atau tiga kotak segaris berturut-turut, agar tidak mudah diingat sebagai garis.",
    latihan: [[12,3],[2,13,5]],
    butir: [{"id":"M2-2a","panjang":2,"urutan":[1,8]},{"id":"M2-2b","panjang":2,"urutan":[13,4]},{"id":"M2-3a","panjang":3,"urutan":[0,9,2]},{"id":"M2-3b","panjang":3,"urutan":[5,3,14]},{"id":"M2-4a","panjang":4,"urutan":[6,15,5,13]},{"id":"M2-4b","panjang":4,"urutan":[7,12,1,10]},{"id":"M2-5a","panjang":5,"urutan":[5,7,9,15,1]},{"id":"M2-5b","panjang":5,"urutan":[13,4,14,12,11]},{"id":"M2-6a","panjang":6,"urutan":[10,0,8,15,9,2]},{"id":"M2-6b","panjang":6,"urutan":[14,12,11,13,7,9]},{"id":"M2-7a","panjang":7,"urutan":[15,2,9,1,7,0,6]},{"id":"M2-7b","panjang":7,"urutan":[3,1,15,7,5,14,4]},{"id":"M2-8a","panjang":8,"urutan":[0,12,11,13,3,8,2,10]},{"id":"M2-8b","panjang":8,"urutan":[11,0,8,1,15,12,5,7]}],
  };

  AKD.bank.M3 = {
    kode: "M3", nama: "Hitung & Ingat", ranah: "MK", format: "rentangKompleks", targetButir: 12,
    instruksi: [
      "Tugas ini menggabungkan dua kegiatan.",
      "Pertama, sebuah hitungan muncul, misalnya 7 − 2 = 5. Putuskan secepatnya apakah hitungan itu BENAR atau SALAH.",
      "Kedua, sebuah huruf muncul. Ingat huruf itu.",
      "Hitungan dan huruf bergantian beberapa kali. Di akhir, pilih huruf-huruf tadi SESUAI URUTAN kemunculannya.",
      "Usahakan hitungan tetap dijawab dengan benar; jawaban hitungan juga dinilai.",
    ],
    hurufMs: 1000,
    batasHitung: "Batas waktu tiap hitungan = rata-rata waktu pada latihan hitung + 2,5 simpangan baku (konvensi umum dalam riset rentang kompleks).",
    skor: "Skor huruf: proporsi huruf yang diingat pada posisi yang benar, dirata-ratakan per set (penilaian kredit-parsial). Ketepatan hitungan dilaporkan terpisah; ketepatan di bawah 85% ditandai karena peserta mungkin mengorbankan hitungan demi mengingat.",
    hurufPilihan: ["F","H","J","K","L","N","P","Q","R","S","T","Y"],
    latihanHuruf: [["J","Q"],["F","H","Y"]],
    latihanHitung: [{"teks":"9 + 7 = 16","benar":true},{"teks":"9 − 3 = 5","benar":false},{"teks":"4 + 8 = 12","benar":true},{"teks":"1 + 4 = 3","benar":false},{"teks":"6 + 4 = 12","benar":false},{"teks":"8 + 4 = 12","benar":true}],
    latihanGabung: {"id":"M3-L","panjang":2,"unsur":[{"soal":{"teks":"9 − 8 = 1","benar":true},"huruf":"S"},{"soal":{"teks":"2 − 2 = 1","benar":false},"huruf":"P"}]},
    butir: [{"id":"M3-01","panjang":2,"unsur":[{"soal":{"teks":"9 + 9 = 19","benar":false},"huruf":"P"},{"soal":{"teks":"3 − 2 = 1","benar":true},"huruf":"J"}]},{"id":"M3-02","panjang":2,"unsur":[{"soal":{"teks":"4 − 3 = 1","benar":true},"huruf":"S"},{"soal":{"teks":"7 + 9 = 15","benar":false},"huruf":"Q"}]},{"id":"M3-03","panjang":2,"unsur":[{"soal":{"teks":"3 + 2 = 5","benar":true},"huruf":"Q"},{"soal":{"teks":"9 − 2 = 5","benar":false},"huruf":"K"}]},{"id":"M3-04","panjang":3,"unsur":[{"soal":{"teks":"5 + 5 = 12","benar":false},"huruf":"N"},{"soal":{"teks":"6 + 6 = 10","benar":false},"huruf":"S"},{"soal":{"teks":"2 + 6 = 10","benar":false},"huruf":"J"}]},{"id":"M3-05","panjang":3,"unsur":[{"soal":{"teks":"9 − 5 = 4","benar":true},"huruf":"H"},{"soal":{"teks":"4 + 7 = 13","benar":false},"huruf":"Y"},{"soal":{"teks":"8 + 4 = 10","benar":false},"huruf":"Q"}]},{"id":"M3-06","panjang":3,"unsur":[{"soal":{"teks":"6 + 9 = 13","benar":false},"huruf":"P"},{"soal":{"teks":"5 − 2 = 3","benar":true},"huruf":"K"},{"soal":{"teks":"1 + 2 = 3","benar":true},"huruf":"F"}]},{"id":"M3-07","panjang":4,"unsur":[{"soal":{"teks":"8 + 5 = 11","benar":false},"huruf":"Y"},{"soal":{"teks":"8 − 7 = 2","benar":false},"huruf":"F"},{"soal":{"teks":"3 + 3 = 6","benar":true},"huruf":"H"},{"soal":{"teks":"8 − 7 = 1","benar":true},"huruf":"J"}]},{"id":"M3-08","panjang":4,"unsur":[{"soal":{"teks":"7 − 1 = 8","benar":false},"huruf":"L"},{"soal":{"teks":"5 − 5 = 0","benar":true},"huruf":"T"},{"soal":{"teks":"4 + 8 = 10","benar":false},"huruf":"Y"},{"soal":{"teks":"7 + 2 = 9","benar":true},"huruf":"Q"}]},{"id":"M3-09","panjang":4,"unsur":[{"soal":{"teks":"8 − 3 = 5","benar":true},"huruf":"L"},{"soal":{"teks":"6 − 1 = 6","benar":false},"huruf":"N"},{"soal":{"teks":"8 + 3 = 10","benar":false},"huruf":"K"},{"soal":{"teks":"3 − 1 = 2","benar":true},"huruf":"S"}]},{"id":"M3-10","panjang":5,"unsur":[{"soal":{"teks":"8 + 6 = 14","benar":true},"huruf":"N"},{"soal":{"teks":"4 + 5 = 9","benar":true},"huruf":"P"},{"soal":{"teks":"9 + 7 = 18","benar":false},"huruf":"T"},{"soal":{"teks":"5 − 1 = 6","benar":false},"huruf":"Q"},{"soal":{"teks":"4 + 3 = 7","benar":true},"huruf":"L"}]},{"id":"M3-11","panjang":5,"unsur":[{"soal":{"teks":"4 − 4 = 0","benar":true},"huruf":"R"},{"soal":{"teks":"9 + 5 = 16","benar":false},"huruf":"H"},{"soal":{"teks":"9 + 1 = 11","benar":false},"huruf":"Y"},{"soal":{"teks":"9 + 1 = 10","benar":true},"huruf":"K"},{"soal":{"teks":"1 + 4 = 5","benar":true},"huruf":"F"}]},{"id":"M3-12","panjang":5,"unsur":[{"soal":{"teks":"1 + 7 = 7","benar":false},"huruf":"F"},{"soal":{"teks":"3 − 2 = 1","benar":true},"huruf":"T"},{"soal":{"teks":"9 − 4 = 6","benar":false},"huruf":"P"},{"soal":{"teks":"6 − 1 = 5","benar":true},"huruf":"S"},{"soal":{"teks":"7 + 9 = 16","benar":true},"huruf":"J"}]}],
  };
})(typeof window !== "undefined" ? window : globalThis);
