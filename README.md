# Tasik Kurir • Mang Dadang

Prototipe 3D offline. Pilih **Misi kurir** untuk berangkat dari Stasiun Tasikmalaya. Tahan GAS (W), lalu REM (S) di lingkaran kuning. Tekan Ngobrol (spasi) setelah berhenti. Tiga tujuan sepanjang 1,39 km menggunakan kemudi otomatis. Uang hanya skor permainan. Dalam mode peta, geser, cubit atau pilih kamera angkot 01–05 dan Pos Polisi.

## Build

Gunakan Python 3.12 dengan numpy, shapely 2.2 dan mapbox-earcut 2.1.

    python -m pip install numpy shapely==2.2.0 mapbox-earcut==2.1.0
    python build.py
    python pack.py

Buka Tasik-Kurir.html di Chrome modern dengan WebGL2. Sumber HTML/JS ada di game.html dan game.js. Godot 4.8 dapat membuka Tasik/project.godot sesudah build untuk menyunting peta statis Pusat.glb. Misi, tokoh dan kendaraan berjalan dalam versi WebGL.

Android menggunakan WebView sistem mutakhir tanpa izin internet. Gunakan JDK 21, Android SDK 36, Build Tools 35.0.0 dan bundletool 1.18.2. Isi variabel lingkungan SDK_JAR, BT, BUNDLE dan KS dengan lokasi absolut android.jar, direktori build tools, bundletool-all.jar dan keystore PKCS12 dengan alias upload. Masukkan KS_PASS melalui pengelola rahasia lokal. Jalankan bash android/build.sh dalam checkout bersih. Jangan unggah kunci. Perbarui versionCode untuk setiap rilis.

## Geometri dan sumber

Kotak 2 km × 2 km dalam proyeksi azimuthal equidistant berpusat pada 7.326° LS, 108.2206° BT, elipsoid WGS84. X timur, Z selatan, Y atas. Satu unit satu meter. Tinggi, atap, lebar jalan tanpa ukuran, pepohonan dan karakter merupakan interpretasi artistik. Permukaan datar. Data dapat mengandung duplikat, area kosong dan kesalahan posisi. Kendaraan mengikuti lintasan berulang. Lihat bagian senggolan ringan untuk perilaku saat berkendara. Bukan alat navigasi.

