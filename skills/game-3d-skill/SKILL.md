---
name: game-3d-skill
description: "Buat, modifikasi, dan uji game 3D browser dengan Three.js, kamera, fisika, kontrol, audio, dan ekspor HTML offline. Gunakan untuk game horor orang pertama, pengejaran, teka-teki, game pesawat, dan genre 3D lain. Includes playable first-person horror and flight examples, Siaran Terakhir and Sunbreak."
---

# Game 3D Skill

Mulai dari tindakan yang membuat permainan menarik. Di game balap, pemain memilih kapan mengerem sebelum tikungan. Di game platform, pemain membaca jarak lompatan dari bayangan. Di Siaran Terakhir, pemain memutuskan kapan harus berbalik dan menyorot pengejar. Di Sunbreak, pemain memperkirakan seberapa jauh peti akan melayang sebelum melepasnya.

## Tentukan alur kerja

- **Game yang sudah ada.** Baca titik masuk, pemetaan kontrol, siklus simulasi dan perintah uji di proyek pengguna. Kerjakan perubahan di sana memakai teknologi yang sudah dipilih. Pertahankan bagian yang masih berfungsi.
- **Game baru.** Sesuaikan prinsip di bawah dengan genre, gaya visual dan perangkat yang diminta. Untuk horor orang pertama, gunakan [panduan horor](references/horror-design.md). Untuk penerbangan, gunakan [panduan terbang](references/flight-design.md). Pakai contoh yang cocok bila membantu. Bangun mekanika sesuai permintaan untuk genre lain.
- **Karya dari nol.** Jika pengguna atau kompetisi meminta karya baru tanpa pemakaian ulang, gunakan panduan desain saja. Periksa ketentuan proyek sebelum membawa kode, model atau aset dari template.

## Bangun satu putaran yang bisa dimainkan

1. Wujudkan satu tantangan utuh dengan posisi awal yang terbaca, tujuan, masukan pemain, umpan balik, hasil dan cara mencoba lagi. Untuk dunia terbuka, pilih aktivitas inti yang bisa diulang. Mainkan bagian ini sebelum memperluas level.
2. Tentukan satuan ruang, arah depan model dan skala karakter. Pisahkan simulasi dari render. Untuk gerak cepat, gunakan langkah waktu tetap dan periksa lintasan antara posisi lama dan baru. Uji perubahan kecepatan bingkai, kehilangan fokus tab, dan pengosongan tombol saat jeda.
3. Tempatkan kamera agar pemain bisa membaca tindakan berikutnya. Di game balap, sisakan pandangan ke tikungan. Di platformer, perlihatkan permukaan tujuan selama lompatan. Uji oklusi di dekat dinding dan saat berputar cepat. Cocokkan batas tabrakan dengan bentuk yang tampak.
4. Susun latar depan, medan dan horizon dengan kontras berbeda. Selaraskan sumber cahaya dengan bayangan. Gunakan animasi dari kecepatan dan kontak fisik. Kelompokkan objek berulang dengan instancing atau geometri gabungan. Batasi resolusi render pada layar dengan rasio piksel tinggi.
5. Kaitkan efek, suara, dan skor ke peristiwa simulasi yang sama. Buka audio setelah interaksi pertama. Sesuaikan masukan untuk perangkat target dan berikan cara belajar langsung di game. Pastikan kontrol yang ditampilkan benar-benar berfungsi.
6. Mainkan jalur sukses, kegagalan dan mulai ulang dengan kontrol pemain. Uji beberapa ukuran layar, periksa tangkapan layar dan kesalahan konsol. Untuk ekspor offline, buka hasil melalui `file://` tanpa jaringan dan periksa semua aset termasuk font dan audio. Serahkan tautan game, sumber, kontrol awal, hasil uji dan keterbatasan. Publikasikan hanya bila diminta.

## Memulai dari contoh yang bisa dimainkan

Jalankan hanya perintah untuk contoh pilihan. Gunakan Node.js 22.7+ dan npm. Arahkan `SKILL` ke direktori yang memuat berkas ini. Pilih folder tujuan baru di luar skill. Ubah salinannya agar contoh asli tetap utuh.

### Siaran Terakhir · horor orang pertama

```sh
SKILL="${CODEX_HOME:-$HOME/.codex}/skills/game-3d-skill"
node "$SKILL/scripts/create.mjs" --horror "./Radio Malam"
cd "./Radio Malam"
npm test
```

