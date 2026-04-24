/**
 * App Component - Main Application Component
 * 
 * Fungsi: Komponen utama yang mengintegrasikan semua bagian aplikasi
 *         Mengelola state global dan orchestrate data flow
 * 
 * Alur Kerja:
 * 1. Component mount → Fetch semua data barang dari Supabase
 * 2. User submit form → Tambah atau update data ke Supabase
 * 3. Data berubah → Update state dan re-render list
 * 4. User hapus → Delete dari Supabase dan refresh list
 * 5. User edit → Populate form dan enable update mode
 * 
 * State Management:
 * - barangList: Menyimpan semua data barang dari database
 * - selectedBarang: Barang yang sedang di-edit (null jika tambah baru)
 * - isLoading: Loading state saat fetch data
 * - isDeletingId: ID barang yang sedang dihapus (untuk loading state)
 * - error: Error message saat operasi gagal
 */

import { useEffect, useState } from 'react'; // Import React hooks untuk state & lifecycle
import './App.css'; // Import styling component ini
import { BarangForm } from './components/BarangForm'; // Reusable component untuk form
import { BarangList } from './components/BarangList'; // Reusable component untuk list barang
import { Barang } from './models/Barang'; // Import class model dengan validasi
import { addBarang, deleteBarang, getAllBarang, updateBarang } from './services/supabaseClient'; // Service untuk CRUD ke Supabase

