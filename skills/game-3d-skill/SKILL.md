---
name: game-3d-skill
description: "Buat, modifikasi, dan uji game 3D interaktif di browser dengan Three.js. Gunakan untuk gameplay, kamera, fisika, level, kontrol, HUD, dan ekspor HTML offline. Includes Sunbreak, a playable flight game template for air racing, supply drops and precision landings. For browser games, not static 3D renders."
---

# Game 3D Skill

Mulai dari tindakan yang membuat permainan menarik. Di game balap, pemain memilih kapan mengerem sebelum tikungan. Di game platform, pemain membaca jarak lompatan dari bayangan. Di Sunbreak, pemain memperkirakan seberapa jauh peti akan melayang sebelum melepasnya.

## Tentukan alur kerja

- **Game yang sudah ada.** Baca titik masuk, pemetaan kontrol, siklus simulasi dan perintah uji di proyek pengguna. Kerjakan perubahan di sana memakai teknologi yang sudah dipilih. Pertahankan bagian yang masih berfungsi.
- **Game baru.** Sesuaikan prinsip di bawah dengan genre, gaya visual dan perangkat yang diminta. Untuk game pesawat, lihat bagian Sunbreak. Untuk genre lain, bangun adegan dan mekanika sesuai permintaan tanpa membawa menu, model pesawat, atau aturan misi Sunbreak.
- **Karya dari nol.** Jika pengguna atau kompetisi meminta karya baru tanpa pemakaian ulang, gunakan panduan desain saja. Periksa ketentuan proyek sebelum membawa kode, model atau aset dari template.

## Bangun satu putaran yang bisa dimainkan

1. Wujudkan satu tantangan utuh dengan posisi awal yang terbaca, tujuan, masukan pemain, umpan balik, hasil dan cara mencoba lagi. Untuk dunia terbuka, pilih aktivitas inti yang bisa diulang. Mainkan bagian ini sebelum memperluas level.
2. Tentukan satuan ruang, arah depan model dan skala karakter. Pisahkan simulasi dari render. Untuk gerak cepat, gunakan langkah waktu tetap dan periksa lintasan antara posisi lama dan baru. Uji perubahan kecepatan bingkai, kehilangan fokus tab, dan pengosongan tombol saat jeda.
3. Tempatkan kamera agar pemain bisa membaca tindakan berikutnya. Di game balap, sisakan pandangan ke tikungan. Di platformer, perlihatkan permukaan tujuan selama lompatan. Uji oklusi di dekat dinding dan saat berputar cepat. Cocokkan batas tabrakan dengan bentuk yang tampak.
4. Susun latar depan, medan dan horizon dengan kontras berbeda. Selaraskan sumber cahaya dengan bayangan. Gunakan animasi dari kecepatan dan kontak fisik. Kelompokkan objek berulang dengan instancing atau geometri gabungan. Batasi resolusi render pada layar dengan rasio piksel tinggi.
5. Kaitkan efek, suara, dan skor ke peristiwa simulasi yang sama. Buka audio setelah interaksi pertama. Sesuaikan masukan untuk perangkat target dan berikan cara belajar langsung di game. Pastikan kontrol yang ditampilkan benar-benar berfungsi.
6. Mainkan jalur sukses, kegagalan dan mulai ulang dengan kontrol pemain. Uji beberapa ukuran layar, periksa tangkapan layar dan kesalahan konsol. Untuk ekspor offline, buka hasil melalui `file://` tanpa jaringan dan periksa semua aset termasuk font dan audio. Serahkan tautan game, sumber, kontrol awal, hasil uji dan keterbatasan. Publikasikan hanya bila diminta.

## Sunbreak sebagai contoh dan template siap pakai

- Untuk membuat proyek pesawat Three.js baru, jalankan perintah berikut dari direktori induk yang dipilih pengguna. Ganti nilai `SKILL` dengan direktori yang memuat berkas ini jika lokasi instalasinya berbeda. Nama folder tujuan harus baru. Judul opsional, tanpa judul hasilnya Sunbreak.

```sh
SKILL="${CODEX_HOME:-$HOME/.codex}/skills/game-3d-skill"
node "$SKILL/scripts/create.mjs" "./Selat Biru" "Selat Biru"
cd "./Selat Biru"
npm test
```

- Untuk modifikasi besar, baca [peta kode dan mekanika](references/flight-design.md) sesuai bagian yang diubah. Edit salinan proyek. Simpan sumber skill tetap bersih.

### Rancang pengalaman terbang

1. Atur `game/config.js` untuk judul, subjudul, nama misi, corak pesawat, koordinat cincin dan lokasi pengiriman. Untuk dunia baru, ubah juga bentang alam, bangunan, cahaya, dan ilustrasi menu agar sesuai dengan tema. Beri tiap misi keputusan pemain yang khas. Pertahankan bagian lain bila pengguna hanya meminta perubahan kecil.
2. Siapkan penerbangan pertama agar pemain dapat membaca arah dan tujuan sejak lepas dari menu. Posisikan pesawat sedikit di bawah pusat layar. Gunakan penanda aktif yang kontras, petunjuk saat sasaran di belakang, dan penanda berikutnya yang lebih redup. Jaga cakrawala dan jalur masuk tetap terlihat saat berbelok.
3. Sinkronkan aturan keberhasilan, penanda 3D, bantuan kontrol, suara, dan skor. Beri umpan balik yang menjelaskan tindakan berikutnya ketika gagal. Periksa ulang posisi awal, waktu reaksi, cadangan bahan bakar, serta batas skor saat mengubah rute.
4. Gunakan kontrol dan bahasa pilihan pengguna. Template awal memakai keyboard dan mouse di desktop. Untuk layar sentuh, sediakan juga aksi khusus misi, pengatur tenaga, rem, dan jeda yang bisa dijangkau tanpa keyboard.

### Ekspor dan uji template

Gunakan Node.js 22.7+ atau 24 dan npm. Untuk melihat sumber tanpa instalasi, jalankan `python3 -m http.server 8000 --bind 127.0.0.1 --directory game` di direktori proyek lalu buka `http://127.0.0.1:8000`. Hentikan server uji setelah selesai.

```sh
npm test
npm ci --prefer-offline --no-audit --no-fund --ignore-scripts
npm run build
npm run test:browser
```

- `npm test` menerbangkan pesawat dengan input simulasi melewati tiga misi dan menguji jatuh serta mulai ulang. Sesuaikan skenario di `tools/check-flight.mjs` dengan desain baru. Buktikan misi dapat ditamatkan tanpa memindahkan pesawat langsung ke sasaran atau mengubah skor saat uji.
- `npm ci` diperlukan sekali di proyek baru untuk alat ekspor dan uji browser. Jika semua paket sudah ada di cache, ganti `--prefer-offline` dengan `--offline` agar instalasi tidak memakai jaringan. `npm run build` membuat `dist/index.html` mandiri. Pertahankan `LICENSE` dan pemberitahuan di `game/vendor/`. Jika menambah aset, pastikan aset dan lisensinya ikut tercakup dalam ekspor.
- Uji browser membuka HTML melalui `file://` di Chrome tanpa jaringan. Untuk Chromium lain, atur `CHROME_PATH` ke berkas eksekusinya. Uji ini memeriksa peluncuran serta navigasi. Tinjau gambar menu dan misi di `dist/`, periksa keterbacaan pada ukuran kecil lalu mainkan mekanika yang diubah. Ulangi ekspor dan uji sesudah perbaikan.
- Kontrol template awal memakai 1–3 untuk memilih, Enter untuk mulai, WASD untuk bergerak dan H untuk bantuan.
