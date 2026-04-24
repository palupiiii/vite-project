/**
 * Komponen BarangItem
 * 
 * Fungsi: Menampilkan satu item barang dalam list dengan action buttons (edit/delete)
 * 
 * Props:
 * - barang: Object Barang yang akan ditampilkan
 * - onEdit: Callback function saat button edit diklik
 * - onDelete: Callback function saat button delete diklik
 * - isDeleting: Status loading dari parent saat menghapus
 * 
 * Fitur:
 * - Menampilkan informasi barang secara terstruktur
 * - Status ketersediaan stok (Available/Out of Stock)
 * - Action buttons dengan konfirmasi delete
 * - Format harga dalam Rupiah
 */

import './BarangItem.css';

export function BarangItem({ barang, onEdit, onDelete, isDeleting = false }) {
  /**
   * Handle delete dengan konfirmasi
   */
  const handleDeleteClick = () => {
    if (window.confirm(`Yakin ingin menghapus barang "${barang.nama}"?`)) {
      onDelete(barang.id);
    }
  };

  /**
   * Handle edit
   */
  const handleEditClick = () => {
    onEdit(barang);
  };

  return (
    <div className="barang-item">
      <div className="barang-info">
        <div className="barang-header">
          <h3 className="barang-nama">{barang.nama}</h3>
          <span className={`stock-badge ${barang.stok > 0 ? 'available' : 'out-of-stock'}`}>
            {barang.stok > 0 ? 'Available' : 'Out of Stock'}
          </span>
        </div>

        <div className="barang-details">
          <div className="detail-item">
            <span className="detail-label">Harga:</span>
            <span className="detail-value price">{barang.getFormattedHarga()}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Stok:</span>
            <span className="detail-value">{barang.stok} {barang.satuan}</span>
          </div>
        </div>
      </div>

      <div className="barang-actions">
        <button
          className="btn btn-edit"
          onClick={handleEditClick}
          disabled={isDeleting}
          title="Edit barang ini"
        >
          ✎ Edit
        </button>
        <button
          className="btn btn-delete"
          onClick={handleDeleteClick}
          disabled={isDeleting}
          title="Hapus barang ini"
        >
          {isDeleting ? 'Deleting...' : '× Hapus'}
        </button>
      </div>
    </div>
  );
}
