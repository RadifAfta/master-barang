# Master Barang App

Aplikasi manajemen inventaris barang berbasis Next.js.

## Fitur
- Manajemen master barang, kategori barang, dan stok barang
- Filter, sorting, dan pagination data
- Database MySQL (lihat `src/database/schema.sql`)

## Instalasi & Setup

### 1. Clone Repository
```bash
git clone <url-repo>
cd master-barang-app
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Database
- Pastikan MySQL sudah terinstall.
- Import file `src/database/schema.sql` ke MySQL Anda:
  ```bash
  mysql -u <user> -p < src/database/schema.sql
  ```
- Ubah konfigurasi koneksi database di `src/lib/db.js` sesuai setting MySQL Anda.

### 4. Jalankan Development Server
```bash
npm run dev
```
Akses aplikasi di [http://localhost:3000](http://localhost:3000)

### 5. Konfigurasi Lain
- Untuk konfigurasi linting, lihat `eslint.config.mjs`.
- Untuk konfigurasi PostCSS, lihat `postcss.config.mjs`.

## Struktur Folder
- `src/app/` : Halaman utama dan API routes
- `src/components/` : Komponen UI
- `src/database/` : Skema database
- `src/lib/` : Koneksi database

## Catatan
- Pastikan environment Node.js dan MySQL sudah siap.
- Jika ada error koneksi database, cek setting di `src/lib/db.js`.