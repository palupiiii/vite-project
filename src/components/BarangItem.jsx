import './BarangItem.css'; // Styling untuk component ini

// REUSABLE COMPONENT: Satu item barang dalam list
// Props dari parent (BarangList):
// - barang: Barang object yang akan ditampilkan
// - onEdit: Callback function saat user klik edit button
// - onDetail: Callback function saat user klik detail button
// - onDelete: Callback function saat user klik delete button
// - isDeleting: Boolean - true jika barang ini sedang dihapus
export function BarangItem({ barang, onEdit, onDetail, onDelete, isDeleting = false }) {
  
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

  // FUNGSI 3: Handle klik detail button
  const handleDetailClick = () => {
    onDetail(barang); // Panggil callback dengan data barang (untuk tampilkan modal)
  };

  return (
    <div className="barang-item">
      {/* === BARANG ITEM CONTAINER === */}
      {/* CSS: card-style component (border, padding, shadow) */}
      {/* Structure: barang-info (left side) + barang-actions (right side buttons) */}
      
      <div className="barang-info">
        {/* === INFO SECTION: Product information on left side === */}
        {/* Tampilin: nama, harga, stok, timestamp */}

        {/* === HEADER ROW: Nama barang === */}
        {/* CSS: bold, large font (product title) */}
        <div className="barang-header">
          <h3 className="barang-nama">{barang.nama}</h3> {/* Product name heading */}
        </div>

        {/* === DETAIL SECTION: Harga & Stok === */}
        {/* CSS: horizontal layout dengan icon/label + value pairs */}
        <div className="barang-details">
          {/* Detail item 1: Harga satuan */}
          {/* barang.getFormattedHarga(): Return "Rp X.XXX.XXX" format */}
          {/* className="price": CSS styling khusus untuk monetary value (bold, color) */}
          <div className="detail-item">
            <span className="detail-label">Harga:</span> {/* Label: "Harga:" */}
            <span className="detail-value price">{barang.getFormattedHarga()}</span> {/* Value: formatted price */}
          </div>
          
          {/* Detail item 2: Stok + Satuan */}
          {/* Tampilkan: jumlah stok + unit satuan (misal: 10 pcs, 5 kg) */}
          {/* barang.stok = number (10, 5, dll) */}
          {/* barang.satuan = string (pcs, kg, liter, dll) */}
          <div className="detail-item">
            <span className="detail-label">Stok:</span> {/* Label: "Stok:" */}
            <span className="detail-value">{barang.stok} {barang.satuan}</span> {/* Value: "10 pcs" dll */}
          </div>
        </div>

        {/* === TIMESTAMP SECTION: Waktu created & updated === */}
        {/* TIMESTAMP = pencatatan waktu data dibuat dan diubah di Supabase database */}
        {/*                                                                              */}
        {/* created_at = waktu saat data pertama kali dibuat (tidak pernah berubah)      */}
        {/*   - Diisi otomatis oleh Supabase ketika data diinsert                       */}
        {/*   - Gunanya: tracking kapan barang masuk ke sistem                          */}
        {/*                                                                              */}
        {/* updated_at = waktu saat data terakhir kali diubah                           */}
        {/*   - Diupdate otomatis oleh Supabase setiap kali data di-update              */}
        {/*   - Gunanya: tracking kapan perubahan terakhir terjadi                      */}
        {/*   - Jika belum ada update, akan sama dengan created_at                      */}
        {/*                                                                              */}
        {/* Format dari Supabase: ISO 8601 "2026-04-25T10:30:45.123Z"                  */}
        {/* Ditampilkan: Format readable Indonesia "25 April 2026, 10:30"               */}
        <div className="barang-timestamps">
          {/* Timestamp item 1: Waktu dibuat (created_at) */}
          {/* barang.getFormattedCreatedAt(): Return "DD Bulan YYYY, HH:MM" format */}
          <div className="timestamp-item">
            <span className="timestamp-label">Dibuat:</span> {/* Label: "Dibuat:" */}
            <span className="timestamp-value">{barang.getFormattedCreatedAt()}</span> {/* Value: formatted date */}
          </div>
          
          {/* Timestamp item 2: Waktu diubah (updated_at) */}
          {/* barang.getFormattedUpdatedAt(): Return "DD Bulan YYYY, HH:MM" format */}
          <div className="timestamp-item">
            <span className="timestamp-label">Diubah:</span> {/* Label: "Diubah:" */}
            <span className="timestamp-value">{barang.getFormattedUpdatedAt()}</span> {/* Value: formatted date */}
          </div>
        </div>
      </div>

      {/* === ACTION BUTTONS: Edit & Detail & Delete === */}
      {/* CSS: horizontal button group on right side of card */}
      {/* 3 buttons: View detail, Edit, Delete dengan styling/color berbeda */}
      <div className="barang-actions">
        {/* === DETAIL BUTTON: View detail in modal === */}
        {/* Button action 1: Klik → trigger handleDetailClick → call onDetail(barang) */}
        {/* Parent (DataBarangPage) akan: setSelectedBarang(barang) → open DetailModal */}
        {/* className="btn-detail": CSS styling (info/secondary button color) */}
        {/* disabled={isDeleting}: Disable button saat any item sedang di-delete */}
        <button
          className="btn btn-detail"
          onClick={handleDetailClick}
          disabled={isDeleting}
          title="Lihat detail barang ini"
        >
          View
        </button>

        {/* === EDIT BUTTON: Edit barang === */}
        {/* Button action 2: Klik → trigger handleEditClick → call onEdit(barang) */}
        {/* Parent (DataBarangPage) akan: setSelectedBarang(barang) → navigate ke form page */}
        {/* className="btn-edit": CSS styling (warning/secondary button color) */}
        {/* disabled={isDeleting}: Disable button saat any item sedang di-delete */}
        <button
          className="btn btn-edit"
          onClick={handleEditClick}
          disabled={isDeleting}
          title="Edit barang ini"
        >
          Edit
        </button>

        {/* === DELETE BUTTON: Delete barang with confirmation === */}
        {/* Button action 3: Klik → trigger handleDeleteClick → show confirm dialog → call onDelete(barang.id) */}
        {/* Parent (DataBarangPage) akan: call deleteBarang(id) Supabase API */}
        {/* className="btn-delete": CSS styling (danger/red button color) */}
        {/* disabled={isDeleting}: Disable button saat sedang di-delete (prevent double click) */}
        {/* Konfirmasi dialog: mencegah user salah klik hapus */}
        <button
          className="btn btn-delete"
          onClick={handleDeleteClick}
          disabled={isDeleting}
          title="Hapus barang ini"
        >
          {isDeleting ? 'Deleting...' : 'Hapus'}
        </button>
      </div>
    </div>
  );
}
