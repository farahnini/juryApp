# 🇲🇾 Sistem Pemarkahan Pakaian Merdeka 2025

Sistem pemarkahan digital yang direka khas untuk pertandingan pakaian bertemakan kemerdekaan Malaysia 2025. Sistem ini menampilkan antara muka yang cantik dengan tema patriotik Malaysia dan pengalaman pengguna yang dipertingkatkan.

## ✨ Ciri-ciri Utama

### 🎨 Reka Bentuk & UX
- **Tema Patriotik Malaysia**: Menggunakan warna bendera Malaysia (merah, biru, kuning, putih)
- **Animasi Smooth**: Peralihan yang lancar menggunakan Framer Motion
- **Responsive Design**: Berfungsi dengan baik di desktop dan mobile
- **Icons Cantik**: Menggunakan Lucide React icons untuk visual yang menarik
````markdown
# 🇲🇾 Sistem Pemarkahan Pakaian Merdeka 2025

Ringkasan singkat: aplikasi React untuk juri menilai peserta pertandingan berpakaian patriotik. UI responsif, animasi halus dan eksport CSV tersedia.

## Quick start

1. Pasang dependencies dan jalankan dev server:

```powershell
npm install
npm run dev
```

2. Build untuk production:

```powershell
npm run build
```

Catatan penting: jika `src/firebase.js` tiada (dihapus), aplikasi masih boleh berfungsi menggunakan localStorage — tetapi penyimpanan ke cloud / real-time tidak akan berfungsi. Jika anda perlukan cloud, buat semula `src/firebase.js` yang menginisialisasi Firebase dan mengeksport `app`, `saveJuryMark`, `getAllJuryMarks`.

## Cara penggunaan (ringkas)

- Admin: login dengan username `admin` dan password `merdeka2025`.
- Juri: masukkan nama sahaja dan mula menilai.
- Lengkapkan markah untuk semua peserta (progress bar akan jadi 100%).
- Tekan "Hantar Markah" → muncul modal pengesahan → pilih "Hantar Sekarang".
- Selepas hantar, anda akan terus dibawa ke skrin "Markah Berjaya Dihantar!" bersama konfetti dan di bawahnya terus dipaparkan Ranking Gabungan (boleh buka/tutup).

## Perilaku Submit & Reset

- Submit: setelah mengesahkan hantar, markah akan ditandakan sebagai dikirim (disabled untuk edit) dan anda melihat skrin konfirmasi + ranking gabungan segera — tiada butang "Lihat Ranking" tambahan.
- Reset: butang "Reset Semua" di panel admin membuka modal pengesahan yang lebih mesra; hanya selepas anda pilih "Reset Sekarang" data tempatan (dan percubaan padam di Firestore) akan berlaku.

## Admin features

- Muat turun semua markah (CSV)
- Muat turun ranking gabungan (CSV)
- Muat turun ranking mengikut juri (CSV)
- Reset semua markah (modal pengesahan)

## Struktur data ringkas

Markah disimpan per juri seperti berikut:

```javascript
// contoh
markah = {
  "Cikgu Ahmad": {
    1: { kreativiti: 85, tema: 90, gaya: 75, kemasan: 80 },
    2: { ... }
  }
}
```

## Customize

- Tukar peserta: edit `PESERTA` di `src/App.jsx`.
- Tukar kriteria & berat: edit `KRITERIA` di `src/App.jsx`.
- Tukar kata laluan admin: edit `ADMIN` object di `src/App.jsx`.

## Troubleshooting

- Dev server gagal jalan (exit code 1): buka terminal, lihat output `npm run dev` (console) — biasanya disebabkan oleh sintaks/failed import; jalankan `npx kill-port 3000` dan ulang `npm run dev`.
- Jika anda padam `src/firebase.js` dan mahu cloud, saya boleh bantu buatkan `src/firebase.js` minimal. Tanpa fail ini, semua penyimpanan akan ke `localStorage` sahaja.

## Nota keselamatan & operasi

- Pastikan anda tidak berkongsi kredensial produksi. Admin password sekarang hanya untuk demo.
- Reset memang memadam data — gunakan dengan berhati-hati.

---

Dibuat dengan ❤️ untuk Malaysia 🇲🇾

````
- **Progress Tracking**: Bar kemajuan dan status completion
