# Merancang horor orang pertama

Gunakan keputusan pemain sebagai sumber ketegangan. Di Siaran Terakhir, pemain perlu memandang sesuatu yang ingin dihindari. Senter bisa mengusir pengejar, tetapi menyalakannya juga membuat pemain lebih mudah terlihat. Angka di bawah adalah hasil penyetelan contoh ini. Sesuaikan dengan jarak pandang, kecepatan, dan perangkat game baru.

## Dari rasa aman ke tekanan

1. **Ajarkan rute saat aman.** Mulai di depan benda yang kelak harus ditemukan kembali. Pemutar pita tampil di menu, di ruang awal, dan saat penyetelan akhir. Beri setiap cabang tengara yang berbeda, seperti mikrofon, kardus arsip, dan pengeras suara. Gunakan teks dan bentuk bersama warna.
2. **Perlihatkan tanda sebelum bahaya.** Bayangan di persimpangan pertama tidak bisa menangkap pemain. Pita pertama memicu pengejaran dengan waktu untuk bereaksi. Selaraskan perubahan aturan ini dengan bunyi, petunjuk pendek, dan arah keluar yang terbaca.
3. **Beri ruang untuk menghindar.** Hubungkan lorong membentuk putaran. Periksa apakah pemain bisa mengitari meja awal, kembali lewat rute berbeda, dan memutus garis pandang di tikungan. Beri jeda setelah pengejar diusir. Saat muncul kembali, pilih lokasi bebas yang cukup jauh dan utamakan yang terlindung.
4. **Uji dengan rute yang sudah dihafal.** Saat perjalanan pulang menjadi terlalu mudah, kami menambahkan penyetelan radio. Tugas terakhir mengubah keterampilan yang diuji dari navigasi menjadi ketepatan. Tampilkan sasaran, umpan balik, dan sisa waktu dalam satu pandangan. Jika gagal di sini, ulangi dari alat itu dengan semua pita tetap terkumpul.

## Peta kode Siaran Terakhir

Semua jalur berikut relatif terhadap salinan proyek yang dibuat lewat `scripts/create.mjs --horror`.

| Perubahan | Berkas yang perlu diselaraskan |
| --- | --- |
| Denah, properti, rute patroli | `game/sim.js` menyimpan `plan`, `fixtures`, `spots` dan `patrol`. `game/world.js` menggambar dinding dan perabot. Periksa juga papan petunjuk dan dekorasi berkoordinat tetap, `Game.room`, serta `planView` di `game/ui.js`. |
| Identitas dan suasana | `game/title.js` melukis judul. Cocokkan dengan `index.html`, `ui.js`, `main.js`, label pada mesin di `deck.js`, dan poster di `world.js`. Tekstur dan geometri ada di `art.js`. |
| Pengejar, senter dan suara | `Game.tick`, `listen`, `spawn` dan `path` di `sim.js` menentukan perilaku. `listener.js` menggerakkan sosok, `view.js` mengatur kamera dan cahaya, `audio.js` mengubah jarak dan arah menjadi isyarat suara. |
| Penyetelan dan mulai ulang | `tune`, `dial` dan `transmit` di `sim.js`, `nudge` dan perpindahan mode di `main.js`, serta `radio` dan petunjuk dalam `ui.js`. Perubahan frekuensi juga perlu masuk ke tulisan pada benda, meter, dan pengujian. |

## Menyetel pengejar dan pencahayaan

- Gunakan batas tabrakan yang sama untuk gerak, rute, dan tes pandangan. Dalam contoh, satu petak berukuran 3 m. Jalur pencarian memakai jarak antar titik 0,75 m supaya makhluk bisa mengitari lemari. Periksa jalur dengan radius tubuh, terutama saat memotong sudut.
- Pisahkan penglihatan dari pendengaran. Langkah muncul dari jarak yang benar-benar ditempuh. Radius dengar untuk langkah pelan, berjalan dan berlari adalah 2,8 m, 7,5 m dan 23 m. Pengejar mengingat posisi terakhir yang didengar. Di balik dinding, hentikan pembaruan posisi sampai ada petunjuk baru. Saat ingatan kedaluwarsa, lanjutkan patroli.
- Saat senter menyala, jarak deteksi visual naik dari 6,4 m menjadi 14,2 m. Mengusir pengejar membutuhkan pandangan bebas, bidikan ke tubuh, dan jarak kurang dari 8,7 m selama sekitar satu detik. Tampilkan progres selama bidikan benar. Uji saat sorot terputus, saat daya habis, dan saat senter dimatikan untuk mengisi daya.
- Atur kontras agar siluet terbaca di ujung lorong dan label tetap jelas ketika disorot dari dekat. Periksa di layar kecil dengan senter mati. Letakkan gangguan visual di dunia 3D sehingga teks dan petunjuk tetap terbaca. Jaga peta dan tombol sentuh agar tidak menutupi sasaran.
- Gunakan posisi relatif pengejar terhadap arah kamera untuk mengatur panorama stereo. Beri padanan visual untuk tanda penting seperti suara langkah, bahaya dekat, dan daya senter. Sediakan pengatur suara dan beri tahu pemain jika ada kedipan, suara mendadak, atau adegan kejut.

## Uji perilaku yang bisa diamati

- `npm test` menjalankan simulasi 60 Hz. Bandingkan diam setelah mengambil pita dengan berbalik dan membidik. Periksa tabrakan, jumlah pita, daya, pengusiran, dan kedua hasil akhir.
- `npm run test:all` menjalankan simulasi, membangun HTML, lalu menguji hasilnya di Chrome. `qa/replay.mjs` mengatur waktu animasi dan mengirim input keyboard atau klik. Periksa kemenangan, skenario `loss`, `fear`, dan `failradio`. Saat denah atau kecepatan berubah, perbarui lintasan uji melalui input pemain.
- Uji perpindahan kontrol secara khusus. Lepaskan kunci penunjuk saat membuka peta atau alat penyetelan. Kosongkan tombol yang ditahan saat jeda. Tahan tombol sampai 93,7 FM, lalu lepaskan selama 1,45 detik sebelum 18 detik berlalu. Menahan tombol terus harus melewati sasaran. Periksa juga jalur gagal dan coba lagi.
- `qa/touch.mjs` menguji tuas, usapan, senter, peta, jeda, serta orientasi potret dan lanskap melalui emulasi Chrome. Tinjau gambar di `qa/`. Bedakan hasil emulasi dari uji pada ponsel fisik. Uji audio dan rasa kendali dalam permainan waktu nyata karena pengujian dengan jam simulasi tidak mengukur keduanya.
