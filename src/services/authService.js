// ============ SERVICE LAYER: AUTHENTICATION DENGAN SUPABASE AUTH ============
// TUJUAN:
// - Handle semua operasi authentication (login, logout, register, session check)
// - Separasi antara UI logic dan authentication logic (clean architecture)
// - Reusable di berbagai component
//
// SERVICE PATTERN (Best Practice Architecture):
// - Service = layer untuk handle business logic & external API calls
// - Component = layer untuk UI & user interaction
// - Model = layer untuk data structure & validation
// - Benefit: code lebih organized, easier to test, easier to maintain
//
// AUTHENTICATION FLOW:
// 1. User input email & password di Login component
// 2. Click submit → call loginUser() dari authService
// 3. loginUser() send request ke Supabase Auth
// 4. Supabase verify credentials di auth database
// 5. Jika valid → return user object + session token (simpan di localStorage otomatis)
// 6. Jika invalid → return error message
// 7. Service return result ke Login component
// 8. Login component pass ke parent (App.jsx)
// 9. Parent update state → trigger dashboard render (auth success)

import { supabase } from './supabaseClient'; // Gunakan Supabase client yang sudah dibuat

// ============ READ-ONLY USERS CONFIGURATION ============
// Daftar email user yang hanya bisa VIEW (tidak bisa edit/delete)
// Format: array of email strings (lowercase)
const READ_ONLY_USERS = [
  'user@company.com' // User ini hanya bisa view data barang
];

// ============ FUNGSI UTILITY: Check apakah user adalah READ-ONLY ============
// Parameter: email (string) - email user yang dicek
// Return: boolean - true jika user read-only, false jika bisa edit
export function isUserReadOnly(email) {
  // Jika email undefined/null, treat sebagai tidak read-only (untuk safety)
  if (!email) return false;
  
  // Bandingkan email dengan lowercase untuk case-insensitive matching
  return READ_ONLY_USERS.includes(email.toLowerCase());
}

// ============ FUNGSI 1: LOGIN - Authenticate user dengan email & password ============
// Parameter:
//   - email (string): Email user untuk login
//   - password (string): Password user untuk login
// Return: {success, user, message/error}
//   - success: Boolean - true jika login berhasil, false jika gagal
//   - user: User object dari Supabase Auth (id, email, created_at) atau null jika gagal
//   - message/error: String - pesan sukses atau error untuk ditampilkan di UI
// 
// AUTHENTICATION FLOW:
// 1. User input email & password → send ke service
// 2. Service kirim ke Supabase Auth endpoint (signInWithPassword)
// 3. Supabase verify: cek apakah email terdaftar dan password match
// 4. Jika match → return user object + session token
// 5. Browser localStorage auto-save session (oleh Supabase SDK)
// 6. Service return {success: true, user: {...}} ke component
// 7. Component update state → trigger onAuthStateChange → show dashboard
export async function loginUser(email, password) {
  try {
    // === SUPABASE AUTH: Sign In dengan email & password ===
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email, // String: email user yang akan login
      password: password // String: password user yang akan login
    });

    // === ERROR HANDLING: Jika email tidak ada atau password salah ===
    if (error) {
      throw new Error(error.message); // error.message: "Invalid login credentials" dll
    }

    // === SUCCESS: Login berhasil ===
    // data.user = User object dari Supabase Auth
    //   - id (UUID): unique identifier user
    //   - email (string): email user
    //   - created_at (timestamp): waktu akun dibuat
    //   - dll (metadata lainnya)
    return {
      success: true, // Flag: login berhasil
      user: data.user, // User object dari Supabase
      message: 'Login berhasil!' // Pesan sukses
    };
  } catch (error) {
    // === ERROR HANDLING: Catch error dari try block ===
    console.error('Login error:', error.message); // Log untuk debug (jangan tampil ke user)
    return {
      success: false, // Flag: login gagal
      error: error.message, // Error message untuk ditampilkan di UI (contoh: "Invalid login credentials")
      user: null
    };
  }
}

