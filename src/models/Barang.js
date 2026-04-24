/**
 * Model Barang - Menggunakan konsep OOP
 * 
 * Fungsi: Menyajikan struktur data barang dengan validasi dan method-method yang reusable
 * Fitur:
 * - Validasi data barang
 * - Konversi data ke format yang sesuai
 * - Method untuk mengubah dan mendapatkan data
 */

export class Barang {
  constructor(nama, harga, stok, satuan = 'pcs', id = null) {
    if (!nama || typeof nama !== 'string' || nama.trim() === '') {
      throw new Error('Nama harus berupa string yang tidak kosong');
    }
    if (harga <= 0 || typeof harga !== 'number') {
      throw new Error('Harga harus berupa angka positif');
    }
    if (stok < 0 || !Number.isInteger(stok)) {
      throw new Error('Stok harus berupa angka bulat non-negatif');
    }

    this.id = id;
    this.nama = nama.trim();
    this.harga = harga;
    this.stok = stok;
    this.satuan = satuan || 'pcs';
    this.createdAt = new Date().toISOString();
  }

  /**
   * Validasi semua data barang
   * @returns {boolean} true jika valid, false jika tidak
   */
  isValid() {
    return (
      this.nama &&
      typeof this.nama === 'string' &&
      this.harga > 0 &&
      this.stok >= 0
    );
  }

  /**
   * Konversi object ke format yang sesuai untuk Supabase
   * @returns {object} Data barang yang siap dikirim
   */
  toJSON() {
    return {
      id: this.id,
      nama: this.nama,
      harga: this.harga,
      stok: this.stok,
      satuan: this.satuan,
      createdAt: this.createdAt
    };
  }

  /**
   * Update nilai barang
   * @param {object} data - Data yang akan diupdate {nama, harga, stok, satuan}
   */
  update(data) {
    if (data.nama !== undefined) {
      this.nama = data.nama.trim();
    }
    if (data.harga !== undefined) {
      this.harga = data.harga;
    }
    if (data.stok !== undefined) {
      this.stok = data.stok;
    }
    if (data.satuan !== undefined) {
      this.satuan = data.satuan;
    }
  }

  /**
   * Format harga ke Rupiah
   * @returns {string} Harga dalam format Rupiah
   */
  getFormattedHarga() {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(this.harga);
  }

  /**
   * Cek apakah stok tersedia
   * @returns {boolean} true jika stok > 0
   */
  isAvailable() {
    return this.stok > 0;
  }
}
