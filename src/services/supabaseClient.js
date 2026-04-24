// SERVICE LAYER: Menghandle semua komunikasi dengan Supabase database
// Service pattern = cara best practice untuk separasi concerns (UI logic vs database logic)

import { createClient } from '@supabase/supabase-js'; // Library Supabase untuk query database
import { Barang } from '../models/Barang'; // Model class untuk validasi & method-method

// INISIALISASI: Setup koneksi ke Supabase
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL; // URL Supabase dari .env.local
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY; // Public key dari .env.local

// WARNING: Jika .env.local tidak setup, tampilkan warning di console
if (!supabaseUrl || !supabaseKey) {
  console.warn('⚠️ Supabase credentials tidak ditemukan. Pastikan .env.local sudah dikonfigurasi');
}

// CREATE CLIENT: Koneksi ke Supabase dengan credentials
export const supabase = createClient(supabaseUrl || '', supabaseKey || '');

const TABLE_NAME = 'barang'; // Nama tabel di Supabase database

// ==================== CRUD FUNCTIONS ====================

// FUNGSI 1: Ambil SEMUA data barang dari database
// @ Method: GET (SELECT)
export async function getAllBarang() {
  try {
    // Query SQL: SELECT * FROM barang ORDER BY created_at DESC
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select('*') // Ambil semua kolom
      .order('created_at', { ascending: false }); // Sort terbaru dulu

    // Error handling
    if (error) throw error;

    // TRANSFORM: Konversi hasil database ke array object Barang (OOP)
    // Setiap row dari database menjadi instance Barang class dengan validasi & method-method
    return data.map(item => {
      const barang = new Barang(
        item.nama,
        item.harga,
        item.stok,
        item.satuan || 'pcs', // Default satuan jika dari DB null
        item.id // ID dari database
      );
      return barang;
    });
  } catch (error) {
    console.error('Error mengambil data barang:', error.message);
    throw error; // Throw error agar parent bisa tangkap dengan try-catch
  }
}

// FUNGSI 2: Tambah SATU barang baru ke database
// @ Method: POST (INSERT)
// @ Param: barang = Barang object
export async function addBarang(barang) {
  try {
    // Validasi barang sebelum insert ke database
    if (!barang.isValid()) {
      throw new Error('Data barang tidak valid');
    }

    // Query SQL: INSERT INTO barang (nama, harga, stok, satuan) VALUES (...) RETURNING *
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .insert([
        {
          nama: barang.nama,
          harga: barang.harga,
          stok: barang.stok,
          satuan: barang.satuan
        }
      ])
      .select(); // RETURNING * dalam SQL syntax Supabase

    // Error handling
    if (error) throw error;

    // TRANSFORM: Database return row baru dengan ID & created_at
    // Konversi ke Barang object supaya return type consistent
    const newBarang = new Barang(
      data[0].nama,
      data[0].harga,
      data[0].stok,
      data[0].satuan || 'pcs',
      data[0].id // Database auto-generate ID
    );
    return newBarang; // Return barang dengan ID baru dari database
  } catch (error) {
    console.error('Error menambah barang:', error.message);
    throw error;
  }
}

// FUNGSI 3: Update/EDIT satu barang di database
// @ Method: PUT/UPDATE (UPDATE)
// @ Param: id = ID barang, updateData = data baru {nama, harga, stok, satuan}
export async function updateBarang(id, updateData) {
  try {
    // Query SQL: UPDATE barang SET ... WHERE id = ? RETURNING *
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .update(updateData) // Object dengan field yang akan diupdate
      .eq('id', id) // WHERE id = ? (eq = equals)
      .select(); // RETURNING * dalam SQL syntax Supabase

    // Error handling
    if (error) throw error;

    // TRANSFORM: Konversi row database ke Barang object
    const updatedBarang = new Barang(
      data[0].nama,
      data[0].harga,
      data[0].stok,
      data[0].satuan || 'pcs',
      data[0].id
    );
    return updatedBarang; // Return barang yang sudah di-update
  } catch (error) {
    console.error('Error mengupdate barang:', error.message);
    throw error;
  }
}

// FUNGSI 4: Hapus satu barang dari database
// @ Method: DELETE
// @ Param: id = ID barang yang akan dihapus
export async function deleteBarang(id) {
  try {
    // Query SQL: DELETE FROM barang WHERE id = ?
    const { error } = await supabase
      .from(TABLE_NAME)
      .delete()
      .eq('id', id); // WHERE id = ?

    // Error handling
    if (error) throw error;

    console.log(`Barang dengan ID ${id} berhasil dihapus`); // Log untuk debug
  } catch (error) {
    console.error('Error menghapus barang:', error.message);
    throw error;
  }
}

// FUNGSI 5: Cari barang berdasarkan nama (search feature)
// @ Method: GET (SELECT with WHERE)
// @ Param: keyword = text pencarian (case-insensitive)
export async function searchBarang(keyword) {
  try {
    // Query SQL: SELECT * FROM barang WHERE nama ILIKE '%keyword%' ORDER BY created_at DESC
    // ILIKE = case-insensitive LIKE (PostgreSQL)
    // %keyword% = wildcard (keyword bisa di awal, tengah, atau akhir nama)
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select('*')
      .ilike('nama', `%${keyword}%`) // Case-insensitive search
      .order('created_at', { ascending: false });

    // Error handling
    if (error) throw error;

    // TRANSFORM: Konversi hasil search ke array object Barang
    return data.map(item => 
      new Barang(
        item.nama,
        item.harga,
        item.stok,
        item.satuan || 'pcs',
        item.id
      )
    );
  } catch (error) {
    console.error('Error mencari barang:', error.message);
    throw error;
  }
}