// ============ FUNGSI 2: REGISTER - Create user akun baru (Sign Up) ============
// Parameter:
//   - email (string): Email untuk akun baru (harus unique)
//   - password (string): Password untuk akun baru
// Return: {success, user, message/error}
// 
// CATATAN:
// - Fungsi ini optional (tidak wajib untuk aplikasi ini)
// - Bisa digunakan jika ada fitur "Sign Up" di login page
// - Supabase otomatis hash password sebelum simpan di database
// 
// REGISTRATION FLOW:
// 1. User input email & password → send ke service
// 2. Service kirim ke Supabase Auth endpoint (signUp)
// 3. Supabase create akun baru dengan email yang unique
// 4. Password di-hash (security) sebelum disimpan
// 5. Return user object dengan id dan email
export async function registerUser(email, password) {
  try {
    // === SUPABASE AUTH: Sign Up / Register akun baru ===
    const { data, error } = await supabase.auth.signUp({
      email: email, // String: email untuk akun baru (harus unique, tidak boleh duplicate)
      password: password // String: password untuk akun baru (akan di-hash oleh Supabase)
    });

    // === ERROR HANDLING: Jika email sudah terdaftar atau format invalid ===
    if (error) {
      throw new Error(error.message); // error.message: "User already registered" dll
    }

    // === SUCCESS: Registrasi berhasil ===
    return {
      success: true, // Flag: registrasi berhasil
      user: data.user, // User object dari Supabase
      message: 'Registrasi berhasil! Silakan cek email untuk verifikasi.' // Pesan sukses
    };
  } catch (error) {
    // === ERROR HANDLING ===
    console.error('Register error:', error.message);
    return {
      success: false,
      error: error.message,
      user: null
    };
  }
}

// ============ FUNGSI 3: LOGOUT - Sign out user dan hapus session ============
// Parameter: none
// Return: void / throw error
// 
// LOGOUT FLOW:
// 1. Component call logoutUser()
// 2. Service call Supabase Auth endpoint (signOut)
// 3. Supabase invalidate session token di server
// 4. Browser localStorage auto-delete session (oleh Supabase SDK)
// 5. Component detect session change via onAuthStateChange callback
// 6. React state update isLoggedIn=false → render login page
// 7. User kembali ke login form
export async function logoutUser() {
  try {
    // === SUPABASE AUTH: Sign Out / Logout user ===
    const { error } = await supabase.auth.signOut();

    // === ERROR HANDLING: Jika signOut gagal ===
    if (error) {
      throw new Error(error.message);
    }

    // === LOG: Konfirmasi logout berhasil ===
    console.log('Logout berhasil'); // Log untuk debug
  } catch (error) {
    // === ERROR HANDLING ===
    console.error('Logout error:', error.message);
    throw error; // Re-throw error agar parent (component) bisa handle
  }
}

// ============ FUNGSI 4: GET CURRENT SESSION - Check apakah user sudah login ============
// Parameter: none
// Return: Session object jika user login, null jika tidak login
// 
// SESSION = data authentication yang disimpan di browser (localStorage)
// Properties dalam session:
//   - user: User object (id, email, created_at)
//   - access_token: JWT token untuk authenticate API requests
//   - refresh_token: Token untuk refresh access_token (security)
//   - expires_at: Waktu expired session
// 
// ALASAN:
// - Saat user login, Supabase otomatis save session ke browser localStorage
// - Saat app reload, ambil session dari localStorage untuk check login status
// - Ini prevent login page flash (quick check sebelum render UI)
// 
// DIGUNAKAN SAAT:
// - App pertama kali load/mount (cek apakah user sudah login sebelumnya)
// - App.jsx useEffect → call getCurrentSession untuk check auth status awal
// 
// CONTOH ALUR:
// 1. Browser reload → localStorage masih ada session
// 2. getCurrentSession() → return session object
// 3. App state update isLoggedIn=true
// 4. Render dashboard (bukan login page)
export async function getCurrentSession() {
  try {
    // === GET SESSION: Ambil session dari browser localStorage ===
    const { data, error } = await supabase.auth.getSession();

    // === ERROR HANDLING ===
    if (error) {
      throw new Error(error.message);
    }

    // === RETURN SESSION ===
    // data.session = session object jika login, null jika tidak login
    return data.session; // Return session atau null
  } catch (error) {
    // === ERROR HANDLING: Return null jika ada error ===
    console.error('Get session error:', error.message);
    return null; // Treat sebagai tidak login jika ada error
  }
}

