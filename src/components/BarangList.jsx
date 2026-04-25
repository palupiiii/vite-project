import { BarangItem } from './BarangItem'; // Reusable child component: satu item barang
import './BarangList.css'; // Styling untuk component ini

// ============ REUSABLE COMPONENT: LIST UNTUK TAMPILKAN DAFTAR BARANG ============
// TUJUAN:
// - Render daftar semua barang dari Supabase database
// - Setiap barang render BarangItem component (reusable child)
// - Tampilkan statistik (total barang, total stok, nilai inventori)
// - Handle loading states dan empty states
//
// PROPS dari parent (App.jsx):
// - barangList: Array dari Barang objects (dari Supabase database)
// - onEdit: Callback function - dipanggil saat user klik edit di BarangItem
// - onDetail: Callback function - dipanggil saat user klik detail di BarangItem
// - onDelete: Callback function - dipanggil saat user klik delete di BarangItem
// - isLoading: Boolean - true jika parent sedang fetch data dari Supabase
// - isDeletingId: String/UUID - ID barang yang sedang dihapus (untuk show loading di button)
//
// COMPONENT HIERARCHY:
// App.jsx
//   └── BarangList.jsx (parent)
//       └── BarangItem.jsx (child - rendered di .map loop)
//           ├── Button: View Detail
//           ├── Button: Edit
//           └── Button: Delete
//
// REUSABLE PATTERN:
// Parent (App.jsx) pass data & callbacks → BarangList render & pass ke BarangItem
// BarangItem render UI dan handle user clicks → call callbacks
// Callbacks bubble up ke App.jsx untuk handle business logic (fetch/update/delete)

export function BarangList({
  barangList = [], // Default empty array jika tidak ada props (defensive programming)
  onEdit, // Callback: handle edit button click
  onDetail, // Callback: handle detail button click
  onDelete, // Callback: handle delete button click
  isLoading = false, // Loading state saat fetch dari Supabase
  isDeletingId = null // ID barang yang sedang dihapus (untuk loading UI)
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
      {/* === CONTAINER: Barang list parent wrapper === */}
      {/* CSS: full width, padding, margin untuk spacing */}

      <div className="list-header">
        {/* === HEADER SECTION: Title + Summary statistics === */}
        {/* Summary bagian atas: user bisa lihat overview statistik inventory */}
        
        {/* Title: "Daftar Barang" */}
        <h2>Daftar Barang</h2>

        {/* SUMMARY SECTION: Tampilkan statistik barang dalam overview cards */}
        {/* Summary items: helpful untuk user mendapat quick insight tentang inventory */}
        <div className="list-summary">
          {/* Summary card 1: Total Barang (distinct items) */}
          {/* barangList.length = jumlah item unik dalam list array */}
          {/* Contoh: 3 items = ada 3 produk berbeda di inventory */}
          <div className="summary-item">
            <span className="summary-label">Total Barang:</span> {/* Label: "Total Barang:" */}
            <span className="summary-value">{barangList.length}</span> {/* Value: number of items */}
          </div>

          {/* Summary card 2: Total Stok (cumulative quantity) */}
          {/* totalStok = sum dari semua barang.stok */}
          {/* Contoh: 10 pcs + 5 kg + 3 liter = totalStok keseluruhan */}
          <div className="summary-item">
            <span className="summary-label">Total Stok:</span> {/* Label: "Total Stok:" */}
            <span className="summary-value">{totalStok} Pcs</span> {/* Value: total units */}
          </div>

          {/* Summary card 3: Nilai Inventori (total monetary value) */}
          {/* totalNilai = sum(harga × stok untuk setiap barang) = total inventory value */}
          {/* Contoh: (50000 × 10) + (30000 × 5) + (80000 × 3) = total value */}
          {/* new Intl.NumberFormat('id-ID', ...): Format sebagai Rupiah Indonesia */}
          {/* style: 'currency', currency: 'IDR': Tampilkan dalam format mata uang IDR */}
          {/* minimumFractionDigits: 0: Tidak tampilkan desimal (Rp 1.000.000 bukan Rp 1.000.000,00) */}
          <div className="summary-item">
            <span className="summary-label">Nilai Inventori:</span> {/* Label: "Nilai Inventori:" */}
            <span className="summary-value price">
              {new Intl.NumberFormat('id-ID', {
                style: 'currency',
                currency: 'IDR',
                minimumFractionDigits: 0
              }).format(totalNilai)}
            </span> {/* Value: formatted total value (Rp X.XXX.XXX) */}
          </div>
        </div>
      </div>

      {/* === RENDER LIST: Render semua barang menggunakan .map() ============ */}
      {/* === .map() LOOP EXPLANATION ============================================================ */}
      {/* .map() = forEach-like function untuk render component untuk setiap array item       */}
      {/*                                                                                      */}
      {/* KENAPA PERLU .map():                                                                 */}
      {/* - Supabase return array responses → perlu loop & render untuk setiap item           */}
      {/* - React tidak support loop normal (for/while) di JSX → gunakan .map() instead       */}
      {/* - .map() return array JSX elements → React render semuanya dalam DOM               */}
      {/*                                                                                      */}
      {/* CONTOH ALUR .map():                                                                 */}
      {/* Input: barangList = [                                                              */}
      {/*   { id: '123', nama: 'Mie Instan', harga: 10000, stok: 100 },                    */}
      {/*   { id: '456', nama: 'Gula', harga: 12000, stok: 50 },                           */}
      {/*   { id: '789', nama: 'Minyak', harga: 15000, stok: 30 }                          */}
      {/* ]                                                                                   */}
      {/*                                                                                      */}
      {/* Eksekusi .map():                                                                    */}
      {/* - First iteration: barang = item 1 → render BarangItem dengan props barang         */}
      {/* - Second iteration: barang = item 2 → render BarangItem dengan props barang        */}
      {/* - Third iteration: barang = item 3 → render BarangItem dengan props barang         */}
      {/*                                                                                      */}
      {/* Output: 3 BarangItem components rendered dalam DOM                                 */}
      {/* === END .map() LOOP EXPLANATION ======================================================= */}
      
      <div className="barang-list">
        {/* === LIST CONTAINER: Render BarangItem untuk setiap barang === */}
        {/* CSS: grid/flex layout untuk tampilkan items */}
        
        {barangList.map((barang) => (
          <BarangItem
            key={barang.id}
            barang={barang}
            onEdit={onEdit}
            onDetail={onDetail}
            onDelete={onDelete}
            isDeleting={isDeletingId === barang.id}
          />
        ))}
      </div>
    </div>
  );
}