- [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Basis data turunan tersedia di map.json.gz dengan lisensi ODbL, dalam urutan bangunan, garis jalan/air/rel, area. Setiap elemen terakhir pada baris adalah geometri WKB hex dalam meter lokal. Rute di Tasik/Data/rute.json juga memakai ODbL.
- [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints), Indonesia 310013021, CDLA Permissive 2.0 di Tasik/Data/License.txt. Tapak tambahan ditandai src MS.
- Three.js r160, lisensi MIT terlampir dalam MIT.
- [Referensi historis trayek](https://ombusfeunsil.blogspot.com/2017/07/info-jalur-angkot-kota-tasikmalaya.html). Warna 05 putih dan oranye. [Pos Polisi Taman Kota](https://www.koranmandala.com/daerah/175629/pemusnahan-miras-dan-knalpot-brong-di-tasikmalaya-dinilai-hanya-gimik-seremonial/) diperkirakan di koridor HZ Mustofa. Titik dan desain pos belum diukur di lapangan. Petugas fiktif.

## Versi 0.2.0

Pemandangan 3D memakai cahaya matahari, bayangan, kubah berusuk, selasar, pohon dengan tekstur daun, lampu jalan serta angkot dengan detail bodi. Bangunan, taman, siluet bukit dan identitas kendaraan merupakan ilustrasi. Efek visual dan dedaunan diimplementasikan di WebGL. Mode 2D dapat dipilih dengan fragmen #ringan dan aktif saat WebGL tidak tersedia. Gunakan WebView modern dengan dukungan DecompressionStream untuk paket offline. Versi Android memakai versionCode 2.

## Pratinjau web 0.3

Pilih **Hubungi warga** pada peta untuk menelepon Teh Nining, Kang Asep atau Bi Euis. Tekan **Ngobrol** saat berhenti di lokasi misi. Ada 15 klip suara sintetis berbahasa Sunda dengan teks Indonesia dan pilihan dialog tertulis. Bonus titipan nasi maksimal Rp5.000, sedangkan titipan benang tetap Rp5.000. Potret dan tekstur pertokoan adalah ilustrasi sintetis. Model suara privat tidak disertakan.

Pilih **Seluruh peta** untuk melihat penanda tempat. Jalankan `python verify_routes.py` setelah build untuk memeriksa sambungan 51 segmen sepanjang 1.386,64 m dengan data jalan yang sama. Pengujian ini tidak memeriksa arah lalu lintas atau ketentuan kendaraan di lapangan. Cihideung ditampilkan sebagai area pedestrian. Rute berakhir di simpang HZ.

Tampilan toko di Cihideung mengisi celah pada peta secara ilustratif tanpa mengubah tapak sumber. Posisi pos polisi, atap, elevasi, ukuran dan warna setiap ruko masih perlu survei. Tidak ada citra panorama Google di dalam game. Pengamatan visual Januari 2025 melalui Street View belum memverifikasi kondisi saat ini. Referensi lain meliputi [Masjid Agung menurut Kemenag](https://simbi.kemenag.go.id/artikel/menikmati-megahnya-masjid-agung-di-kota-santri-tasikmalaya) dan [penerangan Cihideung Oktober 2026](https://radartasik.id/2026/10/26/pembenahan-kawasan-pedestrian-cihideung-jangan-sebatas-penerangan-penutup-saluran-air-perbaiki-juga/).

## Pratinjau web 0.4

- Buka garasi.html untuk memutar skutik dengan atau tanpa Mang Dadang. Model ini interpretasi visual dari foto pemain. Tas kurir ditempatkan di punggung supaya bodi belakang tampak.
- Saat misi, gunakan ◀ ▶ atau A/D untuk berbelok manual, W/S untuk gas dan rem. Indikator jarak manual adalah garis lurus. **Kembali ke rute** memulihkan posisi terakhir saat kemudi otomatis. Jalan yang bisa dilalui dibatasi oleh koridor data jalan. Cihideung khusus pejalan kaki.
- Berhenti kurang dari 8 m dari pejalan kaki, pilih **Sapa** untuk dialog teks Sunda. Suara tersedia bagi tiga tokoh misi. Jumlah warga dan kendaraan bergantung pada profil perangkat. Kendaraan mengikuti lintasan berulang, memperlambat di antrean dan lampu merah.
- Pilih APILL Taman Kota atau APILL Alun-Alun dari menu peta. Data simpang di signals.json mencatat ID node OpenStreetMap, X dan Z meter, flag hijau terus, serta orientasi dan lebar pendekat. ODbL 1.0. Tiga simpang bersiklus dan tiga titik hijau terus mengikuti penandaan dalam ekstrak. Waktu fase, posisi tiang, rambu dan marka adalah simulasi.
- Tambahan 2.078 tapak dari [Google Research Open Buildings v3](https://sites.research.google/open-buildings/) tile 2e7, pilihan lisensi [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). tapak.gz berisi pasangan nilai keyakinan dan WKB hex pada proyeksi proyek. Ambang umum 0,781 dan 0,68 dekat Cihideung dan HZ. Beberapa poligon dipangkas di tepi jalan dan bangunan lama. Hasil deteksi otomatis dapat salah, hilang, atau sudah berubah. Deretan ruko sintetis versi 0.3 telah diganti. Tekstur, arah pintu dan tinggi bangunan tetap ilustratif.
- Setelah build, jalankan python verify_routes.py dan python smoke.py. Tes kedua memerlukan Playwright Python dan Chromium. Variabel CHROMIUM opsional menunjuk lokasi peramban. Tes menjalankan waktu simulasi dipercepat di mode 2D.

## Senggolan ringan di game.html

- Skutik melambat dan bergoyang sebentar saat menyerempet kendaraan. Jika terhalang tepat di depan, skutik berhenti. Saat skutik menabrak kendaraan dari depan atau secara serong pada kecepatan minimal 14,4 km/jam atau menghantam tembok cukup keras, Mang Dadang jatuh, bangun, lalu naik kembali secara otomatis dalam 2,85 detik. Mundur atau belok ke ruang kosong untuk melanjutkan perjalanan. Panel info menampilkan **Paket goyang**. Tahan GAS untuk memulihkan laju, lepas GAS atau tekan REM untuk membatalkan pemulihan. Pemain bisa membelok atau mundur tanpa menyalakan ulang mesin.
- Warga yang didekati terlalu cepat bisa kaget dan bergeser sepanjang lintasan trotoar. Bila tetap tersentuh, motor melambat. Berhenti dalam jarak kurang dari 8 m untuk menyapa warga yang bisa diajak bicara.
- Kontak terus-menerus dengan objek yang sama dihitung sekali. Ada jeda 1,25 detik antarsenggolan. Selama membawa nasi, bonus berkurang Rp250 per senggolan hingga total Rp1.000. Titipan tetap bisa diserahkan.
- Parameter ada di `impact35` pada `game.js`. Jalankan `python smoke_collision.py` dengan Playwright dan Chromium untuk menguji berkas web lokal pada profil HP landscape dan desktop. Tes ini memakai WebGL 2 pada keduanya. Keterangan kemudi otomatis dan mode 2D di pratinjau lama tidak berlaku untuk `game.html` saat ini.
