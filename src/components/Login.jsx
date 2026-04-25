import { useState } from 'react'; // Import React hooks untuk state management
import { loginUser } from '../services/authService'; // Import auth service untuk login
import './Login.css'; // Import styling untuk login page

// ============ REUSABLE COMPONENT: LOGIN PAGE ============
// TUJUAN:
// - Input form untuk email & password dari user
// - Validasi input di client-side (tidak boleh kosong)
// - Call Supabase Auth untuk authentikasi
// - Pass user data ke parent (App.jsx) jika login berhasil
//
// PROPS dari parent (App.jsx):
// - onLoginSuccess: Callback function dipanggil saat login berhasil
//                   Pass user object dari Supabase Auth
//
// AUTHENTICATION FLOW:
// 1. User submit form dengan email & password
// 2. Client-side validation (email & password tidak kosong)
// 3. Call loginUser() service → send request ke Supabase Auth
// 4. Supabase verify email & password di database
// 5. Jika valid → return user object + session token
// 6. Jika invalid → return error message
// 7. Pass user data ke parent onLoginSuccess callback
// 8. Parent update auth state → trigger dashboard render

export function Login({ onLoginSuccess }) {
  // ============ FORM STATE: Menyimpan input user ============
  const [email, setEmail] = useState(''); // Email input (controlled input)
  const [password, setPassword] = useState(''); // Password input (controlled input)
  
  // ============ UI STATE: Error dan loading messages ============
  const [error, setError] = useState(null); // Error message jika login gagal atau validasi error
  const [isLoading, setIsLoading] = useState(false); // Loading state saat submit (disable button)
  const [successMessage, setSuccessMessage] = useState(null); // Success message setelah login berhasil

  // FUNGSI 1: Handle submit form login
  const handleSubmit = async (e) => {
    e.preventDefault(); // Prevent default form submission
    setError(null); // Clear error lama
    setSuccessMessage(null); // Clear success message lama

    // VALIDASI: Cek field tidak kosong
    if (!email.trim()) {
      setError('Email tidak boleh kosong'); // Tampilkan error
      return; // Stop proses login
    }
    if (!password.trim()) {
      setError('Password tidak boleh kosong'); // Tampilkan error
      return; // Stop proses login
    }

    setIsLoading(true); // Show loading (disable button)

    try {
      // PANGGIL AUTH SERVICE: Login ke Supabase dengan email & password
      // loginUser = function dari authService.js
      const result = await loginUser(email, password);

      if (!result.success) {
        // LOGIN GAGAL: Tampilkan error message dari Supabase
        setError(result.error || 'Login gagal. Periksa email dan password Anda.');
        setIsLoading(false);
        return; // Stop di sini
      }

      // LOGIN BERHASIL: Tampilkan success message
      setSuccessMessage('Login berhasil! Sedang memuat dashboard...');
      
      // Reset form
      setEmail('');
      setPassword('');

      // Tunggu 1 detik kemudian panggil callback onLoginSuccess
      // Callback ini akan dijalankan di parent (App.jsx) untuk update auth state
      setTimeout(() => {
        onLoginSuccess(result.user); // Pass user object ke parent
      }, 1000);
    } catch (error) {
      // UNEXPECTED ERROR: Tampilkan error message
      setError('Terjadi error: ' + error.message);
    } finally {
      setIsLoading(false); // Hide loading
    }
  };

  // FUNGSI 2: Handle input change untuk email field
  const handleEmailChange = (e) => {
    setEmail(e.target.value); // Update state email
    setError(null); // Clear error saat user mulai ketik
  };

  // FUNGSI 3: Handle input change untuk password field
  const handlePasswordChange = (e) => {
    setPassword(e.target.value); // Update state password
    setError(null); // Clear error saat user mulai ketik
  };

  return (
    <div className="login-container">
      <div className="login-box">
        {/* HEADER SECTION */}
        <div className="login-header">
          <h1>Sistem Manajemen Barang Toko</h1>
          <p className="login-subtitle">Silakan login untuk melanjutkan</p>
        </div>

        {/* ERROR MESSAGE: Tampilkan jika ada error */}
        {error && (
          <div className="alert alert-error">
              <span className="alert-icon">Error</span>
            <span className="alert-message">{error}</span>
          </div>
        )}

        {/* SUCCESS MESSAGE: Tampilkan jika login berhasil */}
        {successMessage && (
          <div className="alert alert-success">
              <span className="alert-icon">OK</span>
            <span className="alert-message">{successMessage}</span>
          </div>
        )}

        {/* LOGIN FORM */}
        <form onSubmit={handleSubmit} className="login-form">
          {/* EMAIL INPUT FIELD */}
          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input
              type="email" // HTML5 email validation
              id="email"
              name="email"
              value={email} // Controlled input: value dari state
              onChange={handleEmailChange} // Event: panggil handleEmailChange saat user ketik
              placeholder="Masukkan email Anda..."
              disabled={isLoading} // Disable saat submit/loading
              required // HTML5 validation: field tidak boleh kosong
            />
          </div>

          {/* PASSWORD INPUT FIELD */}
          <div className="form-group">
            <label htmlFor="password">Password *</label>
            <input
              type="password" // HTML5 password field (hide text)
              id="password"
              name="password"
              value={password}
              onChange={handlePasswordChange}
              placeholder="Masukkan password Anda..."
              disabled={isLoading}
              required
            />
          </div>

          {/* SUBMIT BUTTON */}
          <button
            type="submit"
            className="btn btn-login"
            disabled={isLoading} // Disable saat loading
          >
            {isLoading ? 'Sedang login...' : 'Login'} {/* Show loading text atau button text */}
          </button>
        </form>
      </div>

      {/* FOOTER: Informasi tambahan */}
      <div className="login-footer">
        <p>© 2024 Sistem Manajemen Barang Toko - All Rights Reserved</p>
      </div>
    </div>
  );
}
