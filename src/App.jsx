import { useEffect, useState } from 'react'; // Import React hooks untuk state & lifecycle
import './App.css'; // Import styling component ini
import { BarangForm } from './components/BarangForm'; // Reusable component untuk form
import { BarangList } from './components/BarangList'; // Reusable component untuk list barang
import { Login } from './components/Login'; // Reusable component untuk login page
import { Barang } from './models/Barang'; // Import class model dengan validasi
import { addBarang, deleteBarang, getAllBarang, updateBarang } from './services/supabaseClient'; // Service untuk CRUD ke Supabase
import { logoutUser, getCurrentSession, onAuthStateChange } from './services/authService'; // Service untuk authentication

// MAIN COMPONENT: Aplikasi Manajemen Barang dengan Authentication
// Alur kerja:
// 1. Component mount → Check session (apakah user sudah login?)
// 2. Jika belum login → Tampilkan login/register page
// 3. Jika sudah login → Tampilkan dashboard dengan fitur CRUD
// 4. User bisa logout → Kembali ke login page
function App() {
  // ============ AUTHENTICATION STATE ============
  const [user, setUser] = useState(null); // User object jika sudah login, null jika belum
  const [isChecking, setIsChecking] = useState(true); // Loading state saat check session

  // ============ DASHBOARD STATE (data management) ============
  const [barangList, setBarangList] = useState([]); // Daftar semua barang dari database
  const [selectedBarang, setSelectedBarang] = useState(null); // Barang yang sedang di-edit (null = mode tambah)
  const [isLoading, setIsLoading] = useState(false); // Loading state saat fetch data
  const [isDeletingId, setIsDeletingId] = useState(null); // ID barang yang sedang dihapus (untuk loading button)
  const [error, setError] = useState(null); // Pesan error jika operasi gagal
  const [successMessage, setSuccessMessage] = useState(null); // Pesan sukses setelah operasi berhasil

  // ============ LIFECYCLE HOOK 1: Check session saat component mount ============
  // Tujuan: Detect apakah user sudah login sebelumnya (dari localStorage/session)
  // Dependency array kosong [] = hanya run 1x saat component pertama mount
  useEffect(() => {
    checkUserSession(); // Function untuk check session
  }, []);

  // ============ LIFECYCLE HOOK 2: Subscribe ke auth state changes ============
  // Tujuan: Detect ketika user login/logout di tab lain atau window lain
  // Dependency array kosong [] = setup subscription saat component mount, cleanup saat unmount
  useEffect(() => {
    // onAuthStateChange = function dari authService.js
    // Subscribe = listen untuk auth state changes (login/logout)
    const unsubscribe = onAuthStateChange((event, session) => {
      // event = 'SIGNED_IN' / 'SIGNED_OUT' / dll
      // session = session object (user data) atau null

      if (session) {
        // AUTH EVENT: User berhasil login (ada session)
        setUser(session.user); // Update state user
      } else {
        // AUTH EVENT: User logout (tidak ada session)
        setUser(null); // Clear user
      }
    });

    // Return cleanup function: stop listening saat component unmount
    return () => {
      unsubscribe(); // Unsubscribe dari auth state changes
    };
  }, []);

  // ============ LIFECYCLE HOOK 3: Fetch barang saat user login ============
  // Tujuan: Load daftar barang dari database setelah user login
  // Dependency array [user] = run setiap kali user berubah (login/logout)
  useEffect(() => {
    if (user) {
      // Jika user sudah login, fetch barang
      fetchBarangList();
    }
  }, [user]);

  // ============ LIFECYCLE HOOK 4: Clear success message setelah 3 detik ============
  // Dependency array [successMessage] = run setiap kali successMessage berubah
  useEffect(() => {
    if (successMessage) {
      // setTimeout = jalankan function setelah delay
      const timer = setTimeout(() => setSuccessMessage(null), 3000); // Tunggu 3 detik
      return () => clearTimeout(timer); // Cleanup: batalkan timer jika component unmount atau successMessage berubah
    }
  }, [successMessage]);

  // ============ FUNGSI 1: Check session saat app start ============
  // Tujuan: Detect apakah user sudah login sebelumnya (dari browser session/localStorage)
  const checkUserSession = async () => {
    try {
      // getCurrentSession = function dari authService.js
      // Ambil session dari localStorage/browser (Supabase auto-save session)
      const session = await getCurrentSession();

      if (session && session.user) {
        // Session ada: User sudah login sebelumnya
        setUser(session.user); // Update state dengan user data
      } else {
        // Session tidak ada: User belum login
        setUser(null); // User kosong
      }
    } catch (error) {
      // Error saat check session
      console.error('Error checking session:', error);
      setUser(null); // Treat sebagai belum login
      setCurrentPage('login'); // Show login page
    } finally {
      setIsChecking(false); // Selesai check, hide loading
    }
  };

  // ============ FUNGSI 2: Handle login success ============
  // Dipanggil dari Login component saat user login berhasil
  const handleLoginSuccess = (userData) => {
    // userData = user object dari Supabase Auth
    setUser(userData); // Update state user
    setCurrentPage('dashboard'); // Switch ke dashboard page
  };

  // ============ FUNGSI 3: Handle logout ============
  // Dipanggil saat user klik tombol logout
  const handleLogout = async () => {
    try {
      // logoutUser = function dari authService.js
      // Sign out dari Supabase Auth
      await logoutUser();

      // Clear all state
      setUser(null); // Clear user
      setCurrentPage('login'); // Switch ke login page
      setBarangList([]); // Clear barang list
      setSelectedBarang(null); // Clear selected barang
      setError(null); // Clear error
      setSuccessMessage(null); // Clear success message
    } catch (error) {
      // Error saat logout
      setError('Gagal logout: ' + error.message);
    }
  };

  // ============ FUNGSI 4: Fetch semua barang dari Supabase ============
  const fetchBarangList = async () => {
    try {
      setIsLoading(true); // Start loading
      setError(null); // Clear error lama
      const data = await getAllBarang(); // Service call: SELECT * FROM barang
      setBarangList(data); // Simpan ke state
    } catch (err) {
      console.error('Error fetching barang:', err);
      setError(err.message || 'Gagal mengambil data barang');
    } finally {
      setIsLoading(false); // End loading
    }
  };

  // ============ FUNGSI 5: Handle form submit (CREATE/UPDATE barang) ============
  const handleFormSubmit = async (formData) => {
    // formData = {nama, harga, stok, satuan} dari BarangForm component
    try {
      setError(null); // Clear error lama

      if (selectedBarang) {
        // MODE UPDATE: ada barang yang sedang di-edit
        const updatedBarang = await updateBarang(selectedBarang.id, formData); // UPDATE database
        
        // Update state barangList: ganti data lama dengan data baru
        setBarangList(prevList =>
          prevList.map(item =>
            item.id === selectedBarang.id ? updatedBarang : item // Ganti jika ID sama
          )
        );

        setSuccessMessage(`✓ Barang "${formData.nama}" berhasil diperbarui`);
        setSelectedBarang(null); // Clear mode edit
      } else {
        // MODE CREATE: tambah barang baru
        const newBarang = new Barang(formData.nama, formData.harga, formData.stok, formData.satuan);
        const createdBarang = await addBarang(newBarang); // INSERT ke database
        
        // Tambah barang baru ke awal list
        setBarangList(prevList => [createdBarang, ...prevList]);
        
        setSuccessMessage(`✓ Barang "${formData.nama}" berhasil ditambahkan`);
      }
    } catch (err) {
      console.error('Error submitting form:', err);
      setError(err.message || 'Gagal menyimpan barang');
    }
  };

  // ============ FUNGSI 6: Handle edit barang ============
  const handleEdit = (barang) => {
    // barang = Barang object dari BarangItem component
    setSelectedBarang(barang); // Set barang terpilih untuk di-edit
    setError(null); // Clear error
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll ke form
  };

  // ============ FUNGSI 7: Handle cancel edit ============
  const handleCancelEdit = () => {
    setSelectedBarang(null); // Clear barang terpilih (mode edit off)
    setError(null); // Clear error
  };

  // ============ FUNGSI 8: Handle delete barang ============
  const handleDelete = async (id) => {
    // id = ID barang yang akan dihapus
    try {
      setError(null); // Clear error lama
      setIsDeletingId(id); // Set loading state untuk button

      // Cari nama barang untuk pesan sukses
      const barangToDelete = barangList.find(b => b.id === id);
      const barangName = barangToDelete?.nama || 'Barang';

      // DELETE dari database
      await deleteBarang(id); // Service call: DELETE FROM barang WHERE id=?

      // Update state: hapus barang dari list
      setBarangList(prevList => prevList.filter(item => item.id !== id));

      // Clear form jika barang yang dihapus sedang di-edit
      if (selectedBarang?.id === id) {
        setSelectedBarang(null);
      }

      setSuccessMessage(`✓ Barang "${barangName}" berhasil dihapus`);
    } catch (err) {
      console.error('Error deleting barang:', err);
      setError(err.message || 'Gagal menghapus barang');
    } finally {
      setIsDeletingId(null); // Clear loading state
    }
  };

  // ============ LOADING STATE: Saat check session ============
  if (isChecking) {
    // Tampilkan loading screen saat check apakah user sudah login
    return (
      <div className="splash-screen">
        <div className="spinner"></div>
        <p>Memuat aplikasi...</p>
      </div>
    );
  }

  // ============ RENDER: LOGIN PAGE ============
  // Jika user belum login, tampilkan halaman login saja (no registration)
  if (!user) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  // ============ RENDER: DASHBOARD (CRUD PAGE) ============
  // Hanya ditampilkan jika user sudah login (user !== null)
  return (
    <div className="app-container">
      {/* HEADER SECTION: Judul + User info + Logout button */}
      <header className="app-header">
        <div className="header-content">
          <h1>Manajemen Barang Toko</h1>
          <div className="header-actions">
            <span className="user-info">👤 {user.email}</span> {/* Tampilkan email user yang login */}
            <button
              className="btn btn-logout"
              onClick={handleLogout} // Callback untuk logout
              title="Logout dari akun"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="app-main">
        <div className="content-wrapper">
          {/* ERROR MESSAGE */}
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

          {/* SUCCESS MESSAGE */}
          {successMessage && (
            <div className="alert alert-success">
              <span className="alert-icon">✓</span>
              <span className="alert-message">{successMessage}</span>
            </div>
          )}

          {/* FORM SECTION: Reusable BarangForm untuk CREATE/UPDATE */}
          <section className="form-section">
            <BarangForm
              onSubmit={handleFormSubmit}
              initialData={selectedBarang}
              isLoading={isLoading}
            />
            {/* Tombol Batal Edit: hanya tampil saat mode edit */}
            {selectedBarang && (
              <button className="cancel-edit-button" onClick={handleCancelEdit}>
                ← Batal Edit
              </button>
            )}
          </section>

          {/* LIST SECTION: Reusable BarangList untuk tampilkan daftar */}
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

      {/* FOOTER */}
      <footer className="app-footer">
        <p>© 2024 Manajemen Barang Toko - User: {user.email}</p>
      </footer>
    </div>
  );
}

export default App; // Export component agar bisa di-import di file lain
