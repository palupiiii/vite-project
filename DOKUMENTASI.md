# Aplikasi Manajemen Barang Toko

Aplikasi CRUD (Create, Read, Update, Delete) untuk mengelola barang toko dengan teknologi React, Vite, dan Supabase.

## Daftar Isi

1. [Fitur Utama](#fitur-utama)
2. [Struktur Folder](#struktur-folder)
3. [Setup dan Instalasi](#setup-dan-instalasi)
4. [Konfigurasi Supabase](#konfigurasi-supabase)
5. [Penjelasan Komponen](#penjelasan-komponen)
6. [Penjelasan Service](#penjelasan-service)
7. [Penjelasan Model](#penjelasan-model)
8. [Alur Data Aplikasi](#alur-data-aplikasi)
9. [Best Practice](#best-practice)

---

## Fitur Utama

1. **Tambah Barang** - Create new products dengan validasi
2. **Menampilkan Daftar Barang** - Read all products dari database
3. **Edit Data Barang** - Update product information
4. **Hapus Barang** - Delete products dengan confirmation
5. **Format Harga** - Menampilkan harga dalam format Rupiah
6. **Status Stok** - Indikasi ketersediaan barang (Available/Out of Stock)
7. **Dashboard Summary** - Total barang, stok, dan nilai inventori

---

## Struktur Folder

```
src/
├── components/
│   ├── BarangForm.jsx        # Form input untuk tambah/edit barang
│   ├── BarangForm.css        # Styling form
│   ├── BarangList.jsx        # Container untuk menampilkan list barang
│   ├── BarangList.css        # Styling list
│   ├── BarangItem.jsx        # Individual barang item
│   └── BarangItem.css        # Styling item
├── models/
│   └── Barang.js             # Class Barang dengan OOP
├── services/
│   └── supabaseClient.js     # Konfigurasi & operasi Supabase
├── App.jsx                   # Main component (orchestrator)
├── App.css                   # Global styling
├── index.css                 # Base styles
└── main.jsx                  # Entry point
```

---

## Setup dan Instalasi

### 1. Install Dependencies

```bash
npm install
```

### 2. Install Supabase Client

```bash
npm install @supabase/supabase-js
```

### 3. Buat File Environment

Buat file `.env.local` di root project:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

> Ganti `your-project` dan `your-anon-key-here` dengan credentials dari Supabase Anda

### 4. Jalankan Development Server

```bash
npm run dev
```

Aplikasi akan berjalan di `http://localhost:5173`

---

## Konfigurasi Supabase

### 1. Membuat Project Supabase

- Kunjungi [supabase.com](https://supabase.com)
- Sign up atau login dengan akun Anda
- Buat project baru
- Catat URL dan Anonymous Key

### 2. Membuat Tabel di Database

Jalankan SQL query berikut di Supabase SQL Editor:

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

-- Enable Row Level Security (opsional untuk keamanan)
ALTER TABLE barang ENABLE ROW LEVEL SECURITY;

-- Buat policy untuk akses publik (hanya untuk development!)
CREATE POLICY "Allow public access" ON barang
    FOR ALL USING (true);
```

### 3. Verifikasi Tabel

Setelah membuat SQL, pastikan tabel sudah terbuat dengan benar di Supabase dashboard.

---

## Penjelasan Komponen

### BarangForm.jsx

**Fungsi:** Form input untuk menambah dan mengedit barang

**Props:**
- `onSubmit: (formData) => Promise` - Callback saat form disubmit
- `initialData: Barang | null` - Data untuk mode edit
- `isLoading: boolean` - Status loading dari parent

**Fitur:**
- Validasi input client-side
- Error message untuk setiap field
- Mode tambah/edit yang dinamis
- Disabled state saat loading

**Validasi yang dilakukan:**
```javascript
- Nama: Tidak boleh kosong
- Harga: Harus angka positif
- Stok: Harus angka bulat >= 0
```

**Contoh penggunaan:**
```jsx
<BarangForm
  onSubmit={handleSubmit}
  initialData={barangTerpilih}
  isLoading={isLoading}
/>
```

---

### BarangList.jsx

**Fungsi:** Menampilkan daftar barang dengan summary

**Props:**
- `barangList: Barang[]` - Array dari object Barang
- `onEdit: (barang) => void` - Handler untuk edit
- `onDelete: (id) => void` - Handler untuk delete
- `isLoading: boolean` - Status loading
- `isDeletingId: number | null` - ID yang sedang dihapus

**Fitur:**
- Empty state saat tidak ada barang
- Loading state saat fetch data
- Summary: Total barang, stok, dan nilai inventori
- Responsive design

**Summary Info:**
```javascript
- Total Barang: Jumlah item di database
- Total Stok: Jumlah semua stok
- Nilai Inventori: Total harga × stok
```

**Contoh penggunaan:**
```jsx
<BarangList
  barangList={listBarang}
  onEdit={handleEdit}
  onDelete={handleDelete}
  isLoading={isLoading}
  isDeletingId={deletingId}
/>
```

---

### BarangItem.jsx

**Fungsi:** Menampilkan satu item barang dalam list

**Props:**
- `barang: Barang` - Object barang yang ditampilkan
- `onEdit: (barang) => void` - Handler untuk edit
- `onDelete: (id) => void` - Handler untuk delete
- `isDeleting: boolean` - Status loading saat delete

**Fitur:**
- Menampilkan nama, harga (format Rupiah), dan stok
- Badge status stok (Available/Out of Stock)
- Action buttons (Edit/Delete)
- Konfirmasi delete dengan window.confirm()

**Status Badge:**
```javascript
- Available: Stok > 0 (Hijau)
- Out of Stock: Stok = 0 (Merah)
```

**Contoh penggunaan:**
```jsx
<BarangItem
  barang={barangObj}
  onEdit={handleEdit}
  onDelete={handleDelete}
  isDeleting={isLoadingDelete}
/>
```

---

## Penjelasan Service

### supabaseClient.js

**Fungsi:** Mengelola koneksi ke Supabase dan operasi CRUD

**Konfigurasi:**
```javascript
- VITE_SUPABASE_URL: URL endpoint Supabase
- VITE_SUPABASE_ANON_KEY: Public key untuk akses
- TABLE_NAME: 'barang' (nama tabel di database)
```

**Method yang tersedia:**

#### 1. `getAllBarang()`
Mengambil semua data barang dari database

```javascript
// Penggunaan
const barangList = await getAllBarang();

// Return: Array<Barang>
// Diurutkan dari yang terbaru (created_at DESC)
```

#### 2. `addBarang(barang: Barang)`
Menambah barang baru ke database

```javascript
// Penggunaan
const newBarang = new Barang('Laptop', 10000000, 5);
const created = await addBarang(newBarang);

// Return: Barang dengan ID dari database
```

#### 3. `updateBarang(id: number, updateData: object)`
Mengupdate data barang di database

```javascript
// Penggunaan
const updated = await updateBarang(1, {
  nama: 'Laptop Gaming',
  harga: 12000000,
  stok: 3
});

// Return: Barang yang sudah diupdate
```

#### 4. `deleteBarang(id: number)`
Menghapus barang dari database

```javascript
// Penggunaan
await deleteBarang(1);

// Return: void
```

#### 5. `searchBarang(keyword: string)`
Mencari barang berdasarkan nama

```javascript
// Penggunaan
const results = await searchBarang('laptop');

// Return: Array<Barang> yang match dengan keyword
```

---

## Penjelasan Model

### Barang.js (OOP Class)

**Fungsi:** Merepresentasikan struktur data barang dengan validasi dan method utama

**Properties:**
```javascript
- id: number | null - ID dari database (null saat create)
- nama: string - Nama barang
- harga: number - Harga barang (Rp)
- stok: number - Jumlah stok
- createdAt: string - Timestamp pembuatan (ISO format)
```

**Constructor:**
```javascript
// Penggunaan
const barang = new Barang('Laptop', 10000000, 5);

// Validasi otomatis di constructor:
// - Nama: string tidak kosong
// - Harga: angka > 0
// - Stok: integer >= 0

// Jika invalid, throw Error
```

**Method:**

#### 1. `isValid(): boolean`
Validasi apakah semua data barang valid

```javascript
if (barang.isValid()) {
  // Simpan ke database
}
```

#### 2. `toJSON(): object`
Konversi object ke format untuk Supabase

```javascript
const data = barang.toJSON();
// Output: { id, nama, harga, stok, createdAt }
```

#### 3. `update(data: object)`
Update nilai barang

```javascript
barang.update({
  nama: 'Laptop Baru',
  harga: 12000000
});
```

#### 4. `getFormattedHarga(): string`
Format harga ke format Rupiah

```javascript
const formatted = barang.getFormattedHarga();
// Output: "Rp 10.000.000"
```

#### 5. `isAvailable(): boolean`
Check apakah barang tersedia (stok > 0)

```javascript
if (barang.isAvailable()) {
  // Barang tersedia
}
```

---

## Alur Data Aplikasi

### 1. User Membuka Aplikasi

```
App.jsx
  ↓
useEffect (component mount)
  ↓
fetchBarangList()
  ↓
getAllBarang() (service)
  ↓
Supabase Database
  ↓
Response: Array<Barang>
  ↓
setBarangList() → State berubah
  ↓
BarangList component render
```

### 2. User Menambah Barang Baru

```
User input di BarangForm
  ↓
handleSubmit (form validation)
  ↓
handleFormSubmit() (App.jsx)
  ↓
new Barang() (create object)
  ↓
addBarang() (service)
  ↓
INSERT ke Supabase
  ↓
Response: Barang dengan ID
  ↓
setBarangList() → prepend item baru
  ↓
BarangList updated → render item baru
```

### 3. User Mengedit Barang

```
User klik Edit button
  ↓
handleEdit() (App.jsx)
  ↓
setSelectedBarang() → populate form
  ↓
User ubah form data
  ↓
handleSubmit() → handleFormSubmit()
  ↓
updateBarang(id, data) (service)
  ↓
UPDATE di Supabase
  ↓
Response: Barang updated
  ↓
setBarangList() → update item di array
  ↓
BarangList render dengan data terbaru
```

### 4. User Menghapus Barang

```
User klik Delete button
  ↓
handleDeleteClick() (BarangItem)
  ↓
window.confirm() → user confirm
  ↓
handleDelete() (App.jsx)
  ↓
deleteBarang(id) (service)
  ↓
DELETE dari Supabase
  ↓
setBarangList() → filter item
  ↓
BarangList updated → item hilang
```

### 5. Flow Lengkap (Diagram)

```
┌─────────────────────────────────────────────────────────────┐
│                        APP.JS (Main)                        │
│  - barangList state                                         │
│  - selectedBarang state                                     │
│  - isLoading, isDeletingId state                            │
│  - handleEdit, handleDelete, handleFormSubmit               │
└──────────────────┬──────────────────────────────────────────┘
                   │
        ┌──────────┴──────────┐
        │                     │
┌───────▼──────────┐  ┌──────▼──────────┐
│  BarangForm      │  │  BarangList     │
│  (Form Input)    │  │  (Display List) │
│                  │  │                 │
│  Props:          │  │  Props:         │
│  - onSubmit      │  │  - barangList   │
│  - initialData   │  │  - onEdit       │
│  - isLoading     │  │  - onDelete     │
└────────┬─────────┘  └────────┬────────┘
         │                     │
         │                     │
         │            ┌────────▼────────────┐
         │            │   BarangItem        │
         │            │   (Single Item)     │
         │            │                     │
         │            │   Props:            │
         │            │   - barang          │
         │            │   - onEdit          │
         │            │   - onDelete        │
         │            └────────┬────────────┘
         │                     │
         └──────────┬──────────┘
                    │
            ┌───────▼──────────┐
            │  Services        │
            │  (supabaseClient)│
            │                  │
            │  - getAllBarang()│
            │  - addBarang()   │
            │  - updateBarang()│
            │  - deleteBarang()│
            └───────┬──────────┘
                    │
            ┌───────▼──────────┐
            │  Supabase DB     │
            │  (PostgreSQL)    │
            │                  │
            │  - Table: barang │
            └──────────────────┘
```

---

## Best Practice

### 1. Validasi Data

```javascript
// BAIK: Validasi di constructor
const barang = new Barang(nama, harga, stok); // throw error jika invalid

// BAIK: Validasi di form sebelum submit
if (!validateForm()) return;

// SALAH: Tidak ada validasi
const barang = new Barang(nama, harga, stok); // Tidak throw error
```

### 2. Error Handling

```javascript
// BAIK: Try-catch dan user feedback
try {
  const data = await getAllBarang();
  setBarangList(data);
} catch (error) {
  setError(error.message);
  // Show to user
}

// SALAH: Silent fail
const data = await getAllBarang();
setBarangList(data);
```

### 3. State Management

```javascript
// BAIK: Atomic state untuk clear logic
const [barangList, setBarangList] = useState([]);
const [error, setError] = useState(null);

// SALAH: Complex state
const [appState, setAppState] = useState({
  barangList: [],
  error: null,
  loading: false
}); // Sulit track dan update
```

### 4. Component Reusability

```javascript
// BAIK: BarangItem terpisah dan reusable
barangList.map(barang => (
  <BarangItem
    key={barang.id}
    barang={barang}
    onEdit={handleEdit}
    onDelete={handleDelete}
  />
))

// SALAH: Inline JSX di list
barangList.map(barang => (
  <div key={barang.id}>
    <h3>{barang.nama}</h3>
    {/* Semua logic inline */}
  </div>
))
```

### 5. Async Operations

```javascript
// BAIK: Loading state sebelum & sesudah
const handleSubmit = async (data) => {
  setIsSubmitting(true);
  try {
    await addBarang(data);
    setSuccessMessage('Berhasil');
  } catch (error) {
    setError(error.message);
  } finally {
    setIsSubmitting(false);
  }
};

// SALAH: Tanpa loading state
const handleSubmit = async (data) => {
  await addBarang(data);
};
```

### 6. Environment Variables

```javascript
// BAIK: Gunakan import.meta.env
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;

// SALAH: Hardcode credentials
const supabaseUrl = 'https://xxx.supabase.co';
```

---

## Responsive Design

Aplikasi sudah responsive untuk:
- Desktop: Full layout
- Tablet: Adjusted padding & font
- Mobile: Stacked layout, full-width buttons

---

## Troubleshooting

### 1. "Supabase credentials tidak ditemukan"

**Solusi:** Buat file `.env.local` dengan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY

### 2. "Table 'barang' not found"

**Solusi:** Jalankan SQL query untuk membuat tabel di Supabase

### 3. "CORS Error"

**Solusi:** Pastikan Supabase RLS policy sudah benar

### 4. Form tidak submit

**Solusi:** Check browser console untuk error validation

---

## Resources

- [React Docs](https://react.dev)
- [Vite Docs](https://vitejs.dev)
- [Supabase Docs](https://supabase.com/docs)
- [JavaScript OOP](https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Objects)

---

**Created with love | React + Vite + Supabase**
