// SERVICE: Menangani semua operasi authentication (login/logout) dengan Supabase Auth
// Auth = Authentication = Verifikasi identitas user (login dengan email & password)

import { supabase } from './supabaseClient'; // Gunakan Supabase client yang sudah exist

// FUNGSI 1: Login user dengan email & password
// @ Parameter: email, password = kredensial dari form login
// @ Return: user object jika berhasil, error jika gagal
export async function loginUser(email, password) {
  try {
    // Supabase Auth: Coba login dengan email & password
    // signInWithPassword = method Supabase untuk login with email/password
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email, // Email user (unique identifier)
      password: password // Password user (harus sesuai)
    });

    // Error handling: jika login gagal (email tidak ada / password salah)
    if (error) {
      throw new Error(error.message); // Throw error ke parent untuk ditampilkan
    }

    // SUCCESS: Data user dari Supabase Auth (id, email, created_at, dll)
    return {
      success: true,
      user: data.user, // User object dari Supabase
      message: 'Login berhasil!' // Success message
    };
  } catch (error) {
    console.error('Login error:', error.message);
    return {
      success: false,
      error: error.message, // Error message untuk ditampilkan di UI
      user: null
    };
  }
}

// FUNGSI 2: Register user baru (optional, untuk sign up)
// @ Parameter: email, password = data user baru
// @ Return: user object jika berhasil, error jika gagal
export async function registerUser(email, password) {
  try {
    // Supabase Auth: Register user baru dengan email & password
    // signUp = method Supabase untuk create akun baru
    const { data, error } = await supabase.auth.signUp({
      email: email,
      password: password
    });

    // Error handling
    if (error) {
      throw new Error(error.message);
    }

    return {
      success: true,
      user: data.user,
      message: 'Registrasi berhasil! Silakan cek email untuk verifikasi.'
    };
  } catch (error) {
    console.error('Register error:', error.message);
    return {
      success: false,
      error: error.message,
      user: null
    };
  }
}

// FUNGSI 3: Logout (keluar dari akun)
// @ Return: void
export async function logoutUser() {
  try {
    // Supabase Auth: Sign out / logout user
    // Hapus session dari browser
    const { error } = await supabase.auth.signOut();

    // Error handling
    if (error) {
      throw new Error(error.message);
    }

    console.log('Logout berhasil');
  } catch (error) {
    console.error('Logout error:', error.message);
    throw error;
  }
}

// FUNGSI 4: Get current session (cek apakah user sudah login)
// @ Return: session object jika login, null jika tidak
export async function getCurrentSession() {
  try {
    // Supabase Auth: Ambil session dari browser/localStorage
    // Session berisi user id, email, access token, dll
    const { data, error } = await supabase.auth.getSession();

    // Error handling
    if (error) {
      throw new Error(error.message);
    }

    // Return session (bisa null jika user belum login)
    return data.session;
  } catch (error) {
    console.error('Get session error:', error.message);
    return null;
  }
}

// FUNGSI 5: Listen untuk auth state changes (ketika user login/logout)
// @ Parameter: callback = function dipanggil saat auth state berubah
// @ Return: unsubscribe function untuk stop listening
export function onAuthStateChange(callback) {
  // Subscribe ke auth state changes
  // Setiap kali user login/logout, callback dipanggil
  const { data: subscription } = supabase.auth.onAuthStateChange(
    (event, session) => {
      // event = 'SIGNED_IN' / 'SIGNED_OUT' / 'PASSWORD_RECOVERY', dll
      // session = session object (user data) atau null
      callback(event, session); // Panggil callback dengan event & session
    }
  );

  // Return unsubscribe function (untuk cleanup di useEffect)
  return subscription.unsubscribe;
}

// FUNGSI 6: Get current user (user yang sedang login)
// @ Return: user object jika login, null jika tidak
export async function getCurrentUser() {
  try {
    // Ambil user dari Supabase Auth
    const { data, error } = await supabase.auth.getUser();

    // Error handling
    if (error) {
      throw new Error(error.message);
    }

    // Return user object (bisa null)
    return data.user;
  } catch (error) {
    console.error('Get user error:', error.message);
    return null;
  }
}
