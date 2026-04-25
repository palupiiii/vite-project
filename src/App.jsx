import { useEffect, useState } from 'react'; // Import React hooks untuk state & lifecycle
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'; // Router untuk page navigation
import './App.css'; // Import styling component ini
import { Login } from './components/Login'; // Reusable component untuk login page
import { FormInputPage } from './pages/FormInputPage'; // Halaman form input barang
import { DataBarangPage } from './pages/DataBarangPage'; // Halaman daftar barang
import { logoutUser, getCurrentSession, onAuthStateChange } from './services/authService'; // Service untuk authentication

// ============ PENJELASAN ALUR APLIKASI DENGAN SUPABASE & ROUTING ============
//
// FLOW UTAMA:
// 1. User login di halaman login dengan email & password
// 2. Supabase Auth verify credentials
// 3. Jika valid, return session + user data
// 4. React state update dengan user data → tampilkan navbar + routing
// 5. Routing menggunakan React Router:
//    - /form → FormInputPage (untuk CREATE barang baru)
//    - /form/:id → FormInputPage (untuk UPDATE barang existing)
//    - /data-barang → DataBarangPage (untuk tampilkan daftar dengan CRUD & export)
// 6. Di setiap halaman, user bisa:
//    - CREATE: Tambah barang baru via FormInputPage
//    - READ: Lihat daftar barang di DataBarangPage
//    - UPDATE: Edit barang via FormInputPage dengan parameter ID
//    - DELETE: Hapus barang dari DataBarangPage
//    - EXPORT: Download data ke PDF atau Excel di DataBarangPage
// 7. Setiap aksi CRUD langsung go ke Supabase via services
// 8. Database return data yang sudah diubah (beserta id, created_at, updated_at)
// 9. React state update dengan data baru → UI re-render otomatis
// 10. User lihat perubahan di layar secara real-time
//
// STRUKTUR ROUTING:
// App.jsx (root + auth check)
//   ├── Login (jika belum login)
//   └── Router (jika sudah login)
//       ├── /form → FormInputPage (mode CREATE)
//       ├── /form/:id → FormInputPage (mode UPDATE)
//       └── /data-barang → DataBarangPage (READ + DELETE + EXPORT)

