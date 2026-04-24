/**
 * Komponen BarangList
 * 
 * Fungsi: Menampilkan daftar semua barang dalam format list
 *         Menggunakan BarangItem untuk setiap barang
 * 
 * Props:
 * - barangList: Array dari object Barang
 * - onEdit: Callback function untuk edit barang
 * - onDelete: Callback function untuk delete barang
 * - isLoading: Status loading data
 * - isDeletingId: ID barang yang sedang dihapus (untuk loading state)
 * 
 * Fitur:
 * - Menampilkan empty state jika tidak ada barang
 * - Loading state saat mengambil data
 * - Reusable component untuk setiap item barang
 * - Sorting dan filtering support (untuk pengembangan lebih lanjut)
 */

import { BarangItem } from './BarangItem';
import './BarangList.css';

export function BarangList({
  barangList = [],
  onEdit,
  onDelete,
  isLoading = false,
  isDeletingId = null
}) {
  
  if (isLoading) {
    return (
      <div className="barang-list-container">
        <h2>Daftar Barang</h2>
        <div className="loading-state">
          <p>Memuat data barang...</p>
        </div>
      </div>
    );
  }

  if (barangList.length === 0) {
    return (
      <div className="barang-list-container">
        <h2>Daftar Barang</h2>
        <div className="empty-state">
          <p>Belum ada barang</p>
          <p className="empty-hint">Mulai dengan menambahkan barang baru di form di atas</p>
        </div>
      </div>
    );
  }

  // Hitung total stok dan nilai inventori
  const totalStok = barangList.reduce((sum, barang) => sum + barang.stok, 0);
  const totalNilai = barangList.reduce((sum, barang) => sum + (barang.harga * barang.stok), 0);

  return (
    <div className="barang-list-container">
      <div className="list-header">
        <h2>Daftar Barang</h2>
        <div className="list-summary">
          <div className="summary-item">
            <span className="summary-label">Total Barang:</span>
            <span className="summary-value">{barangList.length}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Total Stok:</span>
            <span className="summary-value">{totalStok} Pcs</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Nilai Inventori:</span>
            <span className="summary-value price">
              {new Intl.NumberFormat('id-ID', {
                style: 'currency',
                currency: 'IDR',
                minimumFractionDigits: 0
              }).format(totalNilai)}
            </span>
          </div>
        </div>
      </div>

      <div className="barang-list">
        {barangList.map((barang) => (
          <BarangItem
            key={barang.id}
            barang={barang}
            onEdit={onEdit}
            onDelete={onDelete}
            isDeleting={isDeletingId === barang.id}
          />
        ))}
      </div>
    </div>
  );
}
