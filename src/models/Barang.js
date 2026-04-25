// ============ MODEL CLASS: BARANG - REPRESENTASI DATA BARANG ============
// TUJUAN:
// - Define struktur data barang dengan properties dan method-method
// - Validasi data di client-side sebelum kirim ke Supabase
// - Provide utility method (formatting, checking, converting)
// - Encapsulate logic agar mudah di-reuse di berbagai component
//
// OOP PATTERN (Object-Oriented Programming):
// - Class = blueprint untuk create object instances
// - Instance = object yang di-create dari class
// - Method = function yang terikat di object (bisa akses property dengan this)
// - Constructor = special method yang dipanggil saat create instance baru
//
// Contoh:
// const barang1 = new Barang('Mie', 2000, 10, 'pcs'); // Create instance dari class
// barang1.getFormattedHarga(); // Call method (return "Rp 2.000")
// barang1.isValid(); // Call method (return true/false)
// barang1.nama; // Access property (return "Mie")
//
// BENEFIT:
// - Organize data & logic dalam satu object
// - Reusable di berbagai component (App, BarangList, DetailModal, dll)
// - Easy to validate (isValid method)
// - Easy to format (getFormattedHarga, getFormattedCreatedAt)
// - Easy to update (update method)

// ============ PENJELASAN TIMESTAMP ============
// TIMESTAMP = waktu pencatatan data (created_at dan updated_at)
// 
// created_at = waktu saat data barang pertama kali dibuat di database
//   - Diisi otomatis oleh Supabase ketika INSERT data (jalankan SET created_at = NOW())
//   - Tidak boleh diubah setelah data dibuat
//   - Gunanya: tracking kapan barang pertama kali masuk ke sistem
//
// updated_at = waktu saat data barang terakhir kali diubah
//   - Diisi otomatis oleh Supabase dengan waktu terkini setiap kali UPDATE
//   - Jalankan trigger: ON UPDATE maka SET updated_at = NOW()
//   - Gunanya: tracking kapan perubahan terakhir terjadi
//
// Keduanya tersimpan di Supabase dalam format ISO 8601: "2026-04-25T10:30:45.123Z"
// Format ini standard untuk API dan mudah diparse ke JavaScript Date object

export class Barang {
  // ============ CONSTRUCTOR: Membuat instance Barang baru ============
  // Dipanggil saat: const barang = new Barang(nama, harga, stok, satuan, deskripsi, id, created_at, updated_at)
  // 
  // Parameter:
  // - nama (string): Nama produk (required, tidak boleh kosong)
  // - harga (number): Harga per unit dalam Rp (required, harus positif)
  // - stok (integer): Jumlah stok (required, harus non-negatif)
  // - satuan (string): Satuan barang (optional, default: 'pcs')
  // - deskripsi (string): Deskripsi produk (optional)
  // - id (string/UUID): ID dari database (optional, null saat barang baru)
  // - created_at (string): ISO timestamp saat dibuat (optional, dari database)
  // - updated_at (string): ISO timestamp saat diubah (optional, dari database)
  constructor(nama, harga, stok, satuan = 'pcs', deskripsi = '', id = null, created_at = null, updated_at = null) {
    // VALIDASI NAMA: harus string dan tidak kosong
    if (!nama || typeof nama !== 'string' || nama.trim() === '') {
      throw new Error('Nama produk harus berupa string yang tidak kosong');
    }
    // VALIDASI HARGA: harus number positif (> 0)
    if (harga <= 0 || typeof harga !== 'number') {
      throw new Error('Harga harus berupa angka positif');
    }
    // VALIDASI STOK: harus integer non-negatif (>= 0)
    if (stok < 0 || !Number.isInteger(stok)) {
      throw new Error('Stok harus berupa angka bulat non-negatif');
    }

    // ASSIGN PROPERTIES: Simpan parameter ke object properties
    this.id = id; // ID dari database (null saat barang baru, UUID saat dari database)
    this.nama = nama.trim(); // Hapus whitespace di awal/akhir
    this.deskripsi = (deskripsi || '').trim(); // Deskripsi produk (optional)
    this.harga = harga; // Harga per unit
    this.stok = stok; // Jumlah stok
    this.satuan = satuan || 'pcs'; // Default satuan ke 'pcs' jika tidak ada
    
    // TIMESTAMP PROPERTIES:
    // created_at = timestamp saat barang pertama dibuat (dari database)
    // updated_at = timestamp saat barang terakhir diubah (dari database)
    // CATATAN: JANGAN ubah nilai ini di client → di-manage oleh Supabase database
    this.created_at = created_at; // ISO string dari database (JANGAN ubah di client)
    this.updated_at = updated_at; // ISO string dari database (JANGAN ubah di client)
  }

