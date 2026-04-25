import { useState, useEffect } from 'react'; // React hooks untuk state & lifecycle
import { useParams, useNavigate } from 'react-router-dom'; // Router hooks untuk mendapatkan params & navigate
import { BarangForm } from '../components/BarangForm'; // Komponen form input
import { Barang } from '../models/Barang'; // Model class untuk validasi
import { addBarang, updateBarang, getAllBarang } from '../services/supabaseClient'; // Service untuk CRUD
import '../components/BarangForm.css'; // Styling

// ============ HALAMAN: FORM INPUT BARANG ============
// TUJUAN:
// - Halaman terpisah untuk input data barang baru (CREATE)
// - Halaman terpisah untuk edit data barang existing (UPDATE)
// - Menampilkan form dan handle submission ke Supabase
// - Tampilkan notifikasi sukses tanpa redirect otomatis
//
// ALUR:
// 1. User navigasi ke halaman ini dari halaman data barang
// 2. Jika mode CREATE (path: /form) → form kosong
// 3. Jika mode UPDATE (path: /form/:id) → form populate dengan data dari DB
// 4. User isi form
// 5. User klik Simpan
// 6. Validasi di client-side
// 7. Jika valid → submit ke Supabase
// 8. Supabase buat/update record di database
// 9. Tampilkan notifikasi sukses
// 10. User masih di halaman form (tidak redirect otomatis)

