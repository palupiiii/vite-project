// ============ SERVICE LAYER: CRUD OPERATIONS KE SUPABASE DATABASE ============
// TUJUAN:
// - Handle semua komunikasi dengan Supabase database (Create, Read, Update, Delete)
// - Separasi antara UI logic dan database logic (clean architecture)
// - Centralize database queries agar mudah di-maintain
//
// DATABASE FLOW:
// React Component → Call service function → Send request ke Supabase REST API
// → Supabase execute query di PostgreSQL database
// → Database return response → Service transform data → Return ke component
// → Component update state → UI re-render dengan data terbaru
//
// SERVICE PATTERN:
// - Service = layer untuk handle business logic & database queries
// - Component = layer untuk UI & state management  
// - Model = layer untuk data structure & validation
// - Benefit: code organized, reusable, easy to test & maintain
//
// CRUD = Create, Read, Update, Delete (operasi dasar database)
// - Create (INSERT) = tambah data baru
// - Read (SELECT) = ambil data dari database
// - Update (UPDATE) = ubah data existing
// - Delete (DELETE) = hapus data

// ============ PENJELASAN SUPABASE ============
// Supabase = Backend-as-a-Service (BaaS) berbasis PostgreSQL
//
// Alur kerja aplikasi dengan Supabase:
// 1. React UI → kirim permintaan (function call) → Service (ini file)
// 2. Service → kirim request ke REST API Supabase
// 3. Supabase → eksekusi query di database PostgreSQL
// 4. Supabase → kirim response data ke Service
// 5. Service → transform data & return ke React UI
// 6. React UI → update tampilan dengan data terbaru (re-render)
//
// TABEL BARANG di Supabase harus punya struktur:
// - id (UUID): primary key, auto-generated
// - id_produk: alias untuk id (displayed di UI)
// - nama_produk (TEXT): nama produk
// - deskripsi_produk (TEXT): deskripsi produk (optional)
// - harga (NUMERIC): harga per unit
// - stok_barang (INTEGER): jumlah stok
// - satuan (TEXT): satuan barang (pcs, kg, liter, dll)
// - created_at (TIMESTAMP): waktu saat data dibuat (auto set ke NOW())
// - updated_at (TIMESTAMP): waktu saat data diubah (auto update ke NOW() via trigger)
//
// SQL untuk membuat tabel (jalankan di Supabase SQL Editor):
// ---------- STEP 1: Buat tabel barang ----------
// CREATE TABLE barang (
//   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
//   nama TEXT NOT NULL,
//   deskripsi TEXT DEFAULT '',
//   harga NUMERIC(12, 0) NOT NULL,
//   stok INTEGER DEFAULT 0,
//   satuan TEXT DEFAULT 'pcs',
//   created_at TIMESTAMP DEFAULT NOW(),
//   updated_at TIMESTAMP DEFAULT NOW()
// );
//
// ---------- STEP 2: Buat function untuk auto-update updated_at ----------
// CREATE OR REPLACE FUNCTION update_updated_at_column()
// RETURNS TRIGGER AS $$
// BEGIN
//   NEW.updated_at = NOW();
//   RETURN NEW;
// END;
// $$ LANGUAGE plpgsql;
//
// ---------- STEP 3: Buat trigger untuk auto-update updated_at ----------
// CREATE TRIGGER update_barang_updated_at
// BEFORE UPDATE ON barang
// FOR EACH ROW
// EXECUTE FUNCTION update_updated_at_column();
//
// ---------- STEP 4: Enable Row Level Security (RLS) ----------
// ALTER TABLE barang ENABLE ROW LEVEL SECURITY;
//
// ---------- STEP 5: Buat policy untuk allow public access ----------
// CREATE POLICY "Allow all access" ON barang FOR ALL USING (true);
//
// ---------- STEP 6: Enable rals untuk anonymous user (jika diperlukan) ----------
// Pastikan Authentication sesuai dengan setup (bisa gunakan Supabase Auth atau API key)

import { createClient } from '@supabase/supabase-js'; // Library Supabase untuk query database
import { Barang } from '../models/Barang'; // Model class untuk validasi & method-method

