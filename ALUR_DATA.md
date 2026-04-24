# Alur Data Aplikasi Manajemen Barang

Dokumentasi lengkap tentang bagaimana data mengalir dalam aplikasi dari frontend ke database dan sebaliknya.

## Diagram Alur Keseluruhan

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER BROWSER                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │           Component Tree (React)                         │  │
│  │                                                          │  │
│  │  ┌──────────────────────────────────────────────────┐   │  │
│  │  │  App.jsx (Root Component)                        │   │  │
│  │  │  - barangList state                              │   │  │
│  │  │  - selectedBarang state                          │   │  │
│  │  │  - handleFormSubmit()                            │   │  │
│  │  │  - handleEdit()                                  │   │  │
│  │  │  - handleDelete()                                │   │  │
│  │  └───┬────────────────────────────────────────────┬─┘   │  │
│  │      │                                            │      │  │
│  │  ┌───▼─────────────────┐      ┌─────────────────┤──┐   │  │
│  │  │  BarangForm.jsx     │      │  BarangList.jsx │  │   │  │
│  │  │  - Form validation  │      │  - Render list  │  │   │  │
│  │  │  - onSubmit prop    │      └────────┬────────┘  │   │  │
│  │  └────────────────────┘               │           │   │  │
│  │                                        │           │   │  │
│  │                                   ┌────▼────────┐  │   │  │
│  │                                   │ BarangItem  │  │   │  │
│  │                                   │ (Loop)      │  │   │  │
│  │                                   └─────────────┘  │   │  │
│  │                                                     │   │  │
│  └─────────────────────────────────────────────────────┘   │  │
│                                                                  │
└──────────────────────────────────────────────────────────────┬──┘
                                                                 │
                          HTTP Request                          │
                                                                 │
                       ┌─────────────────────┐                  │
                       │  supabaseClient.js  │◄─────────────────┘
                       │  (Service Layer)    │
                       │                     │
                       │ - getAllBarang()    │
                       │ - addBarang()       │
                       │ - updateBarang()    │
                       │ - deleteBarang()    │
                       └──────────┬──────────┘
                                  │
                       HTTP via REST API
                                  │
                       ┌──────────▼──────────┐
                       │  Supabase Cloud    │
                       │  (PostgreSQL DB)   │
                       │                    │
                       │  Table: barang     │
                       │  - id              │
                       │  - nama            │
                       │  - harga           │
                       │  - stok            │
                       │  - created_at      │
                       └────────────────────┘
