# DESIGN.md: Tut Tut Brum (nama kerja)

Arah visual game. Dibaca sebelum membuat UI. Disetujui: ya (v1, dipakai di `app/`).

## Design Read

Membaca ini sebagai: game sentuh untuk balita 2 tahun (dimainkan di tablet, didampingi orang tua), gaya potongan kertas yang hangat dan tebal, dial **ENERGY 3 / RHYTHM 2 / MOTION 3**.

- **ENERGY 3**: anak 2 tahun butuh bentuk besar, warna tegas, satu fokus yang jelas per layar.
- **RHYTHM 2**: tiap dunia punya komposisi sendiri (stasiun, halte, tempat cuci, terowongan), tapi pola kontrolnya konsisten supaya anak hafal.
- **MOTION 3**: gerak adalah hadiahnya. Tapi gerak **hanya muncul karena disentuh**, bukan animasi berulang terus. Idle: maksimal satu "goyangan petunjuk" pelan tiap beberapa detik di benda yang bisa dipencet, berhenti setelah anak menyentuh apa pun. Menghormati pengaturan kurangi gerakan.

## Palet

| Peran | Warna | Alasan |
|---|---|---|
| Latar (netral) | Krem kertas `#F4EBDD` | Hangat, tidak silau seperti putih, cocok dengan gaya kertas |
| Garis/teks (netral) | Biru tinta tua `#1F2A44` | Kontras tinggi untuk garis pinggir dan teks orang tua |
| Inti 1 | Merah bata `#C8442F` | Warna kereta. Merah paling mudah dikenali balita |
| Inti 2 | Kuning mustard `#E5A823` | Warna bis. Kuning = bis, jelas beda dari kereta |
| Inti 3 | Biru langit pudar `#8FB8D8` | Langit dan air. Latar dunia, tidak bersaing dengan kendaraan |
| Aksen | Hijau sinyal `#2E9E5B` | Hanya untuk momen "berhasil/jalan": lampu hijau, bis bersih, kereta keluar terowongan |

## Motif Identitas

**Rel kereta.** Rel menjadi jalur menu di layar utama, garis bawah tiap dunia, dan pengikat antar layar. Satu motif yang diulang sehingga game ini terasa "milik sendiri".

## Bentuk

- Potongan kertas: bentuk datar, garis pinggir biru tinta 4 sampai 6 px, sudut agak membulat (bukan pil), sedikit bayangan kertas di bawah benda yang bisa dipencet saja (penanda "ini bisa disentuh").
- Benda yang bisa dipencet selalu lebih besar dan lebih jenuh warnanya daripada latar.

## Tipografi

Hanya untuk area orang tua dan judul. Huruf bulat tebal yang mudah dibaca (kandidat: **Baloo 2**, disimpan lokal supaya jalan tanpa internet). Alasan: bentuknya ramah dan tebal, serasi dengan gaya kertas, tetap jelas di ukuran kecil untuk orang tua.

## Ikon

Digambar sendiri sesuai isi (lokomotif, bis, ember busa, terowongan, rumah, gembok). Tidak memakai pustaka ikon umum.

## Larangan Khusus Proyek

- Tidak meniru karakter kereta/bis dari kartun yang sudah ada (wajah di lokomotif dsb.). Kendaraan tanpa wajah, ekspresi muncul dari gerak dan suara.
- Tidak ada skor, bintang, koin, atau hadiah yang membuat ketagihan.
- Tidak ada kedip lebih dari 3 kali per detik.