// ============ INISIALISASI: Setup koneksi ke Supabase ============
// Credentials dari .env.local file yang harus dibuat di root project:
// VITE_SUPABASE_URL = "https://xxxxx.supabase.co"
// VITE_SUPABASE_ANON_KEY = "sb_publishable_xxxxx...xxxx"
//
// CATATAN: .env.local harus di-create manual, tidak included di git
// Ganti xxxxx dengan credentials dari Supabase dashboard
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL; // URL Supabase dari .env.local
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY; // Public key dari .env.local

// WARNING: Jika .env.local tidak setup, tampilkan warning di console
if (!supabaseUrl || !supabaseKey) {
  console.warn('[WARNING] Supabase credentials tidak ditemukan. Pastikan .env.local sudah dikonfigurasi');
}

// SINGLETON PATTERN: Create client hanya sekali (prevent multiple instances)
// React StrictMode di development bisa cause double-initialization
// Singleton pattern memastikan hanya ada 1 instance client di memory
let supabaseInstance = null;

function initializeSupabase() {
  if (!supabaseInstance) {
    supabaseInstance = createClient(supabaseUrl || '', supabaseKey || '');
  }
  return supabaseInstance;
}

// CREATE CLIENT: Koneksi ke Supabase dengan credentials
// return supabase client object yang bisa query table dengan .from('table_name').select(), .insert(), .update(), .delete()
export const supabase = initializeSupabase();

const TABLE_NAME = 'barang'; // Nama tabel di Supabase database

// ==================== CRUD FUNCTIONS ====================
// CRUD = Create, Read, Update, Delete = operasi dasar database

// ============ FUNGSI 1: READ - Ambil SEMUA data barang dari database ============
// Purpose: Fetch semua barang dari Supabase database
// Return: Array dari Barang objects dengan data lengkap dari database
// 
// DATABASE QUERY:
// SQL equivalent: SELECT * FROM barang ORDER BY created_at DESC
// 
// Flow:
// 1. Connect ke Supabase table "barang"
// 2. Select semua kolom (*) = id, nama, harga, stok, satuan, created_at, updated_at
// 3. Order byname created_at DESC (terbaru dulu)
// 4. Wait response dari database
// 5. Transform response ke array Barang objects (OOP pattern)
// 6. Return ke parent component
export async function getAllBarang() {
  try {
    // === DATABASE QUERY: SELECT * FROM barang ORDER BY created_at DESC ===
    // Kirim perintah SELECT ke Supabase (REST API → PostgreSQL database)
    const { data, error } = await supabase
      .from(TABLE_NAME) // SELECT dari table 'barang'
      .select('*') // SELECT semua kolom: id, nama, deskripsi, harga, stok, satuan, created_at, updated_at
      .order('created_at', { ascending: false }); // ORDER BY created_at DESC (terbaru dulu)

    // === ERROR HANDLING: Jika database return error ===
    if (error) throw error; // Throw error agar tertangkap di component (try-catch)

    // === TRANSFORM: Konversi hasil database ke array Barang objects ===
    // Alasan menggunakan class Barang:
    // - Punya method: getFormattedHarga(), getFormattedCreatedAt, isValid(), etc
    // - Punya property: nama, deskripsi, harga, stok, satuan, created_at, updated_at
    // - Mudah digunakan di component untuk display & validation
    return data.map(item => 
      // Create instance Barang dari setiap row database
      // Constructor: new Barang(nama, harga, stok, satuan, deskripsi, id, created_at, updated_at)
      new Barang(
        item.nama, // String: nama produk dari database
        item.harga, // Number: harga dari database
        item.stok, // Integer: stok dari database
        item.satuan || 'pcs', // String: satuan (default pcs jika null)
        item.deskripsi || '', // String: deskripsi (default empty string jika null)
        item.id, // UUID: id dari database (primary key, unique identifier)
        item.created_at, // ISO timestamp: waktu dibuat di database (JANGAN ubah di client)
        item.updated_at // ISO timestamp: waktu diupdate terakhir (auto-update oleh database trigger)
      )
    );
    // Return type: Array<Barang> - array object Barang yang bisa langsung digunakan di component
  } catch (error) {
    // === ERROR HANDLING DI CLIENT-SIDE ===
    console.error('[ERROR] Error fetch barang:', error.message); // Log untuk debug
    throw error; // Throw ke component agar ditangkap di try-catch
  }
}