  // ============ METHOD 1: Validasi apakah data barang COMPLETE & VALID ============
  // Return: true = all properties valid | false = ada property yang invalid
  // 
  // DIGUNAKAN UNTUK:
  // - Validate sebelum insert ke Supabase (client-side prevent invalid data)
  // - Check apakah barang object ready untuk save
  //
  // VALIDASI YANG DICEK:
  // - nama: ada & adalah string (tidak kosong string)
  // - harga: > 0 (positif)
  // - stok: >= 0 (non-negatif)
  // - satuan: ada (default 'pcs' saat constructor)
  isValid() {
    // Return true jika semua property valid, false jika tidak
    return (
      this.nama && // ada nama
      typeof this.nama === 'string' && // nama adalah string
      this.harga > 0 && // harga positif
      this.stok >= 0 // stok non-negatif
    );
  }

  // ============ METHOD 2: Convert object ke JSON untuk kirim ke database/API ============
  // Return: Object dengan format yang sesuai untuk Supabase insert/update
  // 
  // ALASAN:
  // - Object Barang punya properties: id, created_at, updated_at (dari database)
  // - Supabase akan auto-generate id, created_at, updated_at
  // - Jangan kirim property ini (akan conflict / duplicate)
  // - Hanya kirim: nama, deskripsi, harga, stok, satuan
  // 
  // DIGUNAKAN SAAT:
  // - Insert ke database: toJSON() → kirim ke supabase.insert()
  // - Update di database: toJSON() → kirim ke supabase.update()
  toJSON() {
    // Return object dengan HANYA field yang boleh dikirim ke database
    // CATATAN: jangan include created_at dan updated_at saat INSERT
    //   Supabase akan otomatis set values ini di database (via trigger)
    return {
      // Data yang dikirim ke database (untuk INSERT dan UPDATE)
      nama: this.nama, // Kirim nama
      deskripsi: this.deskripsi, // Kirim deskripsi
      harga: this.harga, // Kirim harga
      stok: this.stok, // Kirim stok
      satuan: this.satuan // Kirim satuan
      // JANGAN kirim id, created_at, updated_at - let database handle these
    };
  }

  // ============ METHOD 3: Update property barang dari object data (PARTIAL UPDATE) ============
  // Parameter: data = object dengan field yang akan diupdate {nama, deskripsi, harga, stok, satuan}
  // 
  // PARTIAL UPDATE PATTERN:
  // - Tidak harus update semua property
  // - Hanya update property yang ada di data object
  // - Property yang undefined tidak diubah
  // 
  // CONTOH:
  // barang.update({ stok: 20 }); // Hanya update stok, nama/deskripsi/harga/satuan tidak berubah
  // barang.update({ nama: 'Baru', harga: 5000 }); // Update nama & harga, stok tetap
  update(data) {
    // data bisa contain: { nama, deskripsi, harga, stok, satuan } (tidak harus semua property)
    
    if (data.nama !== undefined) {
      this.nama = data.nama.trim(); // Update nama jika ada (hapus whitespace)
    }
    if (data.deskripsi !== undefined) {
      this.deskripsi = (data.deskripsi || '').trim(); // Update deskripsi jika ada
    }
    if (data.harga !== undefined) {
      this.harga = data.harga; // Update harga jika ada
    }
    if (data.stok !== undefined) {
      this.stok = data.stok; // Update stok jika ada
    }
    if (data.satuan !== undefined) {
      this.satuan = data.satuan; // Update satuan jika ada
    }
    // Property yang undefined tidak diubah (partial update)
  }

