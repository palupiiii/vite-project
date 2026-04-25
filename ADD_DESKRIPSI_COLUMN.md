# SQL untuk Tambah Kolom Deskripsi ke Table Barang

Jalankan query ini di Supabase SQL Editor untuk menambah kolom `deskripsi`:

## Query 1: Tambah Kolom Deskripsi

```sql
ALTER TABLE barang
ADD COLUMN deskripsi TEXT DEFAULT '' NOT NULL;
```

Setelah query berhasil, kolom `deskripsi` akan ditambahkan ke table `barang` dengan nilai default kosong untuk semua data existing.

---

## Verifikasi (Optional)

Jalankan query ini untuk memastikan kolom sudah ditambahkan:

```sql
-- Check table structure
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'barang'
ORDER BY ordinal_position;
```

Output akan menunjukkan semua kolom termasuk `deskripsi` yang baru ditambahkan.

---

**Catatan**: Jika menggunakan SQL lengkap dari SUPABASE_SQL_SETUP.md sebelumnya, kolom deskripsi harus sudah ada. Query ini hanya untuk menambahkan jika file tersebut belum di-run.
