# 📚 Panduan Setup Supabase - Sistem Manajemen Barang Toko

Dokumen ini menjelaskan cara setup Supabase dan membuat akun user untuk aplikasi Manajemen Barang Toko.

---

## 1. ⚙️ Prasyarat

- Akun Supabase (daftar di [supabase.com](https://supabase.com) jika belum punya)
- Project Supabase untuk aplikasi ini
- Akses admin ke project Supabase
- Node.js 20+ (untuk menjalankan aplikasi)

---

## 2. 📋 Langkah-Langkah Setup

### 2.1 Membuat Project Supabase

1. Login ke [Supabase Dashboard](https://app.supabase.com)
2. Klik **"New Project"**
3. Isi data:
   - **Name**: `manajemen-barang-toko` (atau nama lain)
   - **Database Password**: Buat password yang kuat (simpan baik-baik!)
   - **Region**: Pilih region terdekat (contoh: `Singapore` untuk Asia)
4. Tunggu sampai project selesai dibuat (± 2 menit)

### 2.2 Mendapatkan Credentials

Setelah project selesai, ambil credentials untuk `.env.local`:

1. Buka project → klik **"Settings"** (⚙️ icon di bawah)
2. Pilih menu **"API"**
3. Salin:
   - **Project URL** → gunakan sebagai `VITE_SUPABASE_URL`
   - **anon / public key** → gunakan sebagai `VITE_SUPABASE_ANON_KEY`

### 2.3 Membuat File `.env.local`

Buat file `.env.local` di root project:

```bash
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**⚠️ PENTING**: 
- Jangan commit `.env.local` ke Git!
- File nya sudah ada di `.gitignore`

---

## 3. 👥 Membuat Akun User (Admin)

Sistem **tidak memiliki fitur registrasi mandiri** - semua akun dibuat oleh admin via Supabase.

### 3.1 Cara 1: Menggunakan Supabase Dashboard (Paling Mudah)

1. Buka [Supabase Dashboard](https://app.supabase.com) → Project Anda
2. Menu kiri → **"Authentication"** → **"Users"**
3. Klik tombol **"Invite"** (atau **"New user"**)
4. Isi data:
   - **Email**: `nama@example.com` (contoh: `admin@company.com`)
   - **Password**: Buat password yang kuat (min 6 karakter)
   - ✅ Centang **"Auto send the confirmation email"** (opsional)
5. Klik **"Invite user"**

User akan langsung tersedia untuk login!

### 3.2 Cara 2: Menggunakan Supabase CLI (Untuk Batch)

Jika ingin membuat banyak user sekaligus:

```bash
# Install Supabase CLI
npm install -g supabase

# Login ke Supabase
supabase login

# Link dengan project Anda
supabase link --project-ref=xxxxxxxxxxxxx

# Create user via CLI
supabase db execute --file=create_users.sql
```

**File `create_users.sql`** (contoh):
```sql
-- PERHATIAN: Jalankan ini dari admin panel, bukan dari config
-- Email: admin@company.com | Password: AdminPass123!
-- Email: user1@company.com | Password: UserPass123!
-- Email: user2@company.com | Password: UserPass123!
```

### 3.3 Cara 3: Menggunakan SQL di Supabase Editor (Alternatif)

1. Buka Supabase Dashboard → **"SQL Editor"**
2. Klik **"New Query"**
3. Gunakan Supabase API atau gunakan dashboard langsung (Cara 1 lebih recommended)

---

## 4. 📝 Daftar Demo Akun

Aplikasi menyediakan **Demo Account** untuk testing:

| Email | Password | Keterangan |
|-------|----------|-----------|
| `test@example.com` | `password123` | Demo account untuk testing |

**Cara menggunakan:**
1. Akses halaman login
2. Lihat bagian **"Demo - Klik tombol di bawah untuk auto-fill:"**
3. Klik **"🔧 Auto-Fill Demo Account"** untuk auto-fill email dan password
4. Klik **"Login"** untuk login

---

## 5. 🔐 Database - Tabel Barang

Tabel `barang` menyimpan data produk/barang toko:

### 5.1 Struktur Tabel

```sql
CREATE TABLE barang (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama VARCHAR(255) NOT NULL,           -- Nama barang (unique)
  harga DECIMAL(10, 2) NOT NULL,        -- Harga per unit
  stok INTEGER NOT NULL DEFAULT 0,      -- Jumlah stok
  satuan VARCHAR(50) DEFAULT 'Pcs',     -- Satuan (Pcs, Kg, Liter, dll)
  created_at TIMESTAMP DEFAULT NOW(),   -- Waktu pembuatan
  updated_at TIMESTAMP DEFAULT NOW()    -- Waktu update terakhir
);
```

### 5.2 Row Level Security (RLS)

- **Public Access**: Semua user authenticated bisa read/write
- Untuk production, tambahkan RLS yang lebih ketat

### 5.3 Data Contoh

```sql
INSERT INTO barang (nama, harga, stok, satuan) VALUES
('Mie Instan', 2500, 100, 'Pcs'),
('Minyak Goreng', 25000, 20, 'Liter'),
('Gula Pasir', 8000, 50, 'Kg'),
('Teh Celup', 15000, 30, 'Box'),
('Telur', 28000, 25, 'Kg');
```

---

## 6. 🚀 Jalankan Aplikasi

Setelah setup Supabase selesai:

```bash
# Install dependencies
npm install

# Jalankan development server
npm run dev

# Build untuk production
npm run build
```

Aplikasi akan buka di `http://localhost:5173`

---

## 7. 🧪 Testing Scenario

### Scenario 1: Login Berhasil
1. Email: `admin@company.com`
2. Password: (sesuai yang dibuat)
3. ✅ Harusnya bisa login dan melihat dashboard

### Scenario 2: Login Gagal
1. Email: `salah@example.com`
2. Password: `salahpassword`
3. ❌ Harusnya muncul error message

### Scenario 3: CRUD Operations
1. Login dengan akun valid
2. ✅ Bisa menambah barang
3. ✅ Bisa mengedit barang
4. ✅ Bisa menghapus barang
5. ✅ Daftar barang terupdate otomatis

### Scenario 4: Session Persistence
1. Login
2. Close browser / refresh halaman
3. ✅ Harusnya masih login (session bertahan)
4. Klik **"Logout"** → ✅ Kembali ke login page

---

## 8. ⚠️ Troubleshooting

### Error: "Invalid API Key"
- **Penyebab**: `VITE_SUPABASE_ANON_KEY` di `.env.local` salah
- **Solusi**: Periksa ulang credentials dari Supabase Dashboard → Settings → API

### Error: "Database connection failed"
- **Penyebab**: `VITE_SUPABASE_URL` salah atau belum setup
- **Solusi**: Pastikan project Supabase sudah sepenuhnya dibuat dan credentials benar

### Error: "User not found"
- **Penyebab**: Akun tidak ada di Supabase Auth
- **Solusi**: Buat akun baru via Supabase Dashboard → Authentication → Users → Invite

### Login gagal meskipun password benar
- **Penyebab**: User belum mengkonfirmasi email (jika ada)
- **Solusi**: Disable email confirmation di Supabase Settings → Auth (untuk development)

---

## 9. 📚 Dokumentasi Lengkap

- [Supabase Auth Docs](https://supabase.com/docs/guides/auth)
- [Supabase Database Docs](https://supabase.com/docs/guides/database)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript)

---

## 10. 🎯 Summary

| Langkah | Status |
|---------|--------|
| 1. Buat project Supabase | ✅ Manual |
| 2. Ambil credentials | ✅ Manual |
| 3. Buat `.env.local` | ✅ Manual |
| 4. Buat akun user | ✅ Via Dashboard Admin |
| 5. Jalankan `npm install` | ✅ Terminal |
| 6. Jalankan `npm run dev` | ✅ Terminal |
| 7. Login dan test CRUD | ✅ Browser |

**Total waktu setup: ± 15-20 menit**

---

## 11. 🔒 Security Tips

1. **Environment Variables**: Jangan share `.env.local` ke siapapun
2. **Password User**: Gunakan password yang kuat (min 8 karakter, mix uppercase/lowercase/number/symbol)
3. **Row Level Security**: Untuk production, aktifkan RLS yang lebih ketat
4. **API Key**: Gunakan `anon` key untuk client-side, `service_role` key hanya di server
5. **Regular Backups**: Backup database Supabase secara berkala

---

**© 2024 Sistem Manajemen Barang Toko**

Untuk pertanyaan atau masalah, hubungi tim admin.
