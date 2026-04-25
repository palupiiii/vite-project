import { useState, useEffect } from 'react'; // React hooks untuk state & lifecycle
import { useNavigate } from 'react-router-dom'; // Router hook untuk navigate
import { deleteBarang, getAllBarang, subscribeToBarang } from '../services/supabaseClient'; // Service untuk CRUD, export, dan realtime
import { DetailModal } from '../components/DetailModal'; // Modal untuk lihat detail barang
import { jsPDF } from 'jspdf'; // Library untuk export PDF
import * as XLSX from 'xlsx'; // Library untuk export Excel
import '../components/BarangList.css'; // Styling

// ============ HALAMAN: DATA BARANG (DENGAN TABEL & PAGINATION) ============
// TUJUAN:
// - Tampilkan daftar barang dari Supabase dalam bentuk tabel
// - Maksimal 5 data per halaman (pagination)
// - Fitur edit, delete, detail
// - Fitur export ke PDF dan Excel
// - CRUD lengkap (Create, Read, Update, Delete)
//
// ALUR:
// 1. Component mount → fetch data dari Supabase
// 2. Tampilkan data dalam tabel (max 5 per halaman)
// 3. User bisa:
//    - Klik "Tambah" → navigate ke halaman form (mode create)
//    - Klik "Edit" → navigate ke halaman form dengan ID (mode edit)
//    - Klik "Hapus" → tampilkan konfirmasi, lalu delete dari DB
//    - Klik "Lihat Detail" → tampilkan modal detail
//    - Klik "Export PDF" atau "Export Excel" → download data

