# Tut Tut Brum

Game sentuh kereta dan bis untuk balita 2 tahun. Tanpa iklan, tanpa akun, bisa dimainkan tanpa internet setelah dibuka sekali.

- Brief: [`docs/BRIEF.md`](docs/BRIEF.md)
- Arah visual: [`DESIGN.md`](DESIGN.md)
- Game: folder [`app/`](app/) (HTML + JavaScript biasa, tanpa proses build)

## Isi game
Rel utama dengan 5 tujuan: Stasiun Kereta, Halte Bis, Terowongan Cilukba, Cuci Bis, dan Kota Bunyi (edukasi suara + tebak bunyi). Saat batas waktu main habis, kereta masuk depo dan "bobo".

## Menjalankan di komputer
```
cd app
python3 -m http.server 8000
```
Lalu buka http://localhost:8000

## Pintu orang tua
Tahan ikon gembok di pojok kanan atas selama 3 detik: atur batas waktu main (bawaan 15 menit), suara, volume, atau tidurkan kereta sekarang.

## Suara
Narasi: ElevenLabs, suara "Indah - Clear and Nurturing", file di `app/audio/`. Bunyi kendaraan dibuat langsung oleh kode (Web Audio), jadi bebas hak cipta.
