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

import { useEffect, useState } from 'react';
import './App.css';
import { BarangForm } from './components/BarangForm';
import { BarangList } from './components/BarangList';
import { Barang } from './models/Barang';
import { addBarang, deleteBarang, getAllBarang, updateBarang } from './services/supabaseClient';

function App() {
  const [barangList, setBarangList] = useState([]);
  const [selectedBarang, setSelectedBarang] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeletingId, setIsDeletingId] = useState(null);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  /**
   * Fetch semua data barang dari database saat component mount
   */
  useEffect(() => {
    fetchBarangList();
  }, []);

  /**
   * Clear success message setelah 3 detik
   */
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  /**
   * Mengambil semua data barang dari Supabase
   */
  const fetchBarangList = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getAllBarang();
      setBarangList(data);
    } catch (err) {
      console.error('Error fetching barang list:', err);
      setError(err.message || 'Gagal mengambil data barang');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handle form submit untuk tambah atau update barang
   * @param {object} formData - Data dari form {nama, harga, stok}
   */
  const handleFormSubmit = async (formData) => {
    try {
      setError(null);

      if (selectedBarang) {
        // Mode UPDATE
        const updatedBarang = await updateBarang(selectedBarang.id, formData);
        
        // Update barangList dengan data yang sudah di-update
        setBarangList(prevList =>
          prevList.map(item =>
            item.id === selectedBarang.id ? updatedBarang : item
          )
        );

        setSuccessMessage(`✓ Barang "${formData.nama}" berhasil diperbarui`);
        setSelectedBarang(null);
      } else {
        // Mode CREATE
        const newBarang = new Barang(formData.nama, formData.harga, formData.stok);
        const createdBarang = await addBarang(newBarang);
        
        // Tambah ke barangList
        setBarangList(prevList => [createdBarang, ...prevList]);
        
        setSuccessMessage(`✓ Barang "${formData.nama}" berhasil ditambahkan`);
      }
    } catch (err) {
      console.error('Error submitting form:', err);
      setError(err.message || 'Gagal menyimpan barang');
    }
  };

  /**
   * Handle edit barang
   * @param {Barang} barang - Barang yang akan di-edit
   */
  const handleEdit = (barang) => {
    setSelectedBarang(barang);
    setError(null);
    // Scroll ke atas untuk fokus ke form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /**
   * Handle cancel edit
   */
  const handleCancelEdit = () => {
    setSelectedBarang(null);
    setError(null);
  };

  /**
   * Handle delete barang
   * @param {number} id - ID barang yang akan dihapus
   */
  const handleDelete = async (id) => {
    try {
      setError(null);
      setIsDeletingId(id);

      // Cari nama barang untuk success message
      const barangToDelete = barangList.find(b => b.id === id);
      const barangName = barangToDelete?.nama || 'Barang';

      // Delete dari database
      await deleteBarang(id);

      // Hapus dari barangList
      setBarangList(prevList => prevList.filter(item => item.id !== id));

      // Jika barang yang dihapus adalah yang sedang di-edit, clear selection
      if (selectedBarang?.id === id) {
        setSelectedBarang(null);
      }

      setSuccessMessage(`✓ Barang "${barangName}" berhasil dihapus`);
    } catch (err) {
      console.error('Error deleting barang:', err);
      setError(err.message || 'Gagal menghapus barang');
    } finally {
      setIsDeletingId(null);
    }
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <h1>Manajemen Barang Toko</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="app-main">
        <div className="content-wrapper">
          {/* Error Message */}
          {error && (
            <div className="alert alert-error">
              <span className="alert-icon">❌</span>
              <span className="alert-message">{error}</span>
              <button
                className="alert-close"
                onClick={() => setError(null)}
              >
                ✕
              </button>
            </div>
          )}

          {/* Success Message */}
          {successMessage && (
            <div className="alert alert-success">
              <span className="alert-icon">✓</span>
              <span className="alert-message">{successMessage}</span>
            </div>
          )}

          {/* Form Section */}
          <section className="form-section">
            <BarangForm
              onSubmit={handleFormSubmit}
              initialData={selectedBarang}
              isLoading={isLoading}
            />
            {selectedBarang && (
              <button className="cancel-edit-button" onClick={handleCancelEdit}>
                ← Batal Edit
              </button>
            )}
          </section>

          {/* List Section */}
          <section className="list-section">
            <BarangList
              barangList={barangList}
              onEdit={handleEdit}
              onDelete={handleDelete}
              isLoading={isLoading}
              isDeletingId={isDeletingId}
            />
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <p>© 2024 Manajemen Barang Toko</p>
      </footer>
    </div>
  );
}

export default App;
