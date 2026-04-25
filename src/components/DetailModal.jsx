import './DetailModal.css';

// ============ MODAL COMPONENT: DETAIL BARANG DALAM POPUP DIALOG ============
// TUJUAN:
// - Display detail lengkap barang dalam modal overlay
// - User bisa close dengan click X button atau click background
// - Tampilkan informasi: product info, stock info, audit trail (timestamps)
//
// PROPS dari parent (App.jsx):
// - barang: Barang object yang akan ditampilkan detailnya (null = tidak ada barang dipilih)
// - isOpen: Boolean - true = modal terbuka | false = modal tertutup
// - onClose: Callback function - dipanggil saat user klik close (X button atau background)
//
// CONDITIONAL RENDERING PATTERN:
// if (!isOpen || !barang) return null → tidak render JSX sama sekali
// Alasan: jika modal tidak terbuka, tidak perlu render JSX (optimize performance)
// Ketika isOpen=true → render modal JSX → DOM update → modal tampil
// Ketika isOpen=false → return null → modal hilang dari DOM

export function DetailModal({ barang, isOpen = false, onClose }) {
  
  // ============ CONDITIONAL RENDERING: Guard clause ============
  // Jika modal tidak terbuka ATAU tidak ada barang dipilih → return null
  // null = React tidak render apa-apa (modal tidak ada di DOM)
  // 
  // ALASAN Guard Clause:
  // - isOpen=false → user belum klik detail button → jangan render modal
  // - barang=null → tidak ada data barang → tidak bisa render informasi
  // - Return null mengoptimasi performance (tidak perlu render modal yang tidak visible)
  if (!isOpen || !barang) {
    return null; // Don't render anything if modal closed or no barang selected
  }

  // ============ FUNGSI 1: Handle background click untuk close modal ============
  // Modal pattern: close saat click background (overlay) tapi tidak close saat click modal content
  // 
  // EVENT HANDLING:
  // (e) = event object → contain info tentang click event
  // e.target = element yang di-click (konkret element)
  // e.currentTarget = element yang have event listener (modal-overlay div)
  // 
  // LOGIC:
  // Jika e.target === e.currentTarget → click di background (overlay)
  // Jika e.target !== e.currentTarget → click di modal-content (inside modal)
  // 
  // ALASAN:
  // User bisa click background untuk close modal (intuitive UX)
  // Tapi tidak ingin close jika click di modal content (menghindari accidental close)
  const handleBackgroundClick = (e) => {
    // Check apakah click di background (modal-overlay) bukan di content (modal-content)
    if (e.target === e.currentTarget) {
      // Click di background → close modal
      onClose(); // Panggil callback untuk close modal
    }
    // Jika click di content → tidak ada yang terjadi (modal tetap terbuka)
  };

  // ============ FUNGSI 2: Handle click tombol X untuk close modal ============
  // User click tombol X → close modal
  const handleCloseClick = () => {
    onClose(); // Panggil callback untuk close modal
  };

  return (
    <div className="modal-overlay" onClick={handleBackgroundClick}>
      {/* === MODAL OVERLAY === */}
      {/* Modal overlay = background gelap di belakang modal dialog */}
      {/* onClick={handleBackgroundClick}: User bisa click background untuk close modal */}
      {/* CSS opacity/z-index: membuat background gelap dan modal di depan */}
      
      <div className="modal-content">
        {/* === MODAL CONTENT === */}
        {/* Modal content = white box dengan detail produk */}
        {/* Border-radius: sudut rounded */}
        {/* z-index > overlay: modal di atas background */}

        {/* === MODAL HEADER: Judul + Close Button === */}
        {/* Header section dengan judul modal dan tombol X close */}
        <div className="modal-header">
          {/* Judul modal: "Detail Stok Produk" */}
          <h2>Detail Stok Produk</h2>
          {/* Close button (X) - click button → trigger handleCloseClick → call onClose */}
          {/* User click X → close modal */}
          {/* Tooltip saat hover button */}
          <button 
            className="modal-close" 
            onClick={handleCloseClick}
            title="Tutup detail"
          >
            X {/* X symbol untuk close */}
          </button>
        </div>

        {/* === MODAL BODY: Informasi lengkap produk === */}
        {/* Body section dengan 3 section utama: product info, stock info, audit trail */}
        <div className="modal-body">
          
          {/* SECTION 1: Informasi Dasar Produk */}
          {/* Tampilkan: nama, harga format, deskripsi */}
          <div className="detail-section">
            {/* Section title: "Informasi Produk" */}
            <h3 className="section-title">Informasi Produk</h3>
            {/* Detail group: container untuk detail rows */}
            <div className="detail-group">
              {/* Detail row 1: Nama produk */}
              {/* CSS: label + value horizontal alignment */}
              <div className="detail-row">
                <span className="detail-label">Nama Produk:</span> {/* Label (kiri) */}
                <span className="detail-value">{barang.nama}</span> {/* Value (kanan): dari barang.nama */}
              </div>
              
              {/* Detail row 2: Harga satuan */}
              {/* barang.getFormattedHarga(): Return "Rp X.XXX.XXX" format */}
              {/* className="price": CSS styling khusus untuk harga (bold, color) */}
              <div className="detail-row">
                <span className="detail-label">Harga Satuan:</span> {/* Label */}
                <span className="detail-value price">{barang.getFormattedHarga()}</span> {/* Value: formatted harga */}
              </div>
              
              {/* Detail row 3: Deskripsi (CONDITIONAL RENDERING) */}
              {/* {barang.deskripsi && ...}: Hanya render jika deskripsi ada (not empty) */}
              {/* Alasan: jika deskripsi kosong, tidak perlu tampilkan section ini */}
              {/* className="full-width": Deskripsi full width (span 2 columns) */}
              {barang.deskripsi && (
                <div className="detail-row full-width">
                  <span className="detail-label">Deskripsi:</span> {/* Label */}
                  <span className="detail-value">{barang.deskripsi}</span> {/* Value: deskripsi produk */}
                </div>
              )}
            </div>
          </div>

          {/* SECTION 2: Informasi Stok */}
          {/* Tampilkan: jumlah stok, satuan, total value stok (harga * stok) */}
          <div className="detail-section">
            {/* Section title: "Informasi Stok" */}
            <h3 className="section-title">Informasi Stok</h3>
            {/* Detail group: container untuk detail rows */}
            <div className="detail-group">
              {/* Detail row 1: Jumlah stok */}
              <div className="detail-row">
                <span className="detail-label">Jumlah Stok:</span> {/* Label */}
                <span className="detail-value">{barang.stok}</span> {/* Value: barang.stok (integer) */}
              </div>
              
              {/* Detail row 2: Satuan barang */}
              {/* satuan = 'pcs', 'kg', 'liter', dll (dari form select dropdown) */}
              <div className="detail-row">
                <span className="detail-label">Satuan:</span> {/* Label */}
                <span className="detail-value">{barang.satuan}</span> {/* Value: satuan (pcs, kg, dll) */}
              </div>
              
              {/* Detail row 3: Total value stok */}
              {/* Calculation: barang.harga * barang.stok = total inventory value */}
              {/* toLocaleString('id-ID'): Format number Indonesia (1.000.000 bukan 1000000) */}
              {/* className="price": CSS styling khusus untuk monetary value */}
              <div className="detail-row">
                <span className="detail-label">Nilai Total Stok:</span> {/* Label */}
                <span className="detail-value price">
                  Rp {(barang.harga * barang.stok).toLocaleString('id-ID')} {/* Value: formatted total */}
                </span>
              </div>
            </div>
          </div>

          {/* SECTION 3: Audit Trail (Timestamp) */}
          {/* Tampilkan: created_at (waktu dibuat), updated_at (waktu diubah), ID produk */}
          {/* Audit trail = record history untuk audit/tracking purposes */}
          {/* Penting untuk: Know when item created, last modified, unique identifier */}
          <div className="detail-section">
            {/* Section title: "Riwayat Pencatatan" (Audit trail) */}
            <h3 className="section-title">Riwayat Pencatatan</h3>
            {/* Detail group: container untuk detail rows */}
            <div className="detail-group">
              {/* Detail row 1: Waktu Dibuat */}
              {/* barang.getFormattedCreatedAt(): Return "DD Bulan YYYY, HH:MM" format */}
              {/* className="full-width": Span dua columns (left lebih luas) */}
              <div className="detail-row full-width">
                <span className="detail-label">Waktu Dibuat:</span> {/* Label */}
                <span className="detail-value">{barang.getFormattedCreatedAt()}</span> {/* Value: formatted created_at */}
              </div>
              
              {/* Detail row 2: Waktu Diubah */}
              {/* barang.getFormattedUpdatedAt(): Return "DD Bulan YYYY, HH:MM" format */}
              {/* Set otomatis oleh database trigger setiap kali UPDATE */}
              <div className="detail-row full-width">
                <span className="detail-label">Waktu Diubah:</span> {/* Label */}
                <span className="detail-value">{barang.getFormattedUpdatedAt()}</span> {/* Value: formatted updated_at */}
              </div>
              
              {/* Detail row 3: ID Produk (UUID) */}
              {/* barang.id = unique identifier dari database (non-editable) */}
              {/* className="mono": CSS monospace font (untuk display ID/code) */}
              <div className="detail-row full-width">
                <span className="detail-label">ID Produk:</span> {/* Label */}
                <span className="detail-value mono">{barang.id}</span> {/* Value: UUID (monospace font) */}
              </div>
            </div>
          </div>

        </div>

        {/* === MODAL FOOTER: Action buttons === */}
        {/* Footer section dengan tombol action (close button) */}
        <div className="modal-footer">
          {/* Close button: click → trigger handleCloseClick → call onClose */}
          {/* className="btn btn-close-modal": CSS styling (secondary button) */}
          {/* User click "Tutup" → close modal */}
          <button 
            className="btn btn-close-modal" 
            onClick={handleCloseClick}
          >
            Tutup {/* Button text: "Tutup" (Close in Indonesian) */}
          </button>
        </div>
      </div>
    </div>
  );
}
