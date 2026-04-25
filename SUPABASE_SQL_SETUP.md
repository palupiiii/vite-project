# SQL Setup untuk Supabase Database

Dokumentasi ini berisi SQL queries yang diperlukan untuk setup table `barang` di Supabase sesuai dengan kebutuhan sistem saat ini.

## 1. Drop Table Lama (Jika Sudah Ada)

Jalankan query ini jika table `barang` sudah ada dan ingin di-reset:

```sql
DROP TABLE IF EXISTS barang CASCADE;
```

---

## 2. Create Table Barang dengan Struktur Lengkap

```sql
CREATE TABLE barang (
  -- Primary Key: UUID yang di-generate automatic
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Data Produk
  nama TEXT NOT NULL,              -- Nama produk (required)
  harga NUMERIC NOT NULL,          -- Harga per unit dalam Rupiah (required)
  stok INTEGER NOT NULL DEFAULT 0, -- Jumlah stok (required, default 0)
  satuan TEXT NOT NULL DEFAULT 'pcs', -- Satuan barang (required, default: pieces)
  
  -- Timestamps untuk audit trail
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL, -- Waktu dibuat
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL  -- Waktu diubah terakhir
);
```

---

## 3. Create Trigger untuk Auto-Update `updated_at`

Trigger ini memastikan kolom `updated_at` otomatis ter-update setiap kali ada perubahan data:

### Step 3a: Create Function untuk Update Timestamp

```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

### Step 3b: Create Trigger yang Menggunakan Function

```sql
CREATE TRIGGER update_barang_updated_at
BEFORE UPDATE ON barang
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();
```

---

## 4. Setup Row Level Security (RLS)

Konfigurasi RLS agar data bisa diakses oleh user yang sudah authenticated:

### Step 4a: Enable RLS pada Table

```sql
ALTER TABLE barang ENABLE ROW LEVEL SECURITY;
```

### Step 4b: Create Policy untuk SELECT (Read)

```sql
CREATE POLICY "Enable read access for authenticated users" ON barang
FOR SELECT
USING (auth.role() = 'authenticated');
```

### Step 4c: Create Policy untuk INSERT (Create)

```sql
CREATE POLICY "Enable insert access for authenticated users" ON barang
FOR INSERT
WITH CHECK (auth.role() = 'authenticated');
```

### Step 4d: Create Policy untuk UPDATE (Edit)

```sql
CREATE POLICY "Enable update access for authenticated users" ON barang
FOR UPDATE
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');
```

### Step 4e: Create Policy untuk DELETE (Delete)

```sql
CREATE POLICY "Enable delete access for authenticated users" ON barang
FOR DELETE
USING (auth.role() = 'authenticated');
```

---

## 5. Verifikasi Setup (Optional)

Jalankan query ini untuk memastikan table sudah dibuat dengan benar:

```sql
-- Check table structure
\d barang

-- Check indexes
SELECT indexname FROM pg_indexes WHERE tablename = 'barang';

-- Check triggers
SELECT trigger_name, event_manipulation FROM information_schema.triggers WHERE trigger_schema = 'public' AND event_object_table = 'barang';

-- Check RLS policies
SELECT policyname FROM pg_policies WHERE tablename = 'barang';
```

---

## 6. SQL Lengkap Dalam Satu Query

Jika ingin menjalankan semuanya sekaligus, gunakan script lengkap ini:

```sql
-- ============ STEP 1: DROP TABLE LAMA ============
DROP TABLE IF EXISTS barang CASCADE;

