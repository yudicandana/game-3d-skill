# Peta kode dan mekanika Sunbreak

Semua nama modul di bawah berada di `game/` pada salinan proyek. Angka yang disebutkan berlaku untuk rancangan awal dan dapat disesuaikan.

## Rute, kendali, dan skor

- `config.js` menampung `course` berupa titik [x,y,z] dalam meter dan `dropSites` berupa [x,z]. Tanah menentukan tinggi lokasi suplai. Koordinat +Y mengarah ke atas. Sudut arah nol menunjuk ke −Z, putaran ke kanan menuju +X. Gunakan radian dan m/s di simulasi. Instrumen menampilkan km/jam.
- `main.js` mengambil masukan, menjalankan `Flight.step` pada 120 Hz, dan menggambar sekali per bingkai. Pertahankan pembatas selisih waktu, pengosongan input saat jeda, serta penghentian saat tab tersembunyi. Jika kontrol berubah, perbarui `hud.js` dan bantuan. Aktifkan audio setelah interaksi pemain.
- `flight.js` memisahkan arah gerak dari sudut hidung. `fly` mengaitkan belokan, tenaga, laju, stall, dan posisi roda. Uji berbelok tajam dekat permukaan, kehilangan tenaga dan pemulihan. Ubah `saveId` bila aturan skor berubah sehingga rekor lama tetap terpisah.
- Untuk slalom, dua gerbang pertama segaris memberi waktu belajar. Pada 60 m/s, jarak 300 m hanya memberi waktu sekitar lima detik. Hitung potongan lintasan dengan bidang gerbang agar pesawat cepat tetap terdeteksi. Coba meleset, kembali, dan melintas dari arah sebaliknya. Periksa ruang bagi sayap pada bagian dalam belokan.
- Untuk pengiriman, `prediction`, `drop`, dan animasi memakai lintasan `parcel` yang sama. Perbarui semuanya jika menambah angin. Uji batas jarak 100 m, bonus presisi 35 m, kesempatan mengulang, dan bahan bakar tersisa. Pertahankan beberapa detik untuk melihat parasut terakhir.
- Untuk pendaratan, periksa roda, jarak sumbu, arah, sudut miring, laju turun dan kecepatan di `contact`. Kemenangan baru terjadi setelah berhenti di `rollout`. Pada rute bawaan, turunkan roda dengan G segera setelah mulai, pertahankan tenaga 48%, angkat hidung sebentar dengan W menjelang kontak, lalu tahan Space. Coba juga mendarat dengan roda terlipat.
- Saat menambah jenis misi, telusuri `mission`, `%3`, `Digit3` dan array di `main.js`, `flight.js`, `hud.js`, `markers.js`, `instruments.js` dan alat uji. Selaraskan pilihan menu, rotasi misi, cahaya, panduan, kondisi selesai dan tabel medali. Mengubah jumlah titik rute saja tidak menambah jenis misi.

## Pesawat dan dunia

- `aircraft.js` menggambar corak pada tekstur kanvas, termasuk nomor 07 berbentuk jalur di `race`. `paintScheme` mengatur palet badan dan gradasi sayap. Pertahankan orientasi hidung −Z dan pivot permukaan kendali. Perubahan bentang sayap dan tinggi roda memerlukan penyesuaian uji benturan di `flight.js`.
- `chase.js` memakai peredam terpisah untuk arah, elevasi, kemiringan, dan jarak. Cocokkan sudut pandang kamera dengan konstanta `half` jika mengubah FOV. Periksa kamera saat berbelok, terbang dekat tanah, dan saat panel dibuka. Gunakan matriks kamera aktual untuk memproyeksikan sasaran.
- `terrain.js` menghasilkan medan dari fungsi `ground`. Setelah `basin` selesai, `heightAt` membaca segitiga yang tergambar. Buat lanskap sebelum membuat objek `Flight`. Satukan geometri statis yang berbagi material seperti `batch` dalam `settlements.js`. Pertahankan batas resolusi piksel di `main.js` untuk perangkat dengan DPI tinggi.
- Saat memindahkan tengara, cocokkan bentuk yang terlihat dengan `obstacle`. Cek pula pantulan jembatan dan mercusuar di `sky.js`. Untuk relokasi landasan, cari koordinat −2700 dan −3550 hingga ke `flight.js`, `settlements.js`, `terrain.js`, `landscape.js`, `markers.js` dan peta di `instruments.js`. Periksa garis pandang pada pendekatan terakhir.
- `sky.js` mengatur atmosfer dan air. Padukan warna kabut dengan cahaya di `main.js` dan warna medan di `terrain.js`. Perbarui gambar kecil `art` di `hud.js` agar sesuai. `effects.js` dan `sound.js` menanggapi peristiwa dari simulasi.

## Uji penerimaan

Uji simulasi memakai kendali yang mengikuti target untuk dua misi pertama dan waktu kendali khusus untuk pendaratan. Jika gagal setelah perubahan, periksa keluaran posisi, waktu, sisa bahan bakar dan peristiwa terakhir. Bedakan kesalahan pilot uji dari jalur yang mustahil. Kalibrasikan waktu dan medali dengan penerbangan yang benar-benar bisa dilakukan pemain.

Di Chrome, coba pula pengendalian dengan seret mouse, roda gulir, ganti kamera C, suara M, jeda P, dan ulang R. Periksa layar 800×600 dan layar lebar saat target melintas di balik instrumen. Jika mengubah skala peta, periksa penanda di luar layar, jalur pendaratan serta transisi setelah misi selesai.
