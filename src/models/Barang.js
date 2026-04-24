// MODEL CLASS: Merepresentasikan struktur data Barang dengan validasi & method-method
// Ini adalah object-oriented programming (OOP) - encapsulate data & logic
export class Barang {
  // CONSTRUCTOR: Fungsi untuk membuat object Barang baru
  constructor(nama, harga, stok, satuan = 'pcs', id = null) {
    // VALIDASI NAMA: harus string dan tidak kosong
    if (!nama || typeof nama !== 'string' || nama.trim() === '') {
      throw new Error('Nama harus berupa string yang tidak kosong');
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
    this.id = id; // ID dari database (null saat barang baru)
    this.nama = nama.trim(); // Hapus whitespace
    this.harga = harga;
    this.stok = stok;
    this.satuan = satuan || 'pcs'; // Default satuan ke 'pcs' jika tidak ada
    this.createdAt = new Date().toISOString(); // Timestamp saat barang dibuat
  }

  // METHOD 1: Validasi apakah semua data barang valid
  isValid() {
    // Return true jika semua property valid, false jika tidak
    return (
      this.nama && // ada nama
      typeof this.nama === 'string' && // nama adalah string
      this.harga > 0 && // harga positif
      this.stok >= 0 // stok non-negatif
    );
  }

  // METHOD 2: Konversi object Barang ke format JSON untuk kirim ke database/API
  toJSON() {
    // Return object dengan format yang sesuai untuk Supabase
    return {
      id: this.id,
      nama: this.nama,
      harga: this.harga,
      stok: this.stok,
      satuan: this.satuan,
      createdAt: this.createdAt
    };
  }

  // METHOD 3: Update property barang dari object data (partial update)
  update(data) {
    // data bisa contain: { nama, harga, stok, satuan } (tidak harus semua property)
    
    if (data.nama !== undefined) {
      this.nama = data.nama.trim(); // Update nama jika ada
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

  // METHOD 4: Format harga ke format Rupiah yang readable
  getFormattedHarga() {
    // Intl.NumberFormat = API JavaScript untuk format number sesuai locale
    return new Intl.NumberFormat('id-ID', { // Locale: Indonesia (Rp format)
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0 // Tanpa desimal
    }).format(this.harga);
    // Contoh output: "Rp 5.000.000" atau "Rp 150.000"
  }

  // METHOD 5: Cek apakah barang tersedia (ada stok)
  isAvailable() {
    // Return true jika stok > 0, false jika stok = 0 (habis)
    return this.stok > 0;
  }
}