// ============ FUNGSI 5: SUBSCRIBE - Listen ke auth state changes (Real-time) ============
// Parameter: callback (function) - Dipanggil setiap kali ada auth event
//   Signature: callback(event, session)
//     - event (string): 'SIGNED_IN' / 'SIGNED_OUT' / 'PASSWORD_RECOVERY' / etc
//     - session (object): Session data atau null
// Return: Unsubscribe function untuk stop listening
// 
// LISTENER PATTERN:
// - Subscribe = setup listener untuk detect auth changes real-time
// - Callback dipanggil setiap kali ada event (login, logout, session refresh)
// - Bahkan callback bisa dipanggil dari tab browser lain (cross-tab sync)
// - Cleanup: panggil unsubscribe function saat component unmount
// 
// ALUR PENGGUNAAN:
// 1. Component mount (useEffect)
// 2. call onAuthStateChange(callback) → setup subscription
// 3. User login/logout → Supabase trigger event → callback called
// 4. Callback update React state (isLoggedIn, currentUser, etc)
// 5. Component re-render dengan state terbaru
// 6. Component unmount → call unsubscribe → cleanup listener
// 
// BENEFIT:
// - Detect auth changes real-time (tidak perlu manual check)
// - Sync across tabs (user login di tab 1 → tab 2 juga detect)
// - Automatic refresh token (Supabase auto manage token lifecycle)
export function onAuthStateChange(callback) {
  // === SUBSCRIBE KE AUTH STATE CHANGES ===
  // Setiap kali ada auth event (login/logout), callback akan dipanggil
  const { data } = supabase.auth.onAuthStateChange(
    (event, session) => {
      // event (string): 'SIGNED_IN' ketika user login, 'SIGNED_OUT' ketika logout, dll
      // session (object): User session data atau null
      callback(event, session); // Panggil callback dengan info auth terbaru
    }
  );

  // === RETURN UNSUBSCRIBE FUNCTION ===
  // Untuk cleanup listener saat component unmount (prevent memory leak)
  return () => {
    if (data && data.subscription) {
      data.subscription.unsubscribe(); // Stop listening ke auth changes
    }
  };
}

// ============ FUNGSI 6: GET CURRENT USER - Get user object sekarang ============
// Parameter: Tidak ada
// Return: Promise<User object {id, email, user_metadata, ...} atau null>
// 
// BEDA DENGAN getCurrentSession():
// - getCurrentSession() → Return session object (includes access_token, refresh_token)
// - getCurrentUser() → Return user object saja (email, id, metadata)
// 
// KAPAN GUNAKAN:
// - Sudah yakin user login (sudah di dalam authenticated route/component)
// - Hanya butuh user info (email, id), tidak butuh token
// - Lebih simple dari session object
// 
// ALUR:
// 1. User login (sudah ada session di browser)
// 2. Await getCurrentUser() → Supabase return user object dari session
// 3. Use user.email, user.id, user.user_metadata untuk display/validation
// 4. Return user object ke component atau null jika logout
// 
// NOTE:
// - Ini adalah async operation (return Promise)
// - Data diambil dari session yang sudah tersimpan
// - Try-catch untuk error handling jika ada masalah
export async function getCurrentUser() {
  try {
    // === GET USER DARI SESSION ===
    // getUser() adalah async method untuk ambil user object dari Supabase Auth
    // Akan return user jika user sudah login, null jika tidak ada session
    const { data, error } = await supabase.auth.getUser();

    // === ERROR HANDLING ===
    // Jika ada error (missal: session expired, network error), throw exception
    if (error) {
      throw new Error(error.message); // error.message berisi detail error (misal: "auth error")
    }

    // === RETURN USER OBJECT ===
    // data.user adalah user object: {id, email, user_metadata, app_metadata, created_at, ...}
    // Bisa null jika tidak login
    return data.user; // Return user object atau null
  } catch (error) {
    // === CATCH ERROR ===
    // Log error ke console untuk debugging
    console.error('Get user error:', error.message); // Tampilkan error message ke console
    return null; // Return null jika ada error (user tidak login atau ada masalah)
  }
}