// ============ FUNGSI 2: CREATE - Tambah barang baru ke database ============
// Parameter: barang = instance Barang class yang sudah valid
// Return: Barang object (dengan id, created_at, updated_at dari database yang baru diset)
// Error: throw error jika validasi gagal atau database error
export async function addBarang(barang) {
  try {
    // === VALIDASI CLIENT-SIDE: Cek apakah barang object valid sebelum insert ===
    if (!barang.isValid()) {
      throw new Error('Data barang tidak valid'); // Stop jika tidak valid
    }

    // === DATABASE QUERY: INSERT INTO barang (...) VALUES (...) RETURNING * ===
    // Kirim perintah INSERT ke Supabase
    const now = new Date().toISOString(); // Waktu sekarang dalam format ISO
    const { data, error } = await supabase
      .from(TABLE_NAME) // Insert ke table 'barang'
      .insert([{
        // Data yang dikirim untuk insert
        nama: barang.nama, // String: nama produk
        deskripsi: barang.deskripsi, // String: deskripsi produk (optional)
        harga: barang.harga, // Number: harga per unit
        stok: barang.stok, // Integer: jumlah stok
        satuan: barang.satuan, // String: satuan barang (pcs, kg, liter, dll)
        created_at: now, // Timestamp: waktu dibuat (set dari JavaScript)
        updated_at: now // Timestamp: waktu diubah (awal sama dengan created_at)
        // Note: id akan auto-generate oleh database (UUID)
      }])
      .select(); // RETURNING * - return data yang baru diinsert (dengan id dan timestamps)

    // === ERROR HANDLING: Jika database return error ===
    if (error) throw error;

    // === TRANSFORM: Konversi hasil insert ke Barang object ===
    // Supabase return data[0] yang baru diinsert dengan id, created_at, updated_at sudah terisi
    const newBarang = new Barang(
      data[0].nama, // String: nama dari response
      data[0].harga, // Number: harga dari response
      data[0].stok, // Integer: stok dari response
      data[0].satuan || 'pcs', // String: satuan dari response
      data[0].deskripsi || '', // String: deskripsi dari response
      data[0].id, // UUID: id yang baru di-generate oleh database
      data[0].created_at, // ISO timestamp: waktu di-insert (dari database)
      data[0].updated_at // ISO timestamp: waktu di-insert (dari database, sama dengan created_at)
    );
    
    return newBarang; // Return Barang object dengan id dan timestamps sudah terisi
  } catch (error) {
    // === ERROR HANDLING: Log error untuk debug ===
    console.error('[ERROR] Error menambah barang:', error.message);
    throw error; // Throw ke component agar ditangkap di try-catch
  }
}

// ============ FUNGSI 3: UPDATE - Edit barang di database ============
// Parameter: 
//   - id (string/UUID): ID barang yang akan diedit (dari database)
//   - updateData (object): Data baru {nama, deskripsi, harga, stok, satuan}
// Return: Barang object yang sudah diupdate (dengan updated_at baru dari database)
// 
// TIMESTAMP BEHAVIOR:
// - created_at: TETAP TIDAK BERUBAH (database tracking kapan data dibuat)
// - updated_at: OTOMATIS BERUBAH ke NOW() (database auto-trigger pada saat UPDATE)
// 
// ALUR:
// 1. Component kirim updateData {nama, deskripsi, harga, stok, satuan}
// 2. Service UPDATE ke database WHERE id = ?
// 3. Database trigger otomatis set updated_at = NOW()
// 4. Return data dengan updated_at terbaru
// 5. Component update state dengan data baru
export async function updateBarang(id, updateData) {
  try {
    // === DATABASE QUERY: UPDATE barang SET ... WHERE id = ? RETURNING * ===
    // Tambahkan updated_at otomatis saat update
    const now = new Date().toISOString(); // Waktu sekarang untuk updated_at
    const dataWithTimestamp = {
      ...updateData, // Spread existing update data (nama, harga, stok, dll)
      updated_at: now // Override/add updated_at dengan waktu sekarang
    };
    
    const { data, error } = await supabase
      .from(TABLE_NAME) // Update table 'barang'
      .update(dataWithTimestamp) // Object dengan updated_at otomatis ditambahkan
      .eq('id', id) // WHERE id = ? (eq = equals operator)
      .select(); // RETURNING * - return data setelah update

    // === ERROR HANDLING ===
    if (error) throw error;

    // === TRANSFORM: Konversi hasil update ke Barang object ===
    // Database return data[0] dengan updated_at sudah di-trigger ke NOW()
    const updatedBarang = new Barang(
      data[0].nama, // String: nama yang baru
      data[0].harga, // Number: harga yang baru
      data[0].stok, // Integer: stok yang baru
      data[0].satuan || 'pcs', // String: satuan yang baru
      data[0].deskripsi || '', // String: deskripsi yang baru
      data[0].id, // UUID: id TETAP SAMA (primary key tidak berubah)
      data[0].created_at, // ISO timestamp: TETAP SAMA (tidak berubah saat update)
      data[0].updated_at // ISO timestamp: AUTO-UPDATE ke NOW() oleh database trigger
    );
    
    return updatedBarang; // Return Barang object dengan data terbaru dan updated_at terbaru
  } catch (error) {
    // === ERROR HANDLING ===
    console.error('[ERROR] Error mengupdate barang:', error.message);
    throw error; // Throw ke component
  }
}

