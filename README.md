# Tes IQ Lengkap + Sertifikat

Tes IQ berbasis web (HTML/CSS/JS murni, tanpa build) dalam Bahasa Indonesia.

- **36 soal** dalam 4 kategori: Numerik, Verbal, Logika, Spasial (matriks pola visual)
- Tingkat kesulitan bertahap (mudah → sulit), soal sulit berbobot poin lebih tinggi
- Batas waktu **40 menit**, navigasi nomor soal, pintasan keyboard (A–D / 1–4, ← →)
- Hasil: skor IQ (skala rerata 100, SD 15), klasifikasi, persentil, kurva distribusi, profil per kategori, dan pembahasan setiap soal
- **Sertifikat IQ buatan Claude** yang bisa diunduh sebagai **PNG** atau **PDF A4** (PDF dibuat langsung di browser tanpa pustaka eksternal)

## Cara menjalankan

Buka `index.html` di browser, atau jalankan server statis:

```bash
python3 -m http.server 8000
# lalu buka http://localhost:8000
```

## Berkas

| Berkas | Isi |
| --- | --- |
| `index.html` | Struktur halaman (mulai, tes, hasil) |
| `style.css` | Tampilan |
| `questions.js` | Bank soal, kunci jawaban, dan pembahasan |
| `app.js` | Alur tes, timer, penilaian, kurva, sertifikat, unduhan PNG/PDF |

> Catatan: hasil tes ini adalah estimasi untuk latihan dan hiburan, bukan pengganti tes IQ terstandar oleh psikolog berlisensi.