// MAIN COMPONENT: Aplikasi Manajemen Barang dengan Authentication & Routing
function App() {
  // ============ AUTHENTICATION STATE ============
  const [user, setUser] = useState(null); // User object jika sudah login, null jika belum
  const [isChecking, setIsChecking] = useState(true); // Loading state saat check session

  // ============ LIFECYCLE HOOK 1: Check session saat component mount ============
  // Tujuan: Detect apakah user sudah login sebelumnya (session disimpan di localStorage oleh Supabase)
  // Dependency array kosong [] = hanya run 1x saat component pertama mount (tidak run lagi)
  useEffect(() => {
    checkUserSession();
  }, []);

  // ============ LIFECYCLE HOOK 2: Subscribe ke auth state changes ============
  // Tujuan: Detect ketika user login/logout (event real-time dari Supabase)
  // Dependency array kosong [] = setup subscription saat mount, cleanup saat unmount
  useEffect(() => {
    // onAuthStateChange = function dari authService.js
    // Subscribe = listen untuk auth state changes (login/logout events)
    const unsubscribe = onAuthStateChange((event, session) => {
      // event = 'SIGNED_IN' / 'SIGNED_OUT' / 'PASSWORD_RECOVERY', dll
      // session = session object (user data) atau null

      if (session) {
        // AUTH EVENT: User berhasil login (ada session dari Supabase)
        setUser(session.user); // Update state user dengan data dari Supabase
      } else {
        // AUTH EVENT: User logout (tidak ada session)
        setUser(null); // Clear user state
      }
    });

    // Return cleanup function: stop listening saat component unmount
    return () => {
      unsubscribe(); // Unsubscribe dari auth state changes (stop listening)
    };
  }, []);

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
        // Tidak ada session: User belum login
        setUser(null); // User state tetap null
      }
    } catch (err) {
      console.error('[WARNING] Error checking session:', err);
      // Set user ke null jika ada error (assume user belum login)
      setUser(null);
    } finally {
      // Stop loading (hide splash screen)
      setIsChecking(false);
    }
  };

  // ============ FUNGSI 2: Handle login success ============
  // Callback dari Login component saat user berhasil login
  // Note: Auth state update akan trigger via onAuthStateChange hook
  // So setUser dipanggil otomatis dari subscription
  const handleLoginSuccess = () => {
    // onAuthStateChange hook akan otomatis trigger dan update user state
    // Jadi tidak perlu set user state di sini
    console.log('[AUTH] User berhasil login, menunggu auth state update...');
  };

  // ============ FUNGSI 3: Handle logout ============
  // Callback untuk logout user
  const handleLogout = async () => {
    try {
      // Confirm sebelum logout
      const isConfirmed = window.confirm('Yakin logout dari akun?');
      if (!isConfirmed) return;

      // logoutUser = function dari authService.js
      // Ini menghapus session dari Supabase Auth
      await logoutUser();

      // Setelah logout, onAuthStateChange hook akan trigger callback dengan session=null
      // Ini akan otomatis update setUser(null)
      console.log('[AUTH] User berhasil logout');
    } catch (err) {
      console.error('[ERROR] Error logout:', err);
      alert('Gagal logout: ' + err.message);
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

  // ============ RENDER: MAIN APP WITH ROUTING ============
  // Hanya ditampilkan jika user sudah login (user !== null)
  // Gunakan Router untuk setup routing antar halaman
  return (
    <Router>
      <div className="app-container">
        {/* ============ HEADER: Navbar dengan user info & logout button ============ */}
        {/* Header terbuka saat component render (user sudah login) */}
        {/* Menampilkan: App title, user email, logout button */}
        <header className="app-header">
          <div className="header-content">
            {/* === App Title === */}
            {/* Main title aplikasi untuk identifikasi */}
            <h1>Manajemen Barang Toko</h1>
            
            {/* === Header Actions: User info + Logout button === */}
            {/* Display current user email (dari user object) */}
            {/* Logout button untuk user logout dengan confirmation */}
            <div className="header-actions">
              {/* === User Info Display === */}
              {/* Show logged-in user email untuk confirmation */}
              {/* user.email = email dari session object setelah login berhasil */}
              <span className="user-info">User: {user.email}</span>
              
              {/* === Logout Button === */}
              {/* onClick={handleLogout}: Trigger logout function dengan confirmation */}
              {/* handleLogout call logoutUser() service untuk clear session */}
              {/* Setelah logout, onAuthStateChange hook trigger callback dengan session=null */}
              {/* Ini auto-update setUser(null) → redirect ke login page */}
              <button
                className="btn btn-logout"
                onClick={handleLogout}
                title="Logout dari akun"
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        {/* ============ MAIN CONTENT: Routes untuk navigasi antar halaman ============ */}
        {/* React Router dynamic routing setup */}
        {/* Routes = container untuk semua route definition */}
        {/* Setiap Route = mapping antara URL path dengan component yang render */}
        <main className="app-main">
          <Routes>
            {/* === ROUTE 1: CREATE BARANG (Form Input tanpa ID) === */}
            {/* Path: /form */}
            {/* Component: FormInputPage tanpa parameter ID */}
            {/* FormInputPage akan detect: tidak ada ID di URL → mode CREATE (form baru) */}
            {/* User bisa input nama, deskripsi, harga, stok, satuan → submit ke Supabase */}
            <Route path="/form" element={<FormInputPage />} />

            {/* === ROUTE 2: UPDATE BARANG (Form Input dengan ID) === */}
            {/* Path: /form/:id */}
            {/*   :id = URL parameter variable (React Router dynamic routing) */}
            {/*   Contoh: /form/123abc → id = "123abc" */}
            {/* Component: FormInputPage dengan parameter ID */}
            {/* FormInputPage akan: */}
            {/*   1. Get ID dari URL via useParams hook */}
            {/*   2. Fetch barang data dari Supabase WHERE id = ? */}
            {/*   3. Populate form dengan existing data */}
            {/*   4. User edit data → submit UPDATE query ke Supabase */}
            {/* React Router otomatis extract parameter & pass via useParams hook */}
            <Route path="/form/:id" element={<FormInputPage />} />

            {/* === ROUTE 3: DAFTAR BARANG (READ + DELETE + EXPORT) === */}
            {/* Path: /data-barang */}
            {/* Component: DataBarangPage untuk tampilkan tabel dengan fitur: */}
            {/*   - Fetch & display semua barang dari Supabase */}
            {/*   - Pagination (max 5 per halaman) */}
            {/*   - Action buttons: View detail (modal), Edit (navigate to /form/:id), Delete */}
            {/*   - Export to PDF & Excel */}
            {/*   - Refresh data button */}
            <Route path="/data-barang" element={<DataBarangPage />} />

            {/* === ROUTE DEFAULT: REDIRECT ROOT TO /data-barang === */}
            {/* Path: / (root / home page) */}
            {/* Behavior: Redirect ke /data-barang menggunakan Navigate component */}
            {/* replace={true}: Replace history entry (prevent back button ke root) */}
            {/* Alasan: Setiap user login, redirect langsung ke daftar barang */ }
            {/*         (tidak perlu landing page di root) */}
            <Route path="/" element={<Navigate to="/data-barang" replace />} />

            {/* === ROUTE 404: 404 NOT FOUND FALLBACK === */}
            {/* Path: * (wildcard = any path tidak match route di atas) */}
            {/* Behavior: Redirect ke /data-barang sebagai fallback */}
            {/* Alasan: Jika user navigasi ke path invalid (misal /invalid-page) */}
            {/*         Redirect ke daftar barang (safe default page) */}
            <Route path="*" element={<Navigate to="/data-barang" replace />} />
          </Routes>
        </main>

        {/* ============ FOOTER ============ */}
        {/* Simple footer dengan copyright & attribution */}
        <footer className="app-footer">
          <p>© 2026 Manajemen Barang Toko - Powered by Supabase & React</p>
        </footer>
      </div>
    </Router>
  );
}

export default App; // Export component agar bisa di-import di file lain