// ============ FUNGSI 4: DELETE - Hapus barang dari database ============
// Parameter: id (string/UUID) - ID barang yang akan dihapus
// Return: void (tidak mengembalikan data)
// 
// PERHATIAN:
// - Ini adalah HARD DELETE (data tidak bisa dikembalikan)
// - Semua row di database akan dihapus (tidak ada recovery)
// - created_at dan updated_at juga ikut terhapus
// 
// ALTERNATIF (jika ingin keep history):
// - Gunakan SOFT DELETE: tambah kolom is_deleted, lalu UPDATE is_deleted=true
// - Ini lebih aman karena bisa restore data kemudian
export async function deleteBarang(id) {
  try {
    // === DATABASE QUERY: DELETE FROM barang WHERE id = ? ===
    const { error } = await supabase
      .from(TABLE_NAME) // Delete dari table 'barang'
      .delete() // Eksekusi DELETE statement
      .eq('id', id); // WHERE id = ? (eq = equals operator)

    // === ERROR HANDLING ===
    if (error) throw error;

    // === LOG: Konfirmasi delete berhasil ===
    console.log(`[OK] Barang ID ${id} berhasil dihapus dari database`);
  } catch (error) {
    // === ERROR HANDLING ===
    console.error('[ERROR] Error menghapus barang:', error.message);
    throw error; // Throw ke component
  }
}

// ============ FUNGSI 5: SEARCH - Cari barang berdasarkan nama ============
// Parameter: keyword (string) - Text pencarian untuk nama barang
// Return: Array<Barang> - Array Barang objects yang nama-nya cocok dengan keyword
// 
// FITUR:
// - Case-insensitive search (uppercase/lowercase tidak masalah)
// - Wildcard search (keyword bisa di awal, tengah, atau akhir nama)
// - Sorted by created_at DESC (terbaru dulu)
// 
// CONTOH:
// searchBarang("mie") akan match:
//   - "Mie Instan"
//   - "MIE GORENG"
//   - "Indomie Goreng"
//   - "mie kuah"
export async function searchBarang(keyword) {
  try {
    // === DATABASE QUERY: SELECT * FROM barang WHERE nama ILIKE '%keyword%' ===
    const { data, error } = await supabase
      .from(TABLE_NAME) // Search di table 'barang'
      .select('*') // SELECT semua kolom (nama, harga, stok, satuan, created_at, updated_at, id)
      .ilike('nama', `%${keyword}%`) // WHERE nama ILIKE '%keyword%'
        // ilike = case-INSENSITIVE LIKE operator (PostgreSQL)
        // %keyword% = wildcard (keyword bisa di mana saja dalam nama)
        // Contoh: keyword="mie" match "Mie Instan", "INDOMIE", "Mie Goreng"
      .order('created_at', { ascending: false }); // ORDER BY created_at DESC (terbaru dulu)

    // === ERROR HANDLING ===
    if (error) throw error;

    // === TRANSFORM: Konversi hasil search ke array Barang objects ===
    // data bisa array kosong jika tidak ada yang match
    return data.map(item => 
      // Create Barang instance untuk setiap hasil search
      new Barang(
        item.nama, // String: nama produk
        item.harga, // Number: harga
        item.stok, // Integer: stok
        item.satuan || 'pcs', // String: satuan
        item.deskripsi || '', // String: deskripsi
        item.id, // UUID: id dari database
        item.created_at, // ISO timestamp: waktu dibuat
        item.updated_at // ISO timestamp: waktu diupdate
      )
    );
    // Return type: Array<Barang> - bisa kosong jika tidak ada hasil
  } catch (error) {
    // === ERROR HANDLING ===
    console.error('[ERROR] Error mencari barang:', error.message);
    throw error; // Throw ke component
  }
}