function App() {
  // STATE MANAGEMENT (penyimpanan data di component)
  const [barangList, setBarangList] = useState([]); // Daftar semua barang dari database
  const [selectedBarang, setSelectedBarang] = useState(null); // Barang yang sedang di-edit (null = mode tambah)
  const [isLoading, setIsLoading] = useState(true); // Loading state saat fetch data
  const [isDeletingId, setIsDeletingId] = useState(null); // ID barang yang sedang dihapus (untuk loading button)
  const [error, setError] = useState(null); // Pesan error jika operasi gagal
  const [successMessage, setSuccessMessage] = useState(null); // Pesan sukses setelah operasi berhasil

  // LIFECYCLE HOOK: Jalankan saat component pertama kali mount
  // Dependency array kosong [] = hanya run 1x, tidak run lagi
  useEffect(() => {
    fetchBarangList(); // Fetch semua barang dari Supabase saat app start
  }, []); // Empty dependency = run once on mount

  // Otomatis hapus success message setelah 3 detik
  // Dependency [successMessage] = run setiap kali successMessage berubah
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 3000); // Tunggu 3 detik, kemudian clear
      return () => clearTimeout(timer); // Cleanup: batalkan timer jika component unmount
    }
  }, [successMessage]); // Run ulang setiap kali successMessage berubah

  // FUNGSI 1: Fetch semua barang dari Supabase database
  const fetchBarangList = async () => {
    try {
      setIsLoading(true); // Mulai loading (show loading message)
      setError(null); // Clear error lama
      const data = await getAllBarang(); // Service call ke Supabase -> SELECT * FROM barang
      setBarangList(data); // Simpan hasil ke state barangList
    } catch (err) {
      console.error('Error fetching barang list:', err); // Log error untuk debug
      setError(err.message || 'Gagal mengambil data barang'); // Tampilkan error message
    } finally {
      setIsLoading(false); // Selesai loading, hide loading message
    }
  };

  // FUNGSI 2: Handle submit form - CREATE barang baru ATAU UPDATE barang lama
  const handleFormSubmit = async (formData) => {
    // formData dari BarangForm component = {nama, harga, stok, satuan}
    try {
      setError(null); // Clear error lama

      if (selectedBarang) {
        // MODE UPDATE: ada barang yang dipilih (sedang di-edit)
        const updatedBarang = await updateBarang(selectedBarang.id, formData); // UPDATE database
        
        // Update state barangList: ganti barang lama dengan data baru
        setBarangList(prevList =>
          prevList.map(item =>
            item.id === selectedBarang.id ? updatedBarang : item // Ganti jika ID sama, skip jika tidak
          )
        );

        setSuccessMessage(`✓ Barang "${formData.nama}" berhasil diperbarui`); // Show success
        setSelectedBarang(null); // Clear mode edit (form jadi kosong lagi)
      } else {
        // MODE CREATE: tidak ada barang terpilih (tambah barang baru)
        const newBarang = new Barang(formData.nama, formData.harga, formData.stok); // Buat object baru (dari model dengan validasi)
        const createdBarang = await addBarang(newBarang); // INSERT ke database Supabase
        
        // Tambah barang baru ke awal list (newest first)
        setBarangList(prevList => [createdBarang, ...prevList]);
        
        setSuccessMessage(`✓ Barang "${formData.nama}" berhasil ditambahkan`); // Show success
      }
    } catch (err) {
      console.error('Error submitting form:', err); // Log error untuk debug
      setError(err.message || 'Gagal menyimpan barang'); // Show error message
    }
  };

  // FUNGSI 3: Handle klik edit - masukkan data barang ke form untuk di-edit
  const handleEdit = (barang) => {
    // barang = data dari BarangItem component saat user klik "✎ Edit"
    setSelectedBarang(barang); // Set barang yang dipilih (untuk disable form saat edit)
    setError(null); // Clear error message
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll ke atas agar form terlihat
  };

  // FUNGSI 4: Handle batal edit - clear selectedBarang agar form kosong
  const handleCancelEdit = () => {
    setSelectedBarang(null); // Clear selectedBarang (mode edit off -> mode tambah on)
    setError(null); // Clear error message
  };

  // FUNGSI 5: Handle delete - hapus barang dari database dan list
  const handleDelete = async (id) => {
    // id = ID barang yang akan dihapus (dari BarangItem component)
    try {
      setError(null); // Clear error lama
      setIsDeletingId(id); // Set loading state (button akan show "Deleting...")

      // Cari nama barang untuk pesan sukses (opsional, hanya untuk UX)
      const barangToDelete = barangList.find(b => b.id === id); // Cari barang dengan ID ini
      const barangName = barangToDelete?.nama || 'Barang'; // Ambil nama atau fallback "Barang"

      // DELETE dari database Supabase
      await deleteBarang(id); // Service call -> DELETE FROM barang WHERE id=?

      // Update state: hapus barang dari list
      setBarangList(prevList => prevList.filter(item => item.id !== id)); // Filter = keep semua except yang dihapus

      // Jika barang yang dihapus sedang di-edit, clear form
      if (selectedBarang?.id === id) {
        setSelectedBarang(null); // Clear form
      }

      setSuccessMessage(`✓ Barang "${barangName}" berhasil dihapus`); // Show success
    } catch (err) {
      console.error('Error deleting barang:', err); // Log untuk debug
      setError(err.message || 'Gagal menghapus barang'); // Show error
    } finally {
      setIsDeletingId(null); // Clear loading state (button kembali normal)
    }
  };

  return (
    <div className="app-container">
      {/* HEADER SECTION: Judul aplikasi */}
      <header className="app-header">
        <div className="header-content">
          <h1>Manajemen Barang Toko</h1>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="app-main">
        <div className="content-wrapper">
          {/* ERROR MESSAGE: Tampilkan error jika ada error state */}
          {error && (
            <div className="alert alert-error">
              <span className="alert-icon">❌</span>
              <span className="alert-message">{error}</span>
              <button
                className="alert-close"
                onClick={() => setError(null)} // Clear error saat user klik X
              >
                ✕
              </button>
            </div>
          )}

          {/* SUCCESS MESSAGE: Tampilkan success jika ada successMessage state */}
          {successMessage && (
            <div className="alert alert-success">
              <span className="alert-icon">✓</span>
              <span className="alert-message">{successMessage}</span>
            </div>
          )}

          {/* FORM SECTION: Reusable component BarangForm untuk CREATE/UPDATE */}
          <section className="form-section">
            <BarangForm
              onSubmit={handleFormSubmit} // Callback: pass data form ke App saat submit
              initialData={selectedBarang} // Props: pass barang untuk di-edit (null = mode tambah)
              isLoading={isLoading} // Props: pass loading state untuk disable form saat fetch
            />
            {/* Tombol Batal Edit: hanya tampil saat mode edit (selectedBarang !== null) */}
            {selectedBarang && (
              <button className="cancel-edit-button" onClick={handleCancelEdit}>
                ← Batal Edit
              </button>
            )}
          </section>

          {/* LIST SECTION: Reusable component BarangList untuk tampilkan daftar barang */}
          <section className="list-section">
            <BarangList
              barangList={barangList} // Props: pass daftar barang dari state
              onEdit={handleEdit} // Props: callback saat user klik edit (pass fungsi)
              onDelete={handleDelete} // Props: callback saat user klik delete (pass fungsi)
              isLoading={isLoading} // Props: pass loading state untuk tampilkan loading message
              isDeletingId={isDeletingId} // Props: pass ID barang yang sedang dihapus (untuk loading button)
            />
          </section>
        </div>
      </main>

      {/* FOOTER SECTION: Copyright */}
      <footer className="app-footer">
        <p>© 2024 Manajemen Barang Toko</p>
      </footer>
    </div>
  );
}

export default App; // Export component agar bisa di-import di file lain
