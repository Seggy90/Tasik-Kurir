# Kontribusi Tasik Kurir / Contributing

Tasik Kurir adalah game kurir 3D yang terinspirasi Kota Tasikmalaya, Indonesia. Pengembangan dipimpin oleh maintainer `Seggy90`. Kami menyambut laporan bug, usulan desain, catatan dari warga Tasikmalaya, dan bantuan pengembangan yang terkoordinasi.

## Cara memulai

1. Lihat [Issues](https://github.com/Seggy90/Tasik-Kurir/issues). Pilih satu tugas kecil, lalu tulis komentar apa yang ingin dikerjakan, agar tidak menduplikasi pekerjaan aktif.
2. Untuk laporan bug atau koreksi peta, cukup beri komentar di issue; tidak perlu akses tulis atau fork.
3. Sebelum memodifikasi/menyerahkan kode atau aset, hubungi maintainer melalui issue terkait untuk menyepakati lingkup, asal materi dan ketentuan hak kontribusi. Lisensi utama kode sedang ditinjau; repo public tidak memberikan izin komersial menyeluruh. Hak yang sudah diberikan oleh lisensi pihak ketiga tetap berlaku.
4. Setelah disepakati, gunakan fork atau branch yang diizinkan. Buat satu perubahan terfokus, lalu buka Pull Request ke `main`. Jangan minta akses admin dan jangan push langsung ke `main`.
5. Sertakan ringkasan, issue terkait, cara uji, hasil yang benar-benar diuji, serta screenshot sebelum/sesudah untuk perubahan visual.

## Menjalankan dan menguji

Lihat [README](README.md) untuk petunjuk setup dan build. Alur yang didokumentasikan: Python dengan dependensi yang tercantum, `python build.py`, lalu `python pack.py`; buka hasil `Tasik-Kurir.html` di browser WebGL2. Periksa entry point dan skrip terbaru di branch kerja. Jangan menyertakan hasil build besar atau kredensial. Jika ada, jalankan `python verify_routes.py` dan smoke test sesuai README; untuk perubahan rendering/controls, uji mode landscape HP dan desktop, misi, GPS, input, cuaca dan traffic. Laporkan perangkat/browser yang digunakan serta hal yang belum diuji.

## Prioritas dan batas perubahan

- Visual realistis: aspal, trotoar, ruko, kendaraan, pencahayaan, hujan dan malam.
- Ketepatan peta: posisi landmark, koneksi jalan, batas area, rambu dan lampu lalu lintas; bedakan fakta terverifikasi dari interpretasi visual.
- Gameplay: kontrol manual, misi kurir, kamera, NPC dan kendaraan; hindari regresi pada HUD, GPS, misi dan progres.
- Pertahankan struktur repo dan aset yang ada. Ajukan perubahan sekecil mungkin; jangan membuat game baru, menghapus aset, mengubah lisensi, membuat APK/AAB, memperkenalkan layanan berbayar atau mengubah publikasi tanpa persetujuan maintainer.
- Multiplayer dan akun online menunggu fondasi single-player stabil.

## Asal materi, hak, dan privasi

Sertakan sumber serta lisensi tiap aset yang diusulkan; utamakan model, suara, musik dan tekstur orisinal atau berlisensi jelas. Jangan memasukkan foto Street View sebagai tekstur, audio/musik tanpa hak, data pribadi, kredensial, file signing, materi kantor rahasia, atau model yang izin distribusinya belum jelas. Referensi visual boleh berupa tautan yang sah. Dokumentasikan atribusi [OpenStreetMap / ODbL](https://www.openstreetmap.org/copyright), sumber tapak bangunan dan lisensi Three.js yang sudah digunakan, sesuai README. Data peta atau materi pihak ketiga tidak diubah menjadi lisensi proyek.

Pemilik kontribusi tetap memiliki hak atas karya mereka sesuai hukum/lisensi yang berlaku. Untuk kontribusi kode/aset yang akan digunakan pada rilis resmi atau komersial, maintainer dan kontributor perlu menyepakati izin yang jelas secara terpisah sebelum merge. Dokumen panduan ini **bukan pemberian lisensi baru** dan tidak mengubah izin yang sudah berlaku pada materi pihak ketiga. Gunakan issue untuk mengajukan pertanyaan bila ragu.

## Standar kerja komunitas

Bersikap sopan, tidak melakukan spam, tidak merekrut melalui DM tanpa izin, dan tidak menjanjikan pembayaran atau bagian hadiah. Kontribusi sukarela tidak menjamin penerimaan PR, hadiah, gaji atau kepemilikan proyek. Laporkan bug keamanan tanpa mengunggah rahasia. Review dan penggabungan dilakukan oleh maintainer setelah pemeriksaan kualitas, asal materi dan pengujian.

Terima kasih telah membantu membuat Tasikmalaya lebih hidup di dalam game.