// ============ FUNGSI 6: SUBSCRIBE - Listen perubahan data realtime (Supabase Realtime) ============
// Parameter: callback (function) - Dipanggil setiap kali ada perubahan di tabel barang
//   Signature: callback(payload)
//     - payload.eventType: 'INSERT' / 'UPDATE' / 'DELETE' (tipe perubahan)
//     - payload.new: Data baru (untuk INSERT & UPDATE)
//     - payload.old: Data lama (untuk UPDATE & DELETE)
// Return: Subscription object (untuk cleanup dengan unsubscribe)
// 
// REALTIME FEATURE:
// - Subscribe = listen perubahan database secara real-time
// - Tidak perlu refresh manual atau polling
// - Callback trigger otomatis setiap kali ada INSERT/UPDATE/DELETE di tabel barang
// - Berguna untuk sync data across tabs/devices
// - Contoh: User edit barang di tab 1 → tab 2 auto update tanpa refresh
// 
// ALUR:
// 1. Component mount (useEffect)
// 2. call subscribeToBarang(callback) → setup listener real-time
// 3. User/admin edit barang di database (via INSERT/UPDATE/DELETE query)
// 4. Supabase detect perubahan → broadcast event
// 5. Callback dipanggil dengan payload perubahan
// 6. Component update state dengan data terbaru
// 7. UI auto re-render dengan data baru (tanpa refresh)
// 8. Component unmount → unsubscribe() → cleanup listener
// 
// CONTOH PERUBAHAN REALTIME:
// - UPDATE barang: user edit nama/harga/stok → updated_at auto-trigger
// - INSERT barang: user tambah barang baru → langsung tampil di list
// - DELETE barang: user hapus barang → langsung hilang dari list
// - CROSS-TAB SYNC: edit di tab 1 → tab 2 juga update (jika subscribe aktif)
export function subscribeToBarang(callback) {
  try {
    // === SETUP REALTIME SUBSCRIPTION ===
    // Supabase akan listen ke semua perubahan di tabel 'barang'
    // Event types: INSERT (data baru), UPDATE (data diubah), DELETE (data dihapus)
    const subscription = supabase
      .channel('barang-changes') // Channel name: identifier untuk subscription
      .on(
        'postgres_changes', // Event jenis PostgreSQL: listen database changes
        {
          event: '*', // '*' = listen semua event (INSERT, UPDATE, DELETE)
          schema: 'public', // Schema database: 'public' adalah schema default
          table: TABLE_NAME // TABLE_NAME = 'barang' (tabel yang dimonitor)
        },
        (payload) => {
          // === CALLBACK TRIGGERED ===
          // payload structure:
          //   - eventType: 'INSERT' / 'UPDATE' / 'DELETE'
          //   - new: record baru (untuk INSERT & UPDATE)
          //   - old: record lama (untuk UPDATE & DELETE)
          //   - timestamp: waktu event terjadi
          console.log('[REALTIME] Perubahan data barang:', payload.eventType, payload.new || payload.old);
          callback(payload); // Panggil callback dari component dengan payload
        }
      )
      .subscribe(); // Mulai subscribe / start listening

    // === RETURN SUBSCRIPTION OBJECT ===
    // Component bisa panggil unsubscribe() nanti untuk cleanup
    return subscription;
  } catch (error) {
    // === ERROR HANDLING ===
    console.error('[ERROR] Error subscribe realtime:', error.message);
    throw error; // Throw ke component
  }
}