export function FormInputPage() {
  // ============ ROUTER HOOKS ============
  // useParams() = ambil parameter dari URL (/form/:id)
  // id akan ada jika user edit data, undefined jika create data baru
  const { id } = useParams();
  
  // useNavigate() = hook untuk programmatic navigation
  // Gunakan untuk navigate ke halaman lain setelah operasi selesai
  const navigate = useNavigate();

  // ============ FORM STATE ============
  // selectedBarang = data barang yang sedang diedit (null = mode create/form kosong)
  const [selectedBarang, setSelectedBarang] = useState(null);
  
  // isLoading = true saat fetch data dari DB (mode edit) atau submit ke DB
  const [isLoading, setIsLoading] = useState(false);
  
  // error = pesan error jika fetch/submit gagal
  const [error, setError] = useState(null);
  
  // successMessage = pesan sukses setelah berhasil tambah/edit
  const [successMessage, setSuccessMessage] = useState(null);

  // ============ LIFECYCLE: Fetch data barang jika mode EDIT ============
  // Dependency [id] = run setiap kali id berubah (saat user navigasi ke halaman)
  // Jika ada id di URL = mode edit, fetch data dari DB
  // Jika tidak ada id = mode create, form kosong
  useEffect(() => {
    if (id) {
      // Mode EDIT: Fetch data barang dari database menggunakan ID
      fetchBarang();
    } else {
      // Mode CREATE: Clear selected barang agar form kosong
      setSelectedBarang(null);
    }
  }, [id]);

  // ============ LIFECYCLE: Auto-hide success message setelah 4 detik ============
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  // ============ FUNGSI 1: Fetch data barang dari DB (mode edit) ============
  const fetchBarang = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Ambil semua barang dan cari yang sesuai dengan ID
      const barangList = await getAllBarang();
      const barang = barangList.find(b => b.id === id);

      if (barang) {
        // Data barang ditemukan
        setSelectedBarang(barang);
      } else {
        // Data barang tidak ditemukan
        setError('Data barang tidak ditemukan');
        // Redirect ke halaman data barang setelah 2 detik
        setTimeout(() => navigate('/data-barang'), 2000);
      }
    } catch (err) {
      // Error saat fetch dari Supabase
      console.error('Error fetch barang:', err);
      setError('Gagal memuat data barang: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // ============ FUNGSI 2: Handle form submission (CREATE atau UPDATE) ============
  // Parameter formData = object dengan field {nama, harga, stok, satuan}
  const handleFormSubmit = async (formData) => {
    try {
      setIsLoading(true);
      setError(null);

      if (id) {
        // Mode UPDATE: Edit data barang existing
        // Update data di database dengan parameter yang baru
        await updateBarang(id, {
          nama: formData.nama,
          deskripsi: formData.deskripsi, // Tambahkan deskripsi produk
          harga: parseFloat(formData.harga), // Konversi string ke number
          stok: parseInt(formData.stok, 10), // Konversi string ke integer
          satuan: formData.satuan,
          // updated_at otomatis diupdate oleh Supabase (via trigger)
        });

        // Fetch ulang data untuk memastikan data terbaru (terutama created_at & updated_at)
        const barangList = await getAllBarang();
        const updatedBarang = barangList.find(b => b.id === id);
        setSelectedBarang(updatedBarang);

        // Tampilkan notifikasi sukses (tanpa redirect)
        setSuccessMessage('[OK] Data barang berhasil diperbarui!');
      } else {
        // Mode CREATE: Tambah barang baru
        // Buat instance Barang dengan field lengkap (nama, deskripsi, harga, stok, satuan)
        const newBarang = new Barang(
          formData.nama,
          parseFloat(formData.harga),
          parseInt(formData.stok, 10),
          formData.satuan,
          formData.deskripsi // Tambahkan deskripsi produk
        );

        // Validasi data sebelum submit ke Supabase
        if (!newBarang.isValid()) {
          setError('Data barang tidak valid');
          return;
        }

        // Insert data ke database Supabase
        await addBarang(newBarang);

        // Tampilkan notifikasi sukses (tanpa redirect)
        setSuccessMessage('[OK] Data barang berhasil ditambahkan!');

        // Clear form untuk input data baru
        setSelectedBarang(null);
      }
    } catch (err) {
      // Error saat submit ke Supabase
      console.error('Error submit form:', err);
      setError('Gagal menyimpan data: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // ============ RENDER: Halaman Form ============
  return (
    <div className="form-input-page-container">
      {/* === MAIN CONTAINER: Halaman Form Input Barang === */}
      {/* CSS: Padding, background gradient, min-height full viewport */}
      
      <div className="form-page-wrapper">
        {/* === PAGE WRAPPER: White box container dengan form === */}
        {/* CSS: max-width 600px, centered, shadow, padding */}

        {/* === SECTION 1: HEADER dengan judul + back button === */}
        {/* Judul dinamis: "Edit Data Barang" (mode edit) atau "+ Tambah Data Barang Baru" (mode create) */}
        <div className="form-page-header">
          {/* Judul halaman dinamis berdasarkan mode */}
          {/* id exist = mode EDIT → "Edit Data Barang" */}
          {/* id not exist = mode CREATE → "+ Tambah Data Barang Baru" */}
          <h1>{id ? 'Edit Data Barang' : '+ Tambah Data Barang Baru'}</h1>
          
          {/* Back button: Klik → navigate kembali ke halaman daftar barang */}
          {/* onClick={() => navigate('/data-barang')}: Router navigation */}
          {/* disabled={isLoading}: Disable button saat form sedang load/submit */}
          <button 
            className="btn-back-to-list" 
            onClick={() => navigate('/data-barang')}
            disabled={isLoading}
          >
            ← Lihat Daftar Barang {/* Text: back arrow + "Lihat Daftar Barang" */}
          </button>
        </div>

        {/* === SECTION 2: ERROR MESSAGE (Conditional Rendering) === */}
        {/* Hanya render jika ada error (error state !== null) */}
        {/* Jenis error: network error, validation error, Supabase error, dll */}
        {error && (
          <div className="alert alert-error">
            {/* Error container = red/pink background */}
            <span className="alert-icon">!</span> {/* Icon: exclamation mark */}
            <span>{error}</span> {/* Error message text */}
          </div>
        )}

        {/* === SECTION 3: SUCCESS MESSAGE (Conditional Rendering) === */}
        {/* Hanya render jika ada success message (successMessage state !== null) */}
        {/* Auto-hide setelah 4 detik (via useEffect cleanup) */}
        {/* Ditampilkan saat: */}
        {/*   - Barang baru berhasil ditambahkan                                */}
        {/*   - Barang existing berhasil diupdate                              */}
        {successMessage && (
          <div className="alert alert-success">
            {/* Success container = green background */}
            <span className="alert-icon">OK</span> {/* Icon: "OK" / checkmark */}
            <span>{successMessage}</span> {/* Success message text */}
          </div>
        )}

        {/* === SECTION 4: FORM COMPONENT (Conditional Rendering) === */}
        {/* Dua kemungkinan render: */}
        {/*   1. Loading state: tampil "Memuat data barang..." text */}
        {/*   2. Form ready: render BarangForm component (reusable) */}
        
        {/* Loading state: saat fetch data barang existing (mode edit) */}
        {/* isLoading && id = true jika sedang load data untuk edit */}
        {isLoading && id ? (
          // LOADING PLACEHOLDER: Show loading message saat fetch data barang
          // Alasan: user tahu sistem sedang process, tidak blank screen
          <div className="form-loading">
            <p>Memuat data barang...</p> {/* Loading text */}
          </div>
        ) : (
          // FORM COMPONENT: Render BarangForm (reusable child component)
          // Props:
          //   - onSubmit: callback saat user submit form (CREATE atau UPDATE)
          //   - initialData: null (mode create) atau Barang object (mode edit)
          //   - isLoading: true saat form sedang submit ke Supabase
          <BarangForm
            onSubmit={handleFormSubmit}
            initialData={selectedBarang}
            isLoading={isLoading}
          />
        )}
      </div>

      {/* === INLINE CSS STYLING === */}
      {/* CSS embedded di component dengan <style> tag */}
      {/* Meliputi: container, wrapper, header, buttons, alerts, responsive styles */}
      <style>{`
        .form-input-page-container {
          padding: 30px 20px;
          background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
          min-height: 100vh;
        }

        .form-page-wrapper {
          max-width: 600px;
          margin: 0 auto;
          background: white;
          border-radius: 12px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
          padding: 30px;
        }

        .form-page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
          padding-bottom: 20px;
          border-bottom: 2px solid #e9ecef;
        }

        .form-page-header h1 {
          margin: 0;
          color: #2c3e50;
          font-size: 24px;
        }

        .btn-back-to-list {
          padding: 10px 16px;
          background: #6c757d;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 14px;
          transition: all 0.3s ease;
        }

        .btn-back-to-list:hover:not(:disabled) {
          background: #5a6268;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        }

        .btn-back-to-list:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .alert {
          padding: 12px 16px;
          border-radius: 6px;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 10px;
          font-weight: 500;
        }

        .alert-icon {
          font-size: 18px;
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

        .form-loading {
          text-align: center;
          padding: 40px;
          color: #6c757d;
          font-size: 16px;
        }

        @media (max-width: 600px) {
          .form-page-wrapper {
            padding: 20px;
          }

          .form-page-header {
            flex-direction: column;
            gap: 15px;
            align-items: flex-start;
          }

          .form-page-header h1 {
            font-size: 20px;
          }
        }
      `}</style>
    </div>
  );
}
