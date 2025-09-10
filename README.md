# 🇲🇾 Sistem Pemarkahan Pakaian Merdeka 2025

Sistem pemarkahan digital yang direka khas untuk pertandingan pakaian bertemakan kemerdekaan Malaysia 2025. Sistem ini menampilkan antara muka yang cantik dengan tema patriotik Malaysia dan pengalaman pengguna yang dipertingkatkan.

## ✨ Ciri-ciri Utama

### 🎨 Reka Bentuk & UX
- **Tema Patriotik Malaysia**: Menggunakan warna bendera Malaysia (merah, biru, kuning, putih)
- **Animasi Smooth**: Peralihan yang lancar menggunakan Framer Motion
- **Responsive Design**: Berfungsi dengan baik di desktop dan mobile
- **Icons Cantik**: Menggunakan Lucide React icons untuk visual yang menarik

### 👥 Sistem Peranan
- **Admin Panel**: 
  - Login dengan username (`admin`) dan password (`merdeka2025`)
  - Muat turun semua keputusan dalam format CSV/JSON
  - Reset semua markah dari semua juri
  - Lihat ranking gabungan (purata semua juri)
  - Dashboard dengan statistik lengkap

- **Panel Juri**:
  - Login hanya dengan nama (tanpa password)
  - Antara muka pemarkahan yang intuitif dengan slider dan input
  - Progress bar untuk menjejak kemajuan
  - Navigasi mudah antara peserta
  - Lihat ranking sebelum menghantar

### 📊 Sistem Pemarkahan
- **4 Kriteria Penilaian**:
  1. **Kreativiti & Keaslian** (50%)
  2. **Kesesuaian Tema Merdeka** (20%)
  3. **Persembahan & Gaya** (20%)
  4. **Kekemasan & Kemasan** (10%)

- **13 Peserta** dari pelbagai blok
- Markah disimpan mengikut juri
- Pengiraan automatik dengan pemberat
- Ranking real-time

## 🚀 Cara Menggunakan

### Persediaan
```bash
# Install dependencies
npm install

# Jalankan development server
npm run dev

# Build untuk production
npm run build
```

### Login
1. **Admin**: 
   - Username: `admin`
   - Password: `merdeka2025`

2. **Juri**: 
   - Masukkan nama sahaja (tanpa password)

### Pemarkahan (Juri)
1. Login sebagai juri dengan nama anda
2. Beri markah untuk setiap kriteria (0-100)
3. Gunakan slider atau input number
4. Navigate menggunakan butang "Sebelum/Seterusnya"
5. Lihat ranking akhir sebelum menghantar
6. Klik "Hantar Markah" untuk menyelesaikan

### Pengurusan (Admin)
1. Login sebagai admin
2. Lihat dashboard dengan statistik
3. Muat turun keputusan dalam format CSV/JSON
4. Reset semua markah jika diperlukan
5. Lihat ranking gabungan semua juri

## 🛠 Teknologi

- **React 18** - Frontend framework
- **Vite** - Build tool yang pantas
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Animation library
- **Lucide React** - Beautiful icons

## 📱 Features Enhanced

### Improved UX
- **Visual Feedback**: Slider dengan gradient warna, badge status
- **Progress Tracking**: Bar kemajuan dan status completion
- **Better Navigation**: Dropdown selector, keyboard shortcuts
- **Responsive Cards**: Layout yang adaptive untuk semua skrin

### Malaysian Theme
- **Flag Colors**: Merah, biru, kuning sebagai warna utama
- **Patriotic Elements**: Crown, trophy, flag icons
- **Cultural Touch**: Bahasa Malaysia interface
- **Professional Look**: Clean, modern design dengan tema Malaysia

### Data Management
- **Export Options**: CSV dan JSON format
- **Backup Friendly**: Data structure yang mudah di-backup
- **Reset Function**: Dengan confirmation dialog
- **Real-time Updates**: Markah dikemas kini secara real-time

## 📄 Struktur Data

```javascript
// Format data markah
markah = {
  "Nama Juri 1": {
    pesertaId: {
      kreativiti: 85,
      tema: 90,
      gaya: 75,
      kemasan: 80
    }
  },
  "Nama Juri 2": { ... }
}
```

## 🎯 Cara Deployment

1. Build project: `npm run build`
2. Upload folder `dist` ke web server
3. Pastikan server support SPA routing
4. Access melalui web browser

## 🔧 Customization

### Tukar Peserta
Edit array `PESERTA` dalam `src/App.jsx`:
```javascript
const PESERTA = [
  { id: 1, blok: 'Nama Blok', nama: 'Nama Peserta', status: 'Belum dinilai' },
  // tambah peserta lain...
];
```

### Tukar Kriteria
Edit array `KRITERIA` untuk mengubah kriteria penilaian:
```javascript
const KRITERIA = [
  { 
    key: 'kriteria1', 
    label: 'Nama Kriteria', 
    berat: 0.25, 
    icon: Icon,
    description: 'Penerangan kriteria'
  },
  // tambah kriteria lain...
];
```

### Tukar Login Admin
Edit object `ADMIN`:
```javascript
const ADMIN = { nama: 'admin', katalaluan: 'password_baru' };
```

## 🎨 Color Scheme

- **Primary Red**: `#CC0000` (Merah Malaysia)
- **Primary Blue**: `#010066` (Biru Malaysia)  
- **Accent Yellow**: `#FFD700` (Kuning Malaysia)
- **Clean White**: `#FFFFFF`

---

**Dibuat dengan ❤️ untuk Malaysia** 🇲🇾

*Selamat Hari Merdeka! 🎉*
