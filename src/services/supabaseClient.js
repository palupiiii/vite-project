/**
 * Service Supabase Client
 * 
 * Fungsi: Melakukan inisialisasi koneksi ke Supabase dan menyediakan method-method
 *         untuk operasi CRUD pada tabel barang
 * 
 * Konfigurasi yang diperlukan:
 * - VITE_SUPABASE_URL: URL API Supabase project
 * - VITE_SUPABASE_ANON_KEY: Anonymous public key dari Supabase
 * 
 * Alur penggunaan:
 * 1. Client melakukan query ke Supabase
 * 2. Database mengirim response 
 * 3. Data diproses dan dikembalikan
 */

import { createClient } from '@supabase/supabase-js';
import { Barang } from '../models/Barang';

// Inisialisasi Supabase Client
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.warn('⚠️ Supabase credentials tidak ditemukan. Pastikan .env.local sudah dikonfigurasi');
}

export const supabase = createClient(supabaseUrl || '', supabaseKey || '');

const TABLE_NAME = 'barang'; // Nama tabel di Supabase

/**
 * Mengambil semua data barang dari database
 * @returns {Promise<Array<Barang>>} Array dari object Barang
 */
export async function getAllBarang() {
  try {
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Konversi ke object Barang
    return data.map(item => {
      const barang = new Barang(item.nama, item.harga, item.stok, item.satuan || 'pcs', item.id);
      return barang;
    });
  } catch (error) {
    console.error('Error mengambil data barang:', error.message);
    throw error;
  }
}

/**
 * Tambah data barang baru ke database
 * @param {Barang} barang - Object Barang yang akan ditambahkan
 * @returns {Promise<Barang>} Barang yang sudah ditambahkan dengan ID dari database
 */
export async function addBarang(barang) {
  try {
    if (!barang.isValid()) {
      throw new Error('Data barang tidak valid');
    }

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
      .select();

    if (error) throw error;

    // Return object Barang dengan ID dari database
    const newBarang = new Barang(
      data[0].nama,
      data[0].harga,
      data[0].stok,
      data[0].satuan || 'pcs',
      data[0].id
    );
    return newBarang;
  } catch (error) {
    console.error('Error menambah barang:', error.message);
    throw error;
  }
}

/**
 * Update data barang di database
 * @param {number} id - ID barang yang akan diupdate
 * @param {object} updateData - Data yang akan diupdate {nama, harga, stok}
 * @returns {Promise<Barang>} Barang yang sudah diupdate
 */
export async function updateBarang(id, updateData) {
  try {
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .update(updateData)
      .eq('id', id)
      .select();

    if (error) throw error;

    const updatedBarang = new Barang(
      data[0].nama,
      data[0].harga,
      data[0].stok,
      data[0].satuan || 'pcs',
      data[0].id
    );
    return updatedBarang;
  } catch (error) {
    console.error('Error mengupdate barang:', error.message);
    throw error;
  }
}

/**
 * Hapus data barang dari database
 * @param {number} id - ID barang yang akan dihapus
 * @returns {Promise<void>}
 */
export async function deleteBarang(id) {
  try {
    const { error } = await supabase
      .from(TABLE_NAME)
      .delete()
      .eq('id', id);

    if (error) throw error;

    console.log(`Barang dengan ID ${id} berhasil dihapus`);
  } catch (error) {
    console.error('Error menghapus barang:', error.message);
    throw error;
  }
}

/**
 * Cari barang berdasarkan nama
 * @param {string} keyword - Keyword pencarian
 * @returns {Promise<Array<Barang>>} Array dari object Barang yang sesuai
 */
export async function searchBarang(keyword) {
  try {
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select('*')
      .ilike('nama', `%${keyword}%`)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data.map(item => new Barang(item.nama, item.harga, item.stok, item.satuan || 'pcs', item.id));
  } catch (error) {
    console.error('Error mencari barang:', error.message);
    throw error;
  }
}