  // ============ METHOD 4: Format harga ke format Rupiah yang READABLE ============
  // Return: String format Rupiah (contoh: "Rp 5.000.000")
  // 
  // DIGUNAKAN UNTUK:
  // - Display di UI (BarangItem, DetailModal, BarangList)
  // - Intl.NumberFormat = JavaScript API untuk format number sesuai locale
  // 
  // CONTOH OUTPUT:
  // this.harga = 5000000
  // getFormattedHarga() → "Rp 5.000.000"
  // 
  // this.harga = 150000
  // getFormattedHarga() → "Rp 150.000"
  getFormattedHarga() {
    // Intl.NumberFormat = API JavaScript untuk format number sesuai locale
    return new Intl.NumberFormat('id-ID', { // Locale: Indonesia (Rp format)
      style: 'currency', // Format sebagai currency
      currency: 'IDR',
      minimumFractionDigits: 0 // Tanpa desimal
    }).format(this.harga);
    // Contoh output: "Rp 5.000.000" atau "Rp 150.000"
  }

  // ============ METHOD 5: Cek apakah barang TERSEDIA (ada stok) ============
  // Return: true = stok > 0 (tersedia) | false = stok = 0 (habis)
  // 
  // DIGUNAKAN UNTUK:
  // - Check inventory status (available / out of stock)
  isAvailable() {
    // Return true jika stok > 0, false jika stok = 0 (habis)
    return this.stok > 0;
  }

  // ============ METHOD 6: Format created_at timestamp ke readable format INDONESIA ============
  // Return: String format readable Indo (contoh: "25 April 2026, 10:30")
  // 
  // TIMESTAMP FLOW:
  // 1. Supabase database store created_at = "2026-04-25T10:30:45.123Z" (ISO 8601 UTC)
  // 2. getFormattedCreatedAt() parse ISO string → JavaScript Date object
  // 3. Format ke Indonesia locale (hari, bulan dalam bahasa Indonesia)
  // 4. Return "25 April 2026, 10:30" untuk tampil di UI
  // 
  // DIGUNAKAN UNTUK:
  // - Display di BarangItem component (timestamps section)
  // - Display di DetailModal component (riwayat pencatatan section)
  getFormattedCreatedAt() {
    // created_at dari Supabase format: "2026-04-25T06:04:45.123Z" (UTC)
    // Convert ke format readable dengan timezone lokal: "25 April 2026, 13:04"
    if (!this.created_at) return '-'; // Jika tidak ada timestamp, tampilkan '-'
    
    const date = new Date(this.created_at); // Parse ISO UTC string
    
    // === TIMEZONE: JavaScript otomatis convert UTC ke timezone lokal ===
    // toLocaleString & toLocaleDateString sudah handle conversion otomatis
    // Jangan tambah offset manual!
    // Contoh: "2026-04-25T06:04:00Z" (UTC) → "25 April 2026, 13:04" (Indonesia)
    
    return date.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }) + ' ' + date.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });
    // Output contoh: "25 April 2026, 13:04" (sesuai timezone lokal)
  }

  // ============ METHOD 7: Format updated_at timestamp ke readable format INDONESIA ============
  // Return: String format readable Indo (contoh: "25 April 2026, 15:45")
  // 
  // SAMA DENGAN getFormattedCreatedAt(), tapi untuk updated_at (waktu terakhir diubah)
  // 
  // TIMESTAMP FLOW:
  // 1. Supabase auto-update updated_at = NOW() setiap kali data diubah
  // 2. getFormattedUpdatedAt() parse ISO string → JavaScript Date object
  // 3. Format ke Indonesia locale
  // 4. Return readable format untuk tampil di UI
  // 
  // CONTOH:
  // - Barang dibuat: created_at = "2026-04-25T10:30:00Z", updated_at = "2026-04-25T10:30:00Z" (sama)
  // - Barang diedit: updated_at berubah menjadi "2026-04-25T15:45:00Z" (created_at tetap)
  // - UI tampil:
  //   Dibuat: 25 April 2026, 10:30
  //   Diubah: 25 April 2026, 15:45 (diupdate oleh trigger Supabase)
  getFormattedUpdatedAt() {
    // updated_at dari Supabase format: "2026-04-25T13:04:30.123Z" (UTC)
    // Convert ke format readable dengan timezone lokal: "25 April 2026, 20:04"
    if (!this.updated_at) return '-'; // Jika tidak ada timestamp, tampilkan '-'
    
    const date = new Date(this.updated_at); // Parse ISO UTC string
    
    // === TIMEZONE: JavaScript otomatis convert UTC ke timezone lokal ===
    // toLocaleString & toLocaleDateString sudah handle conversion otomatis
    // Jangan tambah offset manual!
    
    return date.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }) + ' ' + date.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });
    // Output contoh: "25 April 2026, 20:04" (sesuai timezone lokal)
  }
}