export function DataBarangPage() {
  // ============ ROUTER HOOK ============
  const navigate = useNavigate();

  // ============ DATA STATE ============
  // barangList = semua data barang dari Supabase
  const [barangList, setBarangList] = useState([]);
  
  // currentPage = halaman saat ini (dimulai dari 1)
  const [currentPage, setCurrentPage] = useState(1);
  
  // itemsPerPage = maksimal item per halaman
  const itemsPerPage = 5;

  // ============ UI STATE ============
  // isLoading = true saat fetch data dari Supabase
  const [isLoading, setIsLoading] = useState(false);
  
  // isDeletingId = ID barang yang sedang dihapus (untuk show loading di button)
  const [isDeletingId, setIsDeletingId] = useState(null);
  
  // error = pesan error jika fetch/delete gagal
  const [error, setError] = useState(null);
  
  // successMessage = pesan sukses setelah delete berhasil
  const [successMessage, setSuccessMessage] = useState(null);

  // ============ MODAL STATE ============
  // selectedBarang = barang yang dipilih untuk dilihat detailnya di modal
  const [selectedBarang, setSelectedBarang] = useState(null);
  
  // isModalOpen = true jika modal detail sedang terbuka
  const [isModalOpen, setIsModalOpen] = useState(false);

  // ============ LIFECYCLE: Fetch data saat component mount ============
  useEffect(() => {
    fetchBarangData();
  }, []);

  // ============ LIFECYCLE: Subscribe realtime ke perubahan data barang ============
  // Tujuan: Update waktu edit (updated_at) secara realtime tanpa refresh
  // Setiap kali ada perubahan di database (INSERT/UPDATE/DELETE) → callback trigger
  // Component auto-update dengan data terbaru
  useEffect(() => {
    try {
      // Setup realtime subscription ke tabel barang
      const subscription = subscribeToBarang((payload) => {
        // === CALLBACK REALTIME: Trigger saat ada perubahan data ===
        // payload.eventType = 'INSERT' / 'UPDATE' / 'DELETE'
        
        if (payload.eventType === 'UPDATE') {
          // === UPDATE EVENT: Barang diubah ===
          // Update data lokal dengan perubahan terbaru (terutama updated_at)
          // Ini membuat kolom "Diubah Terakhir" terupdate realtime tanpa refresh
          const updatedBarang = payload.new; // Data barang yang baru di-update
          
          setBarangList((prevList) =>
            prevList.map((barang) =>
              // Cari barang yang sama berdasarkan ID, lalu update dengan data baru
              barang.id === updatedBarang.id
                ? {
                    ...barang,
                    nama: updatedBarang.nama,
                    deskripsi: updatedBarang.deskripsi,
                    harga: updatedBarang.harga,
                    stok: updatedBarang.stok,
                    satuan: updatedBarang.satuan,
                    updated_at: updatedBarang.updated_at, // Update timestamp terbaru
                  }
                : barang
            )
          );
          
          // Show success message
          setSuccessMessage('[REALTIME] Data barang diperbarui!');
        } else if (payload.eventType === 'INSERT') {
          // === INSERT EVENT: Barang baru ditambahkan ===
          // Tambah barang baru ke list (dari perangkat/tab lain)
          const newBarang = payload.new;
          setBarangList((prevList) => [newBarang, ...prevList]);
          setSuccessMessage('[REALTIME] Barang baru ditambahkan!');
        } else if (payload.eventType === 'DELETE') {
          // === DELETE EVENT: Barang dihapus ===
          // Hapus barang dari list (dari perangkat/tab lain)
          const deletedId = payload.old.id;
          setBarangList((prevList) =>
            prevList.filter((barang) => barang.id !== deletedId)
          );
          setSuccessMessage('[REALTIME] Barang dihapus!');
        }
      });

      // === CLEANUP: Saat component unmount ===
      // Unsubscribe dari realtime listener (prevent memory leak)
      return () => {
        if (subscription) {
          subscription.unsubscribe(); // Stop listening realtime events
        }
      };
    } catch (err) {
      console.error('[WARNING] Realtime subscription error:', err);
      // Tidak throw error - app tetap jalan tanpa realtime
      // User bisa refresh manual jika realtime gagal
    }
  }, []);

  // ============ LIFECYCLE: Auto-hide success/error message setelah 4 detik ============
  useEffect(() => {
    if (successMessage || error) {
      const timer = setTimeout(() => {
        setSuccessMessage(null);
        setError(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, error]);

  // ============ PAGINATION LOGIC ============
  // Hitung jumlah halaman total
  const totalPages = Math.ceil(barangList.length / itemsPerPage);
  
  // Hitung index awal dan akhir data untuk halaman saat ini
  // Contoh: halaman 1, itemsPerPage 5 → startIndex=0, endIndex=5 (items 0-4)
  // Contoh: halaman 2, itemsPerPage 5 → startIndex=5, endIndex=10 (items 5-9)
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  
  // Slice data barang untuk halaman saat ini
  const paginatedData = barangList.slice(startIndex, endIndex);

  // ============ FUNGSI 1: Fetch data barang dari Supabase ============
  const fetchBarangData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Query getAllBarang dari Supabase
      const data = await getAllBarang();
      setBarangList(data); // Update state dengan data dari DB

      // Reset ke halaman 1 (jika user refresh halaman)
      setCurrentPage(1);
    } catch (err) {
      console.error('Error fetch barang:', err);
      setError('Gagal memuat data barang: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // ============ FUNGSI 2: Handle delete barang dengan konfirmasi ============
  const handleDeleteBarang = async (id, nama) => {
    // Tampilkan konfirmasi dialog ke user
    // Jika user klik "Batal", operasi dibatalkan
    const isConfirmed = window.confirm(
      `Yakin hapus barang "${nama}"?\n\nTindakan ini tidak bisa dibatalkan!`
    );

    if (!isConfirmed) {
      // User klik batal
      return;
    }

    try {
      setIsDeletingId(id); // Set loading state untuk button delete
      setError(null);

      // Delete barang dari Supabase database
      await deleteBarang(id);

      // Hapus barang dari state (tidak perlu fetch ulang, bisa remove dari array)
      // Tapi lebih aman fetch ulang untuk memastikan data konsisten
      await fetchBarangData();

      // Tampilkan notifikasi sukses
      setSuccessMessage(`[OK] Barang "${nama}" berhasil dihapus!`);
    } catch (err) {
      console.error('Error delete barang:', err);
      setError('Gagal menghapus barang: ' + err.message);
    } finally {
      setIsDeletingId(null); // Clear loading state
    }
  };

  // ============ FUNGSI 3: Handle view barang detail (tampilkan modal) ============
  const handleViewBarang = (barang) => {
    // Set barang yang dipilih dan buka modal
    setSelectedBarang(barang);
    setIsModalOpen(true);
  };

  // ============ FUNGSI 4: Handle close modal ============
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedBarang(null);
  };

  // ============ FUNGSI 5: Handle edit barang (navigate ke form) ============
  const handleEditBarang = (id) => {
    // Navigate ke halaman form dengan ID parameter
    // Di FormInputPage, URL dengan ID akan trigger mode EDIT
    navigate(`/form/${id}`);
  };

  // ============ FUNGSI 6: Format harga jadi Rupiah ============
  const formatHarga = (harga) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(harga);
  };

  // ============ FUNGSI 7: Format timestamp jadi format human-readable dengan timezone lokal ============
  const formatDate = (timestamp) => {
    if (!timestamp) return '-';
    
    // === TIMEZONE: JavaScript otomatis convert UTC ke timezone lokal ===
    // Jangan adjust manual, toLocaleString sudah handle semuanya
    const date = new Date(timestamp); // Parse ISO UTC string
    
    // toLocaleString otomatis convert ke timezone lokal laptop Anda
    // Contoh: "2026-04-25T06:04:00Z" (UTC) → "25/04/2026, 13:04" (Indonesia UTC+7)
    const options = {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    };
    
    return date.toLocaleString('id-ID', options);
  };

  // ============ FUNGSI 8: Export ke PDF ============
  const handleExportPDF = () => {
    try {
      // Buat instance PDF baru dengan ukuran A4 landscape (karena banyak kolom)
      const pdf = new jsPDF('l', 'mm', 'a4');

      // Judul dokumen
      pdf.setFontSize(16);
      pdf.text('Daftar Data Barang', 15, 15);

      // Tanggal export
      pdf.setFontSize(10);
      pdf.text(`Tanggal Export: ${new Date().toLocaleString('id-ID')}`, 15, 25);

      // Header tabel
      const headers = ['No', 'Nama Produk', 'Deskripsi', 'Harga', 'Stok', 'Satuan', 'Dibuat', 'Diubah'];
      const headerX = [15, 35, 60, 95, 125, 145, 160, 190];

      pdf.setFontSize(11);
      pdf.setFillColor(41, 128, 185); // Warna biru untuk header
      pdf.setTextColor(255, 255, 255);

      headers.forEach((header, index) => {
        pdf.text(header, headerX[index], 35);
      });

      // Data rows
      pdf.setTextColor(0, 0, 0);
      pdf.setFontSize(9);
      let yPosition = 45;

      barangList.forEach((barang, index) => {
        const rowData = [
          String(index + 1),
          barang.nama,
          (barang.deskripsi || '-').substring(0, 20), // Potong deskripsi agar tidak terlalu panjang
          formatHarga(barang.harga),
          String(barang.stok),
          barang.satuan || 'pcs',
          formatDate(barang.created_at),
          formatDate(barang.updated_at)
        ];

        // Alternate row colors untuk readability
        if (index % 2 === 1) {
          pdf.setFillColor(240, 240, 240);
          pdf.rect(14, yPosition - 5, 276, 8, 'F');
        }

        rowData.forEach((data, colIndex) => {
          pdf.text(String(data), headerX[colIndex], yPosition);
        });

        yPosition += 10;

        // Jika y position sudah melebihi page height, buat page baru
        if (yPosition > 270) {
          pdf.addPage('l', 'a4');
          yPosition = 20;
        }
      });

      // Footer
      pdf.setFontSize(8);
      pdf.text('© 2026 Sistem Manajemen Barang', 15, pdf.internal.pageSize.getHeight() - 10);

      // Save/download PDF
      pdf.save(`data-barang-${new Date().toISOString().split('T')[0]}.pdf`);
      setSuccessMessage('[OK] Export PDF berhasil dibuat!');
    } catch (err) {
      console.error('Error export PDF:', err);
      setError('Gagal export PDF: ' + err.message);
    }
  };

  // ============ FUNGSI 7: Export ke Excel ============
  const handleExportExcel = () => {
    try {
      // Prepare data untuk export
      const exportData = barangList.map((barang, index) => ({
        'No': index + 1,
        'Nama Produk': barang.nama,
        'Deskripsi': barang.deskripsi || '-',
        'Harga': barang.harga,
        'Stok': barang.stok,
        'Satuan': barang.satuan || 'pcs',
        'Dibuat': formatDate(barang.created_at),
        'Diubah': formatDate(barang.updated_at)
      }));

      // Buat worksheet dari data
      const worksheet = XLSX.utils.json_to_sheet(exportData);

      // Set column width untuk readability
      const columnWidths = [5, 20, 25, 12, 8, 10, 18, 18];
      worksheet['!cols'] = columnWidths.map(width => ({ wch: width }));

      // Buat workbook baru dan tambahkan worksheet
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Data Barang');

      // Save/download Excel
      XLSX.writeFile(workbook, `data-barang-${new Date().toISOString().split('T')[0]}.xlsx`);
      setSuccessMessage('[OK] Export Excel berhasil dibuat!');
    } catch (err) {
      console.error('Error export Excel:', err);
      setError('Gagal export Excel: ' + err.message);
    }
  };

  // ============ RENDER: Halaman Data Barang ============
  return (
    <div className="data-barang-page-container">
      {/* === MAIN CONTAINER: Halaman data barang === */}
      {/* CSS: padding, background gradient, full viewport height */}

      {/* === SECTION 1: PAGE HEADER & ACTIONS === */}
      {/* Header dengan: judul, info statistik, tombol aksi (Tambah, Export, Refresh) */}
      <div className="page-header">
        {/* === Header Title Section === */}
        {/* Judul halaman + info statistik (total barang, halaman current) */}
        <div className="header-title">
          <h1>Data Barang</h1> {/* Main title: "Data Barang" */}
          {/* Subtitle: Total barang + current page info */}
          <p className="header-subtitle">
            Total: <strong>{barangList.length}</strong> barang | 
            Halaman: <strong>{totalPages > 0 ? currentPage : 0} / {totalPages || 0}</strong>
          </p>
        </div>

        {/* === Header Actions: Buttons untuk aksi utama === */}
        {/* Tombol: Tambah, Export PDF, Export Excel, Refresh */}
        <div className="header-actions">
          {/* Button 1: Tambah Barang - Create new product */}
          {/* onClick={() => navigate('/form')}: Navigate ke form page (mode CREATE) */}
          {/* disabled={isLoading}: Disable saat sedang fetch data */}
          <button 
            className="btn btn-primary"
            onClick={() => navigate('/form')}
            disabled={isLoading}
            title="Tambah data barang baru"
          >
            + Tambah Barang {/* Button text: "Add Product" */}
          </button>

          {/* Button 2: Export PDF */}
          {/* onClick={handleExportPDF}: Call export PDF function */}
          {/* disabled: Disable jika loading atau tidak ada data */}
          <button 
            className="btn btn-secondary"
            onClick={handleExportPDF}
            disabled={isLoading || barangList.length === 0}
            title="Download data dalam format PDF"
          >
            Export PDF {/* Button text: "Export to PDF" */}
          </button>

          {/* Button 3: Export Excel */}
          {/* onClick={handleExportExcel}: Call export Excel function */}
          {/* disabled: Disable jika loading atau tidak ada data */}
          <button 
            className="btn btn-secondary"
            onClick={handleExportExcel}
            disabled={isLoading || barangList.length === 0}
            title="Download data dalam format Excel"
          >
            Export Excel {/* Button text: "Export to Excel" */}
          </button>

          {/* Button 4: Refresh Data */}
          {/* onClick={fetchBarangData}: Refetch data dari Supabase */}
          {/* disabled: Disable saat sedang fetch */}
          <button 
            className="btn btn-secondary"
            onClick={fetchBarangData}
            disabled={isLoading}
            title="Refresh data dari database"
          >
            Refresh {/* Button text: "Refresh data" */}
          </button>
        </div>
      </div>

      {/* === SECTION 2: ERROR MESSAGE (Conditional Rendering) === */}
      {/* Hanya render jika ada error */}
      {error && (
        <div className="alert alert-error">
          {/* Error notification container = red background */}
          <span className="alert-icon">!</span> {/* Icon: exclamation mark */}
          <span>{error}</span> {/* Error message text */}
        </div>
      )}

      {/* === SECTION 3: SUCCESS MESSAGE (Conditional Rendering) === */}
      {/* Hanya render jika ada success message */}
      {successMessage && (
        <div className="alert alert-success">
          {/* Success notification = green background */}
          <span className="alert-icon">OK</span> {/* Icon: "OK" checkmark */}
          <span>{successMessage}</span> {/* Success message text */}
        </div>
      )}

      {/* === SECTION 4: DATA DISPLAY - CONDITIONAL RENDERING === */}
      {/* Tiga kemungkinan render: */}
      {/*   1. Loading state: tampil spinner + loading text */}
      {/*   2. Empty state: tidak ada data → tampil icon + "Tidak Ada Data" + create button */}
      {/*   3. Data table: tampil tabel dengan data + pagination */}

      {/* === LOADING STATE === */}
      {/* Hanya tampil jika sedang fetch dan list masih kosong */}
      {isLoading && barangList.length === 0 ? (
        <div className="loading-state-full">
          {/* Loading container dengan spinner animation */}
          <div className="spinner"></div> {/* CSS animation spinner */}
          <p>Memuat data barang...</p> {/* Loading text */}
        </div>
      ) : paginatedData.length === 0 ? (
        // === EMPTY STATE === //
        // Tampil jika tidak ada data barang di database //
        <div className="empty-state-container">
          {/* Empty state container */}
          <div className="empty-state-icon">[ ]</div> {/* Icon: empty box */}
          <h2>Tidak Ada Data Barang</h2> {/* Title */}
          <p>Mulai dengan menambahkan barang baru menggunakan tombol "+ Tambah Barang"</p> {/* Description */}
          {/* Button to create first item */}
          <button 
            className="btn btn-primary"
            onClick={() => navigate('/form')}
          >
            Tambah Data Pertama {/* "Add First Item" button */}
          </button>
        </div>
      ) : (
        // === DATA TABLE === //
        // Render tabel dengan data barang (paginasi) //
        <div className="table-container">
          {/* Table wrapper for scrolling */}
          <table className="data-table">
            {/* === TABLE HEAD: Kolom headers === */}
            <thead>
              <tr>
                <th>No</th>                    {/* Column: Serial number */}
                <th>Nama Produk</th>           {/* Column: Product name */}
                <th>Deskripsi</th>            {/* Column: Description */}
                <th>Harga</th>                {/* Column: Price */}
                <th>Stok</th>                 {/* Column: Stock quantity */}
                <th>Satuan</th>               {/* Column: Unit (pcs, kg, etc) */}
                <th title="Tanggal dan waktu saat barang pertama kali ditambahkan ke sistem">Dibuat</th>               {/* Column: Created date/time */}
                <th title="Tanggal dan waktu perubahan terakhir barang (jika belum pernah diedit, sama dengan tanggal dibuat)">Diubah Terakhir</th>      {/* Column: Last updated date/time */}
                <th>Aksi</th>                 {/* Column: Action buttons (View/Edit/Delete) */}
              </tr>
            </thead>

            {/* === TABLE BODY: Data rows === */}
            {/* ALUR MAP: */}
            {/* 1. paginatedData = array barang untuk halaman saat ini (max 5 items) */}
            {/* 2. .map() loop untuk render setiap barang jadi <tr> */}
            {/* 3. key={barang.id} = unique identifier untuk React reconciliation (PENTING: gunakan ID, BUKAN index!) */}
            {/* 4. className alternating row colors untuk readability (index % 2 === 0) */}
            {/* */}
            {/* WHY key={barang.id}? */}
            {/* - React pakai key untuk track element identity saat list berubah */}
            {/* - Jika pakai index, React bisa render element yg salah saat delete/reorder */}
            {/* - Contoh: jika key={index}, delete item 1 → item 2 jadi item 1 → React malah update DOM */}
            {/* - key={barang.id} TETAP SAMA walaupun order berubah → React update element yg benar */}
            <tbody>
              {paginatedData.map((barang, index) => (
                <tr key={barang.id} className={index % 2 === 0 ? 'row-even' : 'row-odd'}>
                  {/* === Column: No (Serial Number) === */}
                  {/* startIndex = (currentPage - 1) * itemsPerPage */}
                  {/* Contoh: halaman 2, itemsPerPage 5 → startIndex = 5 */}
                  {/* Jadi row pertama halaman 2 baris nomor = 5 + 0 + 1 = 6 (tepat) */}
                  <td className="col-no">{startIndex + index + 1}</td>
                  
                  {/* === Column: Nama Produk === */}
                  {/* Display: barang.nama dengan <strong> untuk bold styling */}
                  {/* Fungsi: item identifier - produk apa yang ini */}
                  <td className="col-nama">
                    <strong>{barang.nama}</strong>
                  </td>
                  
                  {/* === Column: Deskripsi === */}
                  {/* Deskripsi potentially long text → potong jadi 30 char + "..." */}
                  {/* truncate-text CSS class: */}
                  {/*   - overflow: hidden: potong text yg overflow */}
                  {/*   - text-overflow: ellipsis: show "..." saat text terpotong */}
                  {/*   - white-space: nowrap: single line (tidak wrap ke baris baru) */}
                  {/* title={...} = tooltip yang show full text saat hover */}
                  <td className="col-deskripsi">
                    <span className="truncate-text" title={barang.deskripsi || '-'}>
                      {(barang.deskripsi || '-').length > 30 
                        ? (barang.deskripsi || '-').substring(0, 30) + '...' 
                        : barang.deskripsi || '-'}
                    </span>
                  </td>
                  
                  {/* === Column: Harga === */}
                  {/* Display: harga dalam format Rupiah (IDR) */}
                  {/* formatHarga(barang.harga) = Intl.NumberFormat('id-ID', {currency: 'IDR'}) */}
                  {/* price-badge styling: teal background + currency symbol visual */}
                  <td className="col-harga">
                    <span className="price-badge">{formatHarga(barang.harga)}</span>
                  </td>
                  
                  {/* === Column: Stok === */}
                  {/* Dynamic className based on stock level: */}
                  {/*   - stok-habis (red): barang.stok === 0 (out of stock) */}
                  {/*   - stok-sedikit (yellow): barang.stok < 10 (low stock warning) */}
                  {/*   - stok-tersedia (green): barang.stok >= 10 (plenty in stock) */}
                  {/* Conditional styling alert user tentang stock status */}
                  <td className="col-stok">
                    <span className={`stok-badge ${barang.stok === 0 ? 'stok-habis' : barang.stok < 10 ? 'stok-sedikit' : 'stok-tersedia'}`}>
                      {barang.stok}
                    </span>
                  </td>
                  
                  {/* === Column: Satuan === */}
                  {/* Display unit/satuan produk: pcs, kg, liter, dll */}
                  {/* Fallback ke 'pcs' jika satuan undefined */}
                  <td className="col-satuan">{barang.satuan || 'pcs'}</td>
                  
                  {/* === Column: Dibuat (Created At) === */}
                  {/* Display timestamp formatDate(barang.created_at) */}
                  {/* formatDate = custom function yang format ISO timestamp ke human-readable */}
                  {/* <small> tag = smaller font size untuk timestamp */}
                  {/* title = tooltip yang muncul saat hover: penjelasan kapan barang dibuat */}
                  <td className="col-timestamp">
                    <small title="Tanggal dan waktu kapan barang ini pertama kali ditambahkan ke sistem">{formatDate(barang.created_at)}</small>
                  </td>
                  
                  {/* === Column: Diubah Terakhir (Updated At) === */}
                  {/* Last modification timestamp */}
                  {/* Sama format dengan created_at */}
                  {/* title = tooltip yang muncul saat hover: penjelasan perubahan terakhir */}
                  <td className="col-timestamp">
                    <small title="Tanggal dan waktu terakhir barang ini diubah/diedit (jika belum pernah diedit, sama dengan tanggal dibuat)">{formatDate(barang.updated_at)}</small>
                  </td>
                  
                  {/* === Column: Actions === */}
                  {/* Tiga action buttons: View, Edit, Delete */}
                  {/* disabled={isDeletingId !== null}: disable semua button saat delete process */}
                  {/*   - Cegah double-delete atau user modify data saat delete */}
                  {/* disabled={isDeletingId === barang.id}: disable hanya button delete item ini saat deleting */}
                  {/*   - Show "Hapus..." loading text saat delete process */}
                  <td className="col-actions">
                    <div className="action-buttons">
                      {/* === Button 1: VIEW === */}
                      {/* onClick={() => handleViewBarang(barang)}: Trigger modal untuk lihat detail */}
                      {/* disabled={isDeletingId !== null}: Disable button saat ada delete process */}
                      {/* title: Tooltip yang show saat hover */}
                      <button 
                        className="btn-action btn-view"
                        onClick={() => handleViewBarang(barang)}
                        disabled={isDeletingId !== null}
                        title="Lihat detail barang ini"
                      >
                        View
                      </button>
                      
                      {/* === Button 2: EDIT === */}
                      {/* onClick={() => handleEditBarang(barang.id)}: Navigate ke form page dengan ID */}
                      {/* FormInputPage akan detect ID di URL → mode UPDATE (bukan CREATE) */}
                      {/* disabled: Disable saat ada delete process */}
                      <button 
                        className="btn-action btn-edit"
                        onClick={() => handleEditBarang(barang.id)}
                        disabled={isDeletingId !== null}
                        title="Edit data barang ini"
                      >
                        Edit
                      </button>
                      
                      {/* === Button 3: DELETE === */}
                      {/* onClick={() => handleDeleteBarang(barang.id, barang.nama)}: Trigger delete with confirm */}
                      {/* disabled={isDeletingId === barang.id}: disable HANYA button ini saat delete running */}
                      {/* Dynamic button text: "Hapus" normal, "Hapus..." saat loading */}
                      {/* isDeletingId === barang.id: true saat DELETE request sedang proses */}
                      <button 
                        className="btn-action btn-delete"
                        onClick={() => handleDeleteBarang(barang.id, barang.nama)}
                        disabled={isDeletingId === barang.id}
                        title="Hapus data barang ini (tidak bisa dibatalkan)"
                      >
                        {isDeletingId === barang.id ? 'Hapus...' : 'Hapus'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ============ PAGINATION CONTROLS ============ */}
      {/* Render pagination HANYA jika ada data (barangList.length > 0) */}
      {/* Conditional render: jika kosong, pagination tidak tampil */}
      {barangList.length > 0 && (
        <div className="pagination-container">
          {/* === PAGINATION INFO === */}
          {/* Display text: "Menampilkan X - Y dari Z data" */}
          {/* startIndex = (currentPage - 1) * itemsPerPage */}
          {/* Contoh: */}
          {/*   - Halaman 1, 5 items → "Menampilkan 1 - 5 dari 12 data" */}
          {/*   - Halaman 2, 5 items → "Menampilkan 6 - 10 dari 12 data" */}
          {/*   - Halaman 3, 2 items → "Menampilkan 11 - 12 dari 12 data" (endIndex clamped to last item) */}
          <div className="pagination-info">
            Menampilkan {startIndex + 1} - {Math.min(endIndex, barangList.length)} dari {barangList.length} data
          </div>
          
          <div className="pagination-buttons">
            {/* === BUTTON: PREVIOUS PAGE === */}
            {/* onClick={() => setCurrentPage(currentPage - 1)}: Decrease page number */}
            {/* disabled={currentPage === 1}: Disable saat di halaman pertama (tidak bisa prev) */}
            {/* title: Tooltip untuk UX */}
            <button 
              className="btn-pagination"
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
              title="Halaman sebelumnya"
            >
              ← Sebelumnya
            </button>
            
            {/* === PAGE NUMBER INDICATORS === */}
            {/* Dynamic page buttons: render button untuk setiap halaman */}
            {/* Array.from({ length: totalPages }, (_, i) => i + 1).map(): generate array [1, 2, 3, ...] */}
            {/* Contoh: totalPages=3 → [1, 2, 3] → render 3 buttons */}
            {/* */}
            {/* STYLING LOGIC: */}
            {/* - className={`page-number ${currentPage === page ? 'active' : ''}`} */}
            {/* - active class: blue background, white text (visual indicator of current page) */}
            {/* - onClick={() => setCurrentPage(page)}: Jump langsung ke halaman tertentu */}
            {/* - disabled={isLoading}: Disable semua page button saat fetch data (mencegah rapid click) */}
            <div className="page-indicator">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button 
                  key={page}
                  className={`page-number ${currentPage === page ? 'active' : ''}`}
                  onClick={() => setCurrentPage(page)}
                  disabled={isLoading}
                >
                  {page}
                </button>
              ))}
            </div>

            {/* === BUTTON: NEXT PAGE === */}
            {/* onClick={() => setCurrentPage(currentPage + 1)}: Increase page number */}
            {/* disabled={currentPage === totalPages}: Disable saat di halaman terakhir (tidak bisa next) */}
            <button 
              className="btn-pagination"
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              title="Halaman berikutnya"
            >
              Berikutnya →
            </button>
          </div>
        </div>
      )}

      {/* ============ DETAIL MODAL COMPONENT ============ */}
      {/* Render DetailModal component dengan props: */}
      {/* - barang={selectedBarang}: Data barang untuk ditampilkan di modal detail */}
      {/*   selectedBarang = null jika modal closed, atau barang object jika modal open */}
      {/* - isOpen={isModalOpen}: Boolean state untuk kontrol modal visibility */}
      {/*   DetailModal internally check: if (!isOpen) return null (hide modal) */}
      {/* - onClose={handleCloseModal}: Callback function saat user close modal */}
      {/*   DetailModal trigger: onClose() saat user klik close button atau overlay */}
      {/* */}
      {/* ALUR: */}
      {/* 1. User klik "View" button di table row */}
      {/* 2. handleViewBarang(barang) trigger: setSelectedBarang(barang), setIsModalOpen(true) */}
      {/* 3. DetailModal render dengan barang data + isOpen=true */}
      {/* 4. User klik close button di modal atau click overlay */}
      {/* 5. DetailModal call onClose() callback */}
      {/* 6. handleCloseModal() trigger: setIsModalOpen(false), setSelectedBarang(null) */}
      {/* 7. DetailModal disappear (isOpen=false) */}
      <DetailModal 
        barang={selectedBarang}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />

      {/* ============ STYLING TAMBAHAN (inline) ============ */}
      <style>{`
        .data-barang-page-container {
          padding: 30px 20px;
          background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
          min-height: 100vh;
        }

        .page-header {
          max-width: 1400px;
          margin: 0 auto 30px;
          background: white;
          border-radius: 12px;
          padding: 25px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: nowrap;
          gap: 20px;
        }

        .header-title {
          flex-shrink: 0;
        }

        .header-title h1 {
          margin: 0 0 5px 0;
          color: #2c3e50;
          font-size: 28px;
        }

        .header-subtitle {
          margin: 0;
          color: #7f8c8d;
          font-size: 14px;
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: nowrap;
          flex-shrink: 0;
        }

        .btn {
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          white-space: nowrap;
          letter-spacing: 0.3px;
        }

        .btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .btn-primary {
          padding: 10px 16px;
          background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
          color: white;
          font-size: 14px;
          box-shadow: 0 2px 8px rgba(52, 152, 219, 0.2);
        }

        .btn-primary:hover:not(:disabled) {
          background: linear-gradient(135deg, #2980b9 0%, #1f618d 100%);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(52, 152, 219, 0.3);
        }

        .btn-primary:active:not(:disabled) {
          transform: translateY(0);
          box-shadow: 0 1px 4px rgba(52, 152, 219, 0.2);
        }

        .btn-secondary {
          padding: 10px 16px;
          background: #95a5a6;
          color: white;
          font-size: 14px;
        }

        .btn-secondary:hover:not(:disabled) {
          background: #7f8c8d;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(149, 165, 166, 0.3);
        }

        .alert {
          max-width: 1400px;
          margin: 0 auto 20px;
          padding: 14px 18px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 10px;
          font-weight: 500;
          animation: slideIn 0.3s ease;
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .alert-error {
          background: #f8d7da;
          color: #721c24;
          border: 1px solid #f5c6cb;
        }

        .alert-success {
          background: #d4edda;
          color: #155724;
          border: 1px solid #c3e6cb;
        }

        .table-container {
          max-width: 1400px;
          margin: 0 auto 30px;
          background: white;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          overflow-x: auto;
        }

        .data-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }

        .data-table thead {
          background: #34495e;
          color: white;
          font-weight: 600;
          position: sticky;
          top: 0;
        }

        .data-table th {
          padding: 12px 15px;
          text-align: left;
          border-bottom: 2px solid #ecf0f1;
        }

        .data-table td {
          padding: 12px 15px;
          border-bottom: 1px solid #ecf0f1;
        }

        .row-even {
          background: #f9fafb;
        }

        .row-odd:hover,
        .row-even:hover {
          background: #ecf0f1;
        }

        .col-no {
          font-weight: 600;
          color: #34495e;
          width: 50px;
        }

        .col-nama {
          width: 150px;
          color: #2c3e50;
        }

        .col-deskripsi {
          width: 150px;
          color: #000000;
        }

        .truncate-text {
          display: block;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .col-harga {
          width: 120px;
          text-align: right;
        }

        .price-badge {
          background: #e8f8f5;
          color: #16a085;
          padding: 4px 8px;
          border-radius: 4px;
          font-weight: 600;
          display: inline-block;
        }

        .col-stok {
          width: 80px;
          text-align: center;
        }

        .stok-badge {
          padding: 4px 8px;
          border-radius: 4px;
          font-weight: 600;
          display: inline-block;
          font-size: 13px;
        }

        .stok-tersedia {
          background: #d5f4e6;
          color: #27ae60;
        }

        .stok-sedikit {
          background: #ffeaa7;
          color: #f39c12;
        }

        .stok-habis {
          background: #fadbd8;
          color: #e74c3c;
        }

        .col-satuan {
          width: 80px;
          color: #000000;
        }

        .col-timestamp {
          width: 140px;
          font-size: 12px;
          color: #000000;
        }

        .col-actions {
          width: 160px;
        }

        .action-buttons {
          display: flex;
          gap: 5px;
        }

        .btn-action {
          padding: 6px 10px;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 600;
          transition: all 0.2s ease;
        }

        .btn-view {
          background: #27ae60;
          color: white;
        }

        .btn-view:hover:not(:disabled) {
          background: #229954;
        }

        .btn-edit {
          background: #3498db;
          color: white;
        }

        .btn-edit:hover:not(:disabled) {
          background: #2980b9;
        }

        .btn-delete {
          background: #e74c3c;
          color: white;
        }

        .btn-delete:hover:not(:disabled) {
          background: #c0392b;
        }

        .btn-action:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .pagination-container {
          max-width: 1400px;
          margin: 0 auto;
          background: white;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 20px;
        }

        .pagination-info {
          color: #7f8c8d;
          font-size: 14px;
          font-weight: 500;
        }

        .pagination-buttons {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .btn-pagination {
          padding: 8px 12px;
          background: #3498db;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
          transition: all 0.2s ease;
        }

        .btn-pagination:hover:not(:disabled) {
          background: #2980b9;
        }

        .btn-pagination:disabled {
          background: #bdc3c7;
          cursor: not-allowed;
        }

        .page-indicator {
          display: flex;
          gap: 4px;
        }

        .page-number {
          width: 32px;
          height: 32px;
          padding: 0;
          background: #ecf0f1;
          color: #34495e;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.2s ease;
        }

        .page-number:hover {
          background: #bdc3c7;
        }

        .page-number.active {
          background: #3498db;
          color: white;
        }

        .page-number:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .loading-state-full,
        .empty-state-container {
          max-width: 1400px;
          margin: 0 auto;
          background: white;
          border-radius: 12px;
          padding: 60px 20px;
          text-align: center;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .spinner {
          border: 4px solid #ecf0f1;
          border-top: 4px solid #3498db;
          border-radius: 50%;
          width: 40px;
          height: 40px;
          animation: spin 1s linear infinite;
          margin: 0 auto 20px;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .loading-state-full p {
          color: #7f8c8d;
          margin: 0;
        }

        .empty-state-icon {
          font-size: 60px;
          margin-bottom: 15px;
        }

        .empty-state-container h2 {
          color: #34495e;
          margin: 0 0 10px 0;
        }

        .empty-state-container p {
          color: #7f8c8d;
          margin: 0 0 20px 0;
        }

        @media (max-width: 1024px) {
          .table-container {
            overflow-x: auto;
          }

          .data-table {
            font-size: 12px;
          }

          .data-table th,
          .data-table td {
            padding: 8px 10px;
          }
        }

        @media (max-width: 768px) {
          .page-header {
            flex-direction: column;
            align-items: stretch;
          }

          .header-title {
            flex-shrink: 1;
          }

          .header-actions {
            width: 100%;
            flex-wrap: wrap;
            flex-shrink: 1;
          }

          .pagination-container {
            flex-direction: column;
            align-items: flex-start;
          }

          .pagination-buttons {
            width: 100%;
            justify-content: space-between;
          }

          .page-indicator {
            overflow-x: auto;
            flex-wrap: nowrap;
          }
        }
      `}</style>
    </div>
  );
}
