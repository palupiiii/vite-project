import './BarangItem.css'; // Styling untuk component ini

// REUSABLE COMPONENT: Satu item barang dalam list
// Props dari parent (BarangList):
// - barang: Barang object yang akan ditampilkan
// - onEdit: Callback function saat user klik edit button
// - onDelete: Callback function saat user klik delete button
// - isDeleting: Boolean - true jika barang ini sedang dihapus
export function BarangItem({ barang, onEdit, onDelete, isDeleting = false }) {
  
  // FUNGSI 1: Handle klik delete button dengan konfirmasi dialog
  const handleDeleteClick = () => {
    // Tampilkan confirm dialog agar user tidak salah klik
    if (window.confirm(`Yakin ingin menghapus barang "${barang.nama}"?`)) {
      onDelete(barang.id); // Panggil callback dengan ID barang
    }
  };

  // FUNGSI 2: Handle klik edit button
  const handleEditClick = () => {
    onEdit(barang); // Panggil callback dengan data barang (untuk populate form)
  };

  return (
    <div className="barang-item">
      <div className="barang-info">
        {/* HEADER ROW: Nama barang + Status stok */}
        <div className="barang-header">
          <h3 className="barang-nama">{barang.nama}</h3>
          {/* STATUS BADGE: Green = ada stok, Red = habis */}
          <span className={`stock-badge ${barang.stok > 0 ? 'available' : 'out-of-stock'}`}>
            {barang.stok > 0 ? 'Available' : 'Out of Stock'}
          </span>
        </div>

        {/* DETAIL SECTION: Harga & Stok */}
        <div className="barang-details">
          <div className="detail-item">
            <span className="detail-label">Harga:</span>
            <span className="detail-value price">{barang.getFormattedHarga()}</span> {/* Panggil method dari model untuk format Rupiah */}
          </div>
          <div className="detail-item">
            <span className="detail-label">Stok:</span>
            <span className="detail-value">{barang.stok} {barang.satuan}</span> {/* Tampilkan stok + satuan (misal: 10 pcs, 5 kg) */}
          </div>
        </div>
      </div>

      {/* ACTION BUTTONS: Edit & Delete */}
      <div className="barang-actions">
        {/* EDIT BUTTON: Untuk edit barang */}
        <button
          className="btn btn-edit"
          onClick={handleEditClick}
          disabled={isDeleting} // Disable saat ada barang lain yang sedang dihapus
          title="Edit barang ini"
        >
          ✎ Edit
        </button>

        {/* DELETE BUTTON: Untuk hapus barang dengan konfirmasi */}
        <button
          className="btn btn-delete"
          onClick={handleDeleteClick}
          disabled={isDeleting} // Disable saat sedang dihapus
          title="Hapus barang ini"
        >
          {isDeleting ? 'Deleting...' : '× Hapus'} {/* Show loading text saat sedang dihapus */}
        </button>
      </div>
    </div>
  );
}