- Mulai dengan pilihan antara melangkah pelan, berlari, dan menyalakan senter. Ajarkan tanda bahaya sebelum pengejar benar-benar aktif. Jadikan jalur pulang bermakna lewat tantangan yang memakai benda yang sudah dikenal pemain.
- Baca [peta kode dan penyetelan horor](references/horror-design.md) saat mengubah denah, penglihatan dan pendengaran musuh, suasana, atau teka-teki. Pastikan denah, tabrakan, papan arah, serta rute uji tetap sesuai.
- Setelah memasang alat proyek sesuai bagian ekspor, jalankan `npm run test:all`. Perintah ini menjalankan simulasi, membuat `Siaran-Terakhir.html`, lalu menguji kemenangan, penangkapan, pengusiran pengejar, percobaan ulang dari radio, dan kontrol sentuh. Tinjau gambar di `qa/`. Kontrol dasar memakai WASD, mouse atau ← →, E untuk interaksi, F untuk senter dan M untuk peta.

### Sunbreak · penerbangan

Judul di akhir perintah bersifat opsional. Tanpa judul hasilnya Sunbreak.

```sh
SKILL="${CODEX_HOME:-$HOME/.codex}/skills/game-3d-skill"
node "$SKILL/scripts/create.mjs" "./Selat Biru" "Selat Biru"
cd "./Selat Biru"
npm test
```

1. Atur `game/config.js` untuk judul, subjudul, nama misi, corak pesawat, koordinat cincin dan lokasi pengiriman. Untuk dunia baru, ubah juga bentang alam, bangunan, cahaya, dan ilustrasi menu agar sesuai dengan tema. Beri tiap misi keputusan pemain yang khas. Pertahankan bagian lain bila pengguna hanya meminta perubahan kecil.
2. Siapkan penerbangan pertama agar pemain dapat membaca arah dan tujuan sejak lepas dari menu. Posisikan pesawat sedikit di bawah pusat layar. Gunakan penanda aktif yang kontras, petunjuk saat sasaran di belakang, dan penanda berikutnya yang lebih redup. Jaga cakrawala dan jalur masuk tetap terlihat saat berbelok.
3. Sinkronkan aturan keberhasilan, penanda 3D, bantuan kontrol, suara, dan skor. Beri umpan balik yang menjelaskan tindakan berikutnya ketika gagal. Periksa ulang posisi awal, waktu reaksi, cadangan bahan bakar, serta batas skor saat mengubah rute.
4. Gunakan kontrol dan bahasa pilihan pengguna. Template awal memakai keyboard dan mouse di desktop. Untuk layar sentuh, sediakan juga aksi khusus misi, pengatur tenaga, rem, dan jeda yang bisa dijangkau tanpa keyboard.

Setelah memasang alat proyek, gunakan `npm run build` dan `npm run test:browser`. Hasilnya ada di `dist/index.html` dan tangkapan layar di `dist/`. Simulasi `npm test` menjalankan tiga misi, jatuh dan mulai ulang. Sesuaikan `tools/check-flight.mjs` bila rute berubah. Kontrol awal memakai 1–3 untuk memilih, Enter untuk mulai, WASD untuk bergerak dan H untuk bantuan.

## Ekspor dan uji kedua contoh

- Jalankan `npm ci --prefer-offline --no-audit --no-fund --ignore-scripts` sekali di dalam proyek baru untuk memasang alat ekspor dan uji browser. Gunakan `--offline` bila semua paket sudah di cache. Simulasi `npm test` tidak memerlukan pemasangan paket.
- Untuk pratinjau lokal, jalankan `python3 -m http.server 8000 --bind 127.0.0.1 --directory game` dari proyek lalu buka `http://127.0.0.1:8000`. Hentikan server setelah selesai.
- `npm run build` membuat HTML mandiri. Pertahankan pemberitahuan lisensi di `game/vendor/` dan lisensi proyek bila tersedia. Pastikan aset baru dan lisensinya ikut diekspor.
- `npm run test:browser` membuka hasil melalui `file://` di Chrome tanpa jaringan. Atur `CHROME_PATH` bila memakai Chromium lain. Uji juga alur yang diubah secara langsung. Buktikan pemain dapat menang lewat kontrol normal tanpa memindahkan karakter ke sasaran atau menyetel status kemenangan.
