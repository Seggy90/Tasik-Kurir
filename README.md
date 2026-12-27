# Tasik Kurir • Mang Dadang

Prototipe 3D offline. Pilih **Misi kurir** untuk berangkat dari Stasiun Tasikmalaya. Tahan GAS (W), lalu REM (S) di lingkaran kuning. Tekan Serahkan (spasi) setelah berhenti. Tiga tujuan sepanjang 1,39 km menggunakan kemudi otomatis. Uang hanya skor permainan. Dalam mode peta, geser, cubit atau pilih kamera angkot 01–05 dan Pos Polisi.

## Build

Gunakan Python 3.12 dengan numpy, shapely 2.2 dan mapbox-earcut 2.1.

    python -m pip install numpy shapely==2.2.0 mapbox-earcut==2.1.0
    python build.py
    python pack.py

Buka Tasik-Kurir.html di Chrome modern dengan WebGL2. Sumber HTML/JS ada di game.html dan game.js. Godot 4.8 dapat membuka Tasik/project.godot sesudah build untuk menyunting peta statis Pusat.glb. Misi, tokoh dan kendaraan berjalan dalam versi WebGL.

Android menggunakan WebView sistem mutakhir tanpa izin internet. Gunakan JDK 21, Android SDK 36, Build Tools 35.0.0 dan bundletool 1.18.2. Isi variabel lingkungan SDK_JAR, BT, BUNDLE dan KS dengan lokasi absolut android.jar, direktori build tools, bundletool-all.jar dan keystore PKCS12 dengan alias upload. Masukkan KS_PASS melalui pengelola rahasia lokal. Jalankan bash android/build.sh dalam checkout bersih. Jangan unggah kunci. Perbarui versionCode untuk setiap rilis.

## Geometri dan sumber

Kotak 2 km × 2 km dalam proyeksi azimuthal equidistant berpusat pada 7.326° LS, 108.2206° BT, elipsoid WGS84. X timur, Z selatan, Y atas. Satu unit satu meter. Tinggi, atap, lebar jalan tanpa ukuran, pepohonan dan karakter merupakan interpretasi artistik. Permukaan datar. Data dapat mengandung duplikat, area kosong dan kesalahan posisi. Kendaraan dekoratif berulang di ruas tertentu tanpa fisika tabrakan. Bukan alat navigasi.

- [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Basis data turunan tersedia di map.json.gz dengan lisensi ODbL, dalam urutan bangunan, garis jalan/air/rel, area. Setiap elemen terakhir pada baris adalah geometri WKB hex dalam meter lokal. Rute di Tasik/Data/rute.json juga memakai ODbL.
- [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints), Indonesia 310013021, CDLA Permissive 2.0 di Tasik/Data/License.txt. Tapak tambahan ditandai src MS.
- Three.js r160, lisensi MIT terlampir dalam MIT.
- [Referensi historis trayek](https://ombusfeunsil.blogspot.com/2017/07/info-jalur-angkot-kota-tasikmalaya.html). Warna 05 putih dan oranye. [Pos Polisi Taman Kota](https://www.koranmandala.com/daerah/175629/pemusnahan-miras-dan-knalpot-brong-di-tasikmalaya-dinilai-hanya-gimik-seremonial/) diperkirakan di koridor HZ Mustofa. Titik dan desain pos belum diukur di lapangan. Petugas fiktif.

## Versi 0.2.0

Pemandangan 3D memakai cahaya matahari, bayangan, kubah berusuk, selasar, pohon dengan tekstur daun, lampu jalan serta angkot dengan detail bodi. Bangunan, taman, siluet bukit dan identitas kendaraan merupakan ilustrasi. Efek visual dan dedaunan diimplementasikan di WebGL. Mode 2D dapat dipilih dengan fragmen #ringan dan aktif saat WebGL tidak tersedia. Gunakan WebView modern dengan dukungan DecompressionStream untuk paket offline. Versi Android memakai versionCode 2.