```

---

## ALUR 1: Membuka Aplikasi (Load Data)

```
┌─────────────────────────────────────────────────────────────┐
│ Step 1: User buka aplikasi di browser (http://localhost:5173)│
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 2: React render App.jsx component                       │
│ - App.jsx menggunakan useEffect hook untuk side effect       │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 3: useEffect() dipanggil saat component mount          │
│                                                              │
│ useEffect(() => {                                           │
│   fetchBarangList();  // ← Dependency: []                   │
│ }, []);                                                      │
│                                                              │
│ Dependency [] berarti: jalankan 1x saat mount               │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 4: Memanggil fetchBarangList() function                │
│                                                              │
│ const fetchBarangList = async () => {                        │
│   setIsLoading(true);  // Show loading state                │
│   setError(null);      // Clear previous error              │
│   try {                                                      │
│     const data = await getAllBarang(); // Service call      │
│     setBarangList(data);  // Update state                   │
│   } catch (err) {                                            │
│     setError(err.message);  // Show error                   │
│   } finally {                                                │
│     setIsLoading(false);  // Hide loading state             │
│   }                                                          │
│ }                                                            │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 5: Service layer getAllBarang() dipanggil              │
│ (File: src/services/supabaseClient.js)                      │
│                                                              │
│ export async function getAllBarang() {                       │
│   const { data, error } = await supabase                    │
│     .from('barang')  ← Nama tabel di Supabase              │
│     .select('*')     ← Ambil semua kolom                    │
│     .order('created_at', { ascending: false });             │
│                                                              │
│   if (error) throw error;                                    │
│   return data.map(item => new Barang(...));                │
│ }                                                            │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 6: Supabase client kirim HTTP request ke server        │
│                                                              │
│ GET https://xxxxx.supabase.co/rest/v1/barang               │
│ Headers: Authorization: Bearer <ANON_KEY>                   │
│                                                              │
│ Server menaruh query di URL query params                    │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 7: Supabase server eksekusi SELECT query               │
│                                                              │
│ SELECT * FROM barang                                        │
│ ORDER BY created_at DESC;                                   │
│                                                              │
│ Database mengembalikan hasil                                │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 8: Supabase return JSON response                        │
│                                                              │
│ [                                                            │
│   {                                                          │
│     "id": 1,                                                 │
│     "nama": "Laptop",                                        │
│     "harga": 10000000,                                       │
│     "stok": 5,                                               │
│     "created_at": "2024-04-22T10:30:00+00:00"              │
│   },                                                         │
│   ...                                                        │
│ ]                                                            │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 9: Supabase client menerima response                    │
│                                                              │
│ Method .map() konversi setiap item jadi object Barang:     │
│ const barangObj = new Barang(                               │
│   item.nama,      // 'Laptop'                               │
│   item.harga,     // 10000000                               │
│   item.stok,      // 5                                       │
│   item.id         // 1                                       │
│ );                                                           │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 10: Service return Array<Barang> ke App.jsx           │
│                                                              │
│ const data = await getAllBarang(); // [Barang, Barang, ...]│
│                                                              │
│ Setiap item adalah instance dari class Barang              │
│ dengan method: getFormattedHarga(), isAvailable(), dll.     │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 11: App.jsx update state dengan data                   │
│                                                              │
│ setBarangList(data);  ← State berubah                       │
│ setIsLoading(false);  ← Loading state hilang               │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 12: React re-render komponen dengan barangList baru   │
│                                                              │
│ <BarangList                                                  │
│   barangList={barangList}  ← Updated!                       │
│   onEdit={handleEdit}                                        │
│   onDelete={handleDelete}                                    │
│   isLoading={isLoading}  ← false                            │
│ />                                                           │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 13: BarangList iterate dan render BarangItem          │
│                                                              │
│ {barangList.map(barang => (                                 │
│   <BarangItem                                                │
│     key={barang.id}                                         │
│     barang={barang}      ← Object Barang                   │
│     onEdit={onEdit}                                          │
│     onDelete={onDelete}                                      │
│   />                                                         │
│ ))}                                                          │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│ ✅ RESULT: Halaman menampilkan list barang dari database    │
│                                                              │
│ - Setiap barang ditampilkan dengan BarangItem               │
│ - Tombol Edit & Delete functional                           │
│ - Loading state sudah hilang                                │
└─────────────────────────────────────────────────────────────┘
```

---

## ALUR 2: Menambah Barang Baru (CREATE)

```
┌──────────────────────────────────────────────────────────────┐
│ Step 1: User isi form                                         │
│ - Nama: "Monitor"                                            │
│ - Harga: 3000000                                             │
│ - Stok: 10                                                    │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ Step 2: User klik tombol "Tambah Barang"                    │
│ - onSubmit event di BarangForm dipicu                       │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ Step 3: Form validation di BarangForm.jsx                   │
│                                                               │
│ const validateForm = () => {                                 │
│   // Check: nama tidak kosong                               │
│   // Check: harga > 0                                        │
│   // Check: stok >= 0                                        │
│   return isValid;                                            │
│ }                                                             │
│                                                               │
│ ✅ Validasi lolos, submit form                              │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ Step 4: handleSubmit() di BarangForm.jsx                    │
│                                                               │
│ const handleSubmit = (e) => {                                │
│   e.preventDefault();  // Prevent page reload                │
│   if (!validateForm()) return;                               │
│                                                               │
│   const data = {                                             │
│     nama: "Monitor",                                          │
│     harga: 3000000,                                          │
│     stok: 10                                                  │
│   };                                                          │
│                                                               │
│   onSubmit(data);  ← Call parent's onSubmit function        │
│ }                                                             │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ Step 5: handleFormSubmit() di App.jsx                       │
│                                                               │
│ const handleFormSubmit = async (formData) => {              │
│   if (!selectedBarang) {  // Mode CREATE (bukan edit)       │
│     // Create instance Barang                               │
│     const newBarang = new Barang(                            │
│       formData.nama,   // "Monitor"                          │
│       formData.harga,  // 3000000                            │
│       formData.stok    // 10                                 │
│     );                                                        │
│                                                               │
│     // Method constructor Barang() melakukan validasi       │
│     // Jika valid, object dibuat                             │
│   }                                                           │
│ }                                                             │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ Step 6: Call service addBarang(barang)                      │
│ (File: src/services/supabaseClient.js)                      │
│                                                               │
│ export async function addBarang(barang) {                    │
│   const { data, error } = await supabase                    │
│     .from('barang')  ← Nama tabel                            │
│     .insert([{       ← Array dengan 1 object                 │
│       nama: barang.nama,     // Dari object Barang          │
│       harga: barang.harga,   // Dari object Barang          │
│       stok: barang.stok      // Dari object Barang          │
│     }])                                                       │
│     .select();  ← Return inserted data                       │
│                                                               │
│   if (error) throw error;                                    │
│   return data;                                                │
│ }                                                             │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ Step 7: Supabase client kirim HTTP request INSERT           │
│                                                               │
│ POST https://xxxxx.supabase.co/rest/v1/barang              │
│ Content-Type: application/json                               │
│ Authorization: Bearer <ANON_KEY>                             │
│                                                               │
│ Body:                                                         │
│ {                                                             │
│   "nama": "Monitor",                                          │
│   "harga": 3000000,                                           │
│   "stok": 10                                                  │
│ }                                                             │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ Step 8: Supabase server eksekusi INSERT query               │
│                                                               │
│ INSERT INTO barang (nama, harga, stok)                       │
│ VALUES ('Monitor', 3000000, 10)                              │
│ RETURNING *;  ← Return data yang sudah diinsert             │
│                                                               │
│ Database generate:                                           │
│ - id: 2 (auto-increment)                                     │
│ - created_at: 2024-04-22T12:00:00+00:00                    │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ Step 9: Supabase return JSON response                        │
│                                                               │
│ [                                                             │
│   {                                                           │
│     "id": 2,                    ← Generated by DB             │
│     "nama": "Monitor",                                        │
│     "harga": 3000000,                                         │
│     "stok": 10,                                               │
│     "created_at": "2024-04-22T12:00:00+00:00"              │
│   }                                                           │
│ ]                                                             │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ Step 10: Service konversi ke Barang object & return         │
│                                                               │
│ const createdBarang = new Barang(                            │
│   data[0].nama,    // 'Monitor'                              │
│   data[0].harga,   // 3000000                                │
│   data[0].stok,    // 10                                     │
│   data[0].id       // 2 (dari database)                      │
│ );                                                            │
│                                                               │
│ return createdBarang;  ← Barang object dengan ID dari DB   │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ Step 11: App.jsx menerima Barang dari service               │
│                                                               │
│ const createdBarang = await addBarang(newBarang);            │
│                                                               │
│ Update state dengan prepend item baru:                       │
│ setBarangList(prevList => [createdBarang, ...prevList]);    │
│                                                               │
│ Ini membuat item baru di posisi paling atas                 │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ Step 12: Show success message                                │
│                                                               │
│ setSuccessMessage('✓ Barang "Monitor" berhasil ditambahkan')│
│                                                               │
│ useEffect akan clear message setelah 3 detik                 │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ Step 13: React re-render dengan state baru                  │
│                                                               │
│ - barangList sudah berisi item baru                         │
│ - BarangList component render ulang                         │
│ - BarangItem baru akan ditampilkan di list                  │
│ - Form ter-reset untuk input barang baru                    │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ ✅ RESULT: Item baru "Monitor" muncul di list               │
│ - ID: 2                                                       │
│ - Nama: Monitor                                              │
│ - Harga: Rp 3.000.000                                        │
│ - Stok: 10 Pcs                                               │
└──────────────────────────────────────────────────────────────┘
```

---

## ALUR 3: Mengedit Barang

```
┌──────────────────────────────────────────────────────────────┐
│ Step 1: User klik tombol "Edit" pada barang               │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ Step 2: handleEditClick() di BarangItem.jsx                 │
│                                                               │
│ const handleEditClick = () => {                              │
│   onEdit(barang);  ← Pass barang object ke parent           │
│ }                                                             │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ Step 3: handleEdit() di App.jsx                             │
│                                                               │
│ const handleEdit = (barang) => {                             │
│   setSelectedBarang(barang);  ← Set barang yang di-edit     │
│   window.scrollTo({ top: 0, behavior: 'smooth' });          │
│                                                               │
│   // Scroll ke atas agar user lihat form                    │
│ }                                                             │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ Step 4: BarangForm component menerima initialData prop      │
│                                                               │
│ <BarangForm                                                   │
│   onSubmit={handleFormSubmit}                                │
│   initialData={selectedBarang}  ← Diisi dengan barang      │
│   isLoading={isLoading}                                      │
│ />                                                            │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ Step 5: BarangForm useEffect populate form fields            │
│                                                               │
│ useEffect(() => {                                            │
│   if (initialData) {                                         │
│     setFormData({                                            │
│       nama: initialData.nama,        // Dari barang          │
│       harga: initialData.harga,                              │
│       stok: initialData.stok                                 │
│     });                                                       │
│   }                                                           │
│ }, [initialData]);                                           │
│                                                               │
│ - Form heading berubah jadi "Edit Barang"                   │
│ - Button text berubah jadi "Update Barang"                  │
│ - Form fields sudah terisi dengan data barang current      │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ Step 6: User ubah data di form                               │
│ Misal: Ubah harga dari 3000000 → 2500000                    │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ Step 7: User klik tombol "Update Barang"                    │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ Step 8: handleFormSubmit() di App.jsx (mode UPDATE)         │
│                                                               │
│ if (selectedBarang) {  // ← Karena selectedBarang ada       │
│   const updatedBarang = await updateBarang(                  │
│     selectedBarang.id,  // ID dari database (misal: 1)      │
│     formData           // {harga: 2500000}                  │
│   );                                                          │
│                                                               │
│   // Update state dengan barang yang sudah di-update        │
│   setBarangList(prevList =>                                  │
│     prevList.map(item =>                                     │
│       item.id === selectedBarang.id ? updatedBarang : item  │
│     )                                                         │
│   );                                                          │
│                                                               │
│   setSuccessMessage('✓ Barang diperbarui');                  │
│   setSelectedBarang(null);  // Clear edit mode              │
│ }                                                             │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ Step 9: Service layer updateBarang(id, updateData)          │
│ (File: src/services/supabaseClient.js)                      │
│                                                               │
│ export async function updateBarang(id, updateData) {         │
│   const { data, error } = await supabase                    │
│     .from('barang')                                          │
│     .update(updateData)  ← {harga: 2500000}                 │
│     .eq('id', id)  ← WHERE id = 1                            │
│     .select();  ← Return updated data                        │
│                                                               │
│   return data[0];                                            │
│ }                                                             │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ Step 10: Supabase kirim HTTP request UPDATE                 │
│                                                               │
│ PATCH https://xxxxx.supabase.co/rest/v1/barang?id=eq.1    │
│ Content-Type: application/json                               │
│ Authorization: Bearer <ANON_KEY>                             │
│                                                               │
│ Body:                                                         │
│ {                                                             │
│   "harga": 2500000                                            │
│ }                                                             │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ Step 11: Supabase eksekusi UPDATE query                     │
│                                                               │
│ UPDATE barang                                                │
│ SET harga = 2500000                                          │
│ WHERE id = 1                                                 │
│ RETURNING *;  ← Return data yang sudah update               │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ ✅ RESULT: Data barang terupdate                             │
│                                                               │
│ - Form ter-reset                                             │
│ - List barang terupdate dengan harga baru                   │
│ - selectedBarang di-clear (keluar dari mode edit)           │
│ - Success message ditampilkan                                │
└──────────────────────────────────────────────────────────────┘
```

---

## ALUR 4: Menghapus Barang (DELETE)

```
┌──────────────────────────────────────────────────────────────┐
│ Step 1: User klik tombol "Hapus"                          │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ Step 2: handleDeleteClick() di BarangItem.jsx              │
│                                                               │
│ const handleDeleteClick = () => {                            │
│   if (window.confirm(                                        │
│     `Yakin ingin menghapus barang "${barang.nama}"?`         │
│   )) {                                                        │
│     onDelete(barang.id);  ← User confirm                    │
│   }                                                           │
│ }                                                             │
│                                                               │
│ window.confirm() = dialog box untuk konfirmasi              │
└──────────────────┬───────────────────────────────────────────┘
                   │ User klik "OK"
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ Step 3: handleDelete() di App.jsx                           │
│                                                               │
│ const handleDelete = async (id) => {                         │
│   setIsDeletingId(id);  ← Show loading state                │
│                                                               │
│   try {                                                       │
│     await deleteBarang(id);  ← Call service                 │
│                                                               │
│     // Update state: filter out hasil barang                │
│     setBarangList(prevList =>                                │
│       prevList.filter(item => item.id !== id)               │
│     );                                                        │
│                                                               │
│     setSuccessMessage(`✓ Barang dihapus`);                   │
│   } catch (err) {                                            │
│     setError(err.message);                                    │
│   } finally {                                                 │
│     setIsDeletingId(null);  ← Hide loading state             │
│   }                                                           │
│ }                                                             │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ Step 4: Service layer deleteBarang(id)                      │
│ (File: src/services/supabaseClient.js)                      │
│                                                               │
│ export async function deleteBarang(id) {                     │
│   const { error } = await supabase                          │
│     .from('barang')                                          │
│     .delete()                                                 │
│     .eq('id', id)  ← WHERE id = 1                            │
│                                                               │
│   if (error) throw error;                                    │
│ }                                                             │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ Step 5: Supabase kirim HTTP DELETE request                   │
│                                                               │
│ DELETE https://xxxxx.supabase.co/rest/v1/barang?id=eq.1   │
│ Authorization: Bearer <ANON_KEY>                             │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ Step 6: Supabase eksekusi DELETE query                      │
│                                                               │
│ DELETE FROM barang                                           │
│ WHERE id = 1;                                                │
│                                                               │
│ Record dengan id = 1 dihapus dari database                  │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────────────┐
│ ✅ RESULT: Barang dihapus                                    │
│                                                               │
│ - setBarangList filter menghapus item dari state            │
│ - BarangList re-render tanpa item yang dihapus              │
│ - Success message ditampilkan                                │
│ - Loading state dihilangkan                                  │
└──────────────────────────────────────────────────────────────┘
```

---

## Key Concepts

### 1. State Lifting
```javascript
// Barang dikirim dari BarangItem ke App via handler function
<BarangItem onEdit={handleEdit} />
// App menyimpan selected barang di state
setSelectedBarang(barang);
// Form menerima via props
<BarangForm initialData={selectedBarang} />
```

### 2. Props Drilling
```javascript
// Data mengalir dari parent ke child melalui props
App
  ↓ (barangList, handleEdit, handleDelete props)
BarangList
  ↓ (barang, onEdit, onDelete props)
BarangItem
```

### 3. Controlled Component
```javascript
// Form values dikontrol oleh React state
const [formData, setFormData] = useState({
  nama: initialData?.nama || ''
});

<input
  value={formData.nama}  // Controlled
  onChange={handleChange}
/>
```

### 4. Async/Await Pattern
```javascript
// Service functions mengembalikan Promise
const handleSubmit = async (data) => {
  try {
    const result = await addBarang(data); // Wait for response
    setBarangList(...);  // Use result
  } catch (error) {
    setError(error);    // Handle error
  }
};
```

---

## Data Structure

### Object Barang di Memory (Frontend)
```javascript
{
  id: 1,
  nama: "Laptop",
  harga: 10000000,
  stok: 5,
  createdAt: "2024-04-22T10:30:00.000Z"
}
```

### Row di Database (Supabase PostgreSQL)
```
id    | nama   | harga      | stok | created_at
------|--------|------------|------|-------------------
1     | Laptop | 10000000   | 5    | 2024-04-22T10:30Z
2     | Monitor| 3000000    | 10   | 2024-04-22T12:00Z
```

---

**Dokumentasi Data Flow | Terakhir Update: 22 April 2026**