-- ============ STEP 2: CREATE TABLE ============
CREATE TABLE barang (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama TEXT NOT NULL,
  harga NUMERIC NOT NULL,
  stok INTEGER NOT NULL DEFAULT 0,
  satuan TEXT NOT NULL DEFAULT 'pcs',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- ============ STEP 3: CREATE TRIGGER ============
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_barang_updated_at
BEFORE UPDATE ON barang
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- ============ STEP 4: ENABLE RLS ============
ALTER TABLE barang ENABLE ROW LEVEL SECURITY;

-- ============ STEP 5: CREATE RLS POLICIES ============
CREATE POLICY "Enable read access for authenticated users" ON barang
FOR SELECT
USING (auth.role() = 'authenticated');

CREATE POLICY "Enable insert access for authenticated users" ON barang
FOR INSERT
WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Enable update access for authenticated users" ON barang
FOR UPDATE
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Enable delete access for authenticated users" ON barang
FOR DELETE
USING (auth.role() = 'authenticated');

-- ============ SELESAI ============
-- Database setup complete! Table 'barang' siap digunakan.
```

---

## Penjelasan Struktur Table

| Kolom | Tipe | Keterangan |
|-------|------|-----------|
| `id` | UUID | Primary key yang di-generate otomatis oleh Supabase |
| `nama` | TEXT | Nama produk (tidak boleh kosong) |
| `harga` | NUMERIC | Harga per unit dalam Rupiah (tidak boleh kosong) |
| `stok` | INTEGER | Jumlah stok produk (default: 0 jika tidak diisi) |
| `satuan` | TEXT | Satuan barang seperti 'pcs', 'kg', 'liter', dll (default: 'pcs') |
| `created_at` | TIMESTAMP | Waktu data dibuat (auto-set oleh Supabase, tidak bisa diubah) |
| `updated_at` | TIMESTAMP | Waktu data diubah terakhir (auto-update via trigger) |

---

## Penjelasan Trigger dan Function

**Function `update_updated_at_column()`:**
- Dijalankan setiap kali ada UPDATE pada table barang
- Mengubah nilai `updated_at` menjadi waktu saat ini (`CURRENT_TIMESTAMP`)
- Memastikan timestamp selalu akurat

**Trigger `update_barang_updated_at`:**
- BEFORE UPDATE: Trigger ini dijalankan SEBELUM data diupdate
- FOR EACH ROW: Untuk setiap baris yang di-update
- Memanggil function `update_updated_at_column()`

---

## Penjelasan RLS (Row Level Security)

RLS membuat Supabase secara otomatis:
- **SELECT**: Hanya user yang authenticated yang bisa baca data
- **INSERT**: Hanya user yang authenticated yang bisa tambah data baru
- **UPDATE**: Hanya user yang authenticated yang bisa edit data
- **DELETE**: Hanya user yang authenticated yang bisa delete data

---

## Cara Menjalankan SQL di Supabase

1. **Login ke Supabase Dashboard**: https://app.supabase.com
2. **Pilih Project**: Pilih project inventory Anda
3. **Buka SQL Editor**: Menu sebelah kiri → "SQL Editor" → "New Query"
4. **Copy-Paste SQL**: Salin seluruh SQL dari section "6. SQL Lengkap Dalam Satu Query"
5. **Run Query**: Klik tombol "Run" atau tekan Ctrl+Enter
6. **Verifikasi**: Lihat output untuk memastikan semua berhasil

---

## Troubleshooting

### Error: "table barang already exists"
- Gunakan `DROP TABLE IF EXISTS barang CASCADE;` dulu
- Atau gunakan nama table yang berbeda

### Error: "function update_updated_at_column() doesn't exist"
- Pastikan function sudah di-buat SEBELUM membuat trigger
- Jalankan step 3a terlebih dahulu

### Error: "insufficient privilege"
- Pastikan Anda login sebagai owner/admin project Supabase
- Cek permission user Anda di project settings

### RLS Policy Tidak Bekerja
- Pastikan RLS sudah di-ENABLE: `ALTER TABLE barang ENABLE ROW LEVEL SECURITY;`
- Pastikan policy sudah di-create
- Test dengan Supabase client yang authenticated

---

## Notes Penting

1. **Backup Data Jika Perlu**: Jika ada data lama, backup terlebih dahulu sebelum DROP table
2. **Test Connection**: Setelah setup selesai, test aplikasi React untuk memastikan bisa connect
3. **Supabase Credentials**: Pastikan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di `.env.local` sudah benar
4. **Created Users**: Pastikan ada minimal satu user di Authentication yang bisa login untuk test

---

**Created**: 25 April 2026  
**Version**: 1.0  
**System**: React + Vite + Supabase PostgreSQL
