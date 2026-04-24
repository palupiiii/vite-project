import { BarangItem } from './BarangItem'; // Reusable component untuk 1 item barang
import './BarangList.css'; // Styling untuk component ini

// REUSABLE COMPONENT: List untuk menampilkan daftar semua barang
// Props dari parent (App.jsx):
// - barangList: Array Barang objects
// - onEdit: Callback function saat user klik edit
// - onDelete: Callback function saat user klik delete
// - isLoading: Loading state dari parent
// - isDeletingId: ID barang yang sedang dihapus
export function BarangList({
  barangList = [], // Default empty array jika tidak ada props
  onEdit,
  onDelete,
  isLoading = false,
  isDeletingId = null
}) {
  
  // LOADING STATE: Tampilkan loading message saat fetch data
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

  // EMPTY STATE: Tampilkan pesan jika tidak ada barang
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

  // KALKULASI STATISTIK: Hitung total untuk ringkasan
  const totalStok = barangList.reduce((sum, barang) => sum + barang.stok, 0); // Jumlahkan semua stok
  const totalNilai = barangList.reduce((sum, barang) => sum + (barang.harga * barang.stok), 0); // Harga × Stok setiap barang

  return (
    <div className="barang-list-container">
      <div className="list-header">
        <h2>Daftar Barang</h2>
        {/* SUMMARY SECTION: Tampilkan statistik barang */}
        <div className="list-summary">
          <div className="summary-item">
            <span className="summary-label">Total Barang:</span>
            <span className="summary-value">{barangList.length}</span> {/* Jumlah item unik */}
          </div>
          <div className="summary-item">
            <span className="summary-label">Total Stok:</span>
            <span className="summary-value">{totalStok} Pcs</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Nilai Inventori:</span>
            <span className="summary-value price">
              {new Intl.NumberFormat('id-ID', { // Format sebagai Rupiah Indonesia
                style: 'currency',
                currency: 'IDR',
                minimumFractionDigits: 0
              }).format(totalNilai)}
            </span>
          </div>
        </div>
      </div>

      {/* RENDER LIST: Loop semua barang & tampilkan BarangItem untuk setiap barang */}
      <div className="barang-list">
        {barangList.map((barang) => (
          <BarangItem // Reusable component untuk 1 item
            key={barang.id} // React key: untuk optimize rendering
            barang={barang} // Props: data barang
            onEdit={onEdit} // Props: callback untuk edit
            onDelete={onDelete} // Props: callback untuk delete
            isDeleting={isDeletingId === barang.id} // Props: true jika barang ini sedang dihapus
          />
        ))}
      </div>
    </div>
  );
}
