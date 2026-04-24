# Panduan Setup Aplikasi Manajemen Barang Toko

Panduan lengkap step-by-step untuk setup dan menjalankan aplikasi.

## Persyaratan

- Node.js versi 16 atau lebih tinggi
- NPM atau Yarn
- Akun Supabase (gratis di supabase.com)

---

## Langkah 1: Setup Proyek React + Vite

### Instalasi Dependencies

```bash
# Pastikan Anda di folder project
cd /Users/mac/vite-project

# Install semua dependencies
npm install

# Install Supabase client
npm install @supabase/supabase-js
```

Setelah selesai, Anda akan melihat folder `node_modules/` dan file `package-lock.json`.

---

## Langkah 2: Konfigurasi Supabase

### Step A: Membuat Project di Supabase

1. Kunjungi https://supabase.com
2. Klik "Sign Up" atau login dengan akun GitHub
3. Klik "New project"
4. Isi nama project dan password (catat password ini!)
5. Pilih region terdekat (misal: Singapore)
6. Tunggu project dibuat (± 2 menit)

### Step B: Mendapatkan Credentials

1. Setelah project dibuat, masuk ke dashboard
2. Di sidebar kiri, klik "Settings" → "API"
3. Copy **Project URL** (VITE_SUPABASE_URL)
4. Copy **anon public key** (VITE_SUPABASE_ANON_KEY)

Contoh:
```
VITE_SUPABASE_URL: https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY: eyJhbGc...(string panjang)
```

### Step C: Membuat Tabel Database

1. Di dashboard Supabase, klik "SQL Editor" di sidebar
2. Klik "+ New query"
3. Paste SQL query berikut:

```sql
-- Create table barang
CREATE TABLE barang (
    id BIGSERIAL PRIMARY KEY,
    nama VARCHAR(255) NOT NULL,
    harga DECIMAL(12, 0) NOT NULL,
    stok INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Create index untuk performa
CREATE INDEX idx_barang_created_at ON barang(created_at DESC);
CREATE INDEX idx_barang_nama ON barang(nama);

-- Enable Row Level Security
ALTER TABLE barang ENABLE ROW LEVEL SECURITY;

-- Create policy untuk akses publik
CREATE POLICY "Allow public access" ON barang
    FOR ALL USING (true);
```

4. Klik tombol "Run" (atau Ctrl+Enter)
5. Jika berhasil, akan ada notifikasi "Database updated"

### Step D: Verifikasi Tabel

1. Di Supabase, buka "Table Editor"
2. Di sidebar, Anda harus melihat tabel "barang" dengan kolom:
   - id (bigint)
   - nama (text)
   - harga (numeric)
   - stok (integer)
   - created_at (timestamp)

Jika sudah terlihat, database setup selesai!

---

## Langkah 3: Konfigurasi Environment Variables

1. Di folder root project (`/Users/mac/vite-project/`), rename file `.env.local.example` menjadi `.env.local`:

```bash
# macOS/Linux
mv .env.local.example .env.local

# Atau buka manual file .env.local.example dan save as .env.local
```

2. Edit file `.env.local` dengan credentials dari Supabase:

```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

3. Save file

PENTING: File `.env.local` sudah di `.gitignore`, jadi tidak akan ter-commit ke git (aman untuk credentials)

---

## Langkah 4: Menjalankan Aplikasi

### Development Mode

```bash
# Di folder project, jalankan:
npm run dev

# Output akan terlihat seperti:
# VITE v8.0.9 ready in 256 ms
# ➜  Local:   http://localhost:5173/
# ➜  press h + enter to show help
```

### Buka di Browser

1. Klik link `http://localhost:5173/` atau
2. Buka manual di browser: `http://localhost:5173`

Jika berhasil, aplikasi akan menampilkan halaman dengan form "Tambah Barang" dan daftar barang kosong.

---

## Langkah 5: Test Aplikasi

### Test 1: Tambah Barang

1. Di form "Tambah Barang Baru", isi:
   - Nama Barang: **Laptop**
   - Harga: **10000000**
   - Stok: **5**
2. Klik tombol "Tambah Barang"
3. Lihat success message
4. Barang akan muncul di list di bawah

### Test 2: Edit Barang

1. Klik tombol "Edit" pada barang
2. Form akan ter-poblate dengan data barang
3. Ubah beberapa field, misal stok menjadi 3
4. Klik tombol "Update Barang"
5. Data akan terupdate

### Test 3: Hapus Barang

1. Klik tombol "Hapus"
2. Akan ada konfirmasi: "Yakin ingin menghapus barang...?"
3. Klik "OK" untuk confirm
4. Barang akan hilang dari list

### Test 4: Validasi Form

1. Coba submit form kosong → akan ada error message
2. Isi nama saja, kosongkan harga → error "Harga harus diisi"
3. Isi harga negatif → error "Harga harus berupa angka positif"

---

## Debugging

### Problem: "VITE_SUPABASE_URL is not defined"

**Solusi:**
- Pastikan file `.env.local` sudah dibuat
- Pastikan terminal/VS Code sudah di-reload setelah membuat `.env.local`
- Pastikan variable name sesuai: `VITE_SUPABASE_URL` (bukan `SUPABASE_URL`)

### Problem: "Table 'barang' does not exist"

**Solusi:**
- Pastikan Anda sudah menjalankan SQL query di Supabase SQL Editor
- Check di Supabase "Table Editor" - tabel "barang" harus terlihat

### Problem: List barang kosong

**Solusi:**
- Mungkin memang belum ada data
- Coba tambah barang baru
- Check console browser (F12 → Console) untuk error message

### Problem: "Gagal mengambil data barang"

**Solusi:**
- Check konfigurasi `.env.local`
- Pastikan VITE_SUPABASE_KEY benar
- Check browser console untuk error detail

---

## File Penting

```
src/
├── components/
│   ├── BarangForm.jsx      ← Form input tambah/edit
│   ├── BarangList.jsx      ← List barang
│   └── BarangItem.jsx      ← Single barang item
├── models/
│   └── Barang.js           ← Class Barang (OOP)
├── services/
│   └── supabaseClient.js   ← Koneksi & operasi Supabase
└── App.jsx                 ← Main app component

.env.local                 ← Environment variables (PENTING!)
DOKUMENTASI.md            ← Dokumentasi lengkap
SETUP_GUIDE.md           ← File ini
```

---

## Tips & Trik

### 1. Gunakan React DevTools

Install extension "React DevTools" di browser untuk debug component.

### 2. Console Logging

Buka browser DevTools (F12) → Console untuk melihat log dari aplikasi.

### 3. Inspect Database di Supabase

Di Supabase "Table Editor", Anda bisa langsung lihat & edit data di database.

### 4. Network Tab

Di browser DevTools → Network tab, Anda bisa lihat request ke Supabase.

---

## Build untuk Production

```bash
# Compile aplikasi untuk production
npm run build

# Hasilnya ada di folder 'dist/'
# Upload folder 'dist' ke hosting (Vercel, Netlify, dll)
```

---

## Support

Jika ada masalah:

1. Check DOKUMENTASI.md untuk penjelasan lengkap
2. Check browser console untuk error message
3. Baca error message dengan teliti
4. Search di Supabase docs: https://supabase.com/docs

---

**Happy Coding!**

Dokumentasi terakhir diperbarui: 22 April 2026
