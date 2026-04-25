import { useEffect, useState } from 'react'; // React hooks untuk state & lifecycle
import './BarangForm.css'; // Styling component ini

// ============ REUSABLE COMPONENT: FORM UNTUK CREATE/UPDATE BARANG ============
// TUJUAN:
// - Form untuk tambah barang baru (mode CREATE)
// - Form untuk edit barang existing (mode UPDATE)
// - Validasi data sebelum kirim ke Supabase
// - Menampilkan error message jika ada validasi gagal
//
// PROPS dari parent (App.jsx):
// - onSubmit: callback function dipanggil saat form submit dengan data form
// - initialData: Barang object untuk populate form (null = mode tambah | object = mode edit)
// - isLoading: Boolean - true jika parent sedang fetch/submit ke database
//
// REUSABLE PATTERN:
// Component ini bisa di-reuse untuk CREATE dan UPDATE
// Parent handle mode (CREATE vs UPDATE) dengan prop initialData
// Jika initialData null → mode CREATE (form kosong)
// Jika initialData ada object → mode UPDATE (form populate dengan data)

export function BarangForm({ onSubmit, initialData = null, isLoading = false }) {
  // ============ FORM STATE: Menyimpan data yang di-input user ============
  // State ini berisi form input fields: nama, deskripsi, harga, stok, satuan
  // Setiap kali user ketik input, state update → component re-render dengan value baru
  const [formData, setFormData] = useState({
    nama: '', // Input field: nama produk (string)
    deskripsi: '', // Input field: deskripsi produk (text area)
    harga: '', // Input field: harga per unit dalam Rp (number)
    stok: '', // Input field: jumlah stok (integer)
    satuan: 'pcs' // Select dropdown: satuan barang (default: pieces)
  });

  // ============ ERROR STATE: Menyimpan error message per field ============
  // Format: { nama: 'Error message', harga: 'Error message', ... }
  // Jika tidak ada error di field, key tidak ada atau value kosong string
  const [errors, setErrors] = useState({}); // Object untuk menyimpan error per field
  
  // ============ LOADING STATE: Menandai form sedang submit ============
  // true = form sedang proses submit ke Supabase (disable semua input)
  // false = form ready (enable semua input)
  const [isSubmitting, setIsSubmitting] = useState(false); // Loading state saat submit ke database

  // LIFECYCLE HOOK: Isi form saat initialData berubah (mode edit)
  // Dependency [initialData] = run setiap kali initialData berubah
  useEffect(() => {
    if (initialData) {
      // Mode EDIT: isi form dengan data barang yang dipilih
      setFormData({
        nama: initialData.nama || '',
        deskripsi: initialData.deskripsi || '',
        harga: initialData.harga || '',
        stok: initialData.stok || '',
        satuan: initialData.satuan || 'pcs'
      });
    }
  }, [initialData]);

  // FUNGSI 1: Handle perubahan input field
  const handleChange = (e) => {
    const { name, value } = e.target; // Ambil name dan value dari input
    setFormData(prev => ({
      ...prev,
      [name]: value // Update field yang berubah
    }));
    // Clear error message untuk field ini (user sudah mulai memperbaiki)
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  // FUNGSI 2: Validasi semua field sebelum submit
  const validateForm = () => {
    const newErrors = {}; // Temporary object untuk menyimpan error

    // Validasi NAMA: tidak boleh kosong
    if (!formData.nama.trim()) {
      newErrors.nama = 'Nama produk tidak boleh kosong';
    }

    // Validasi DESKRIPSI: optional field
    // Tidak ada validasi khusus untuk deskripsi (boleh kosong)

    // Validasi HARGA: harus diisi dan angka positif (> 0)
    if (!formData.harga) {
      newErrors.harga = 'Harga harus diisi';
    } else if (isNaN(formData.harga) || formData.harga <= 0) {
      newErrors.harga = 'Harga harus berupa angka positif';
    }

    // Validasi STOK: harus diisi, angka bulat, non-negatif
    if (formData.stok === '') {
      newErrors.stok = 'Stok harus diisi';
    } else if (!Number.isInteger(Number(formData.stok)) || formData.stok < 0) {
      newErrors.stok = 'Stok harus berupa angka bulat non-negatif (min 0)';
    }

    setErrors(newErrors); // Simpan error ke state
    return Object.keys(newErrors).length === 0; // Return true jika tidak ada error
  };

  // FUNGSI 3: Handle submit form
  const handleSubmit = async (e) => {
    e.preventDefault(); // Prevent default form submission behavior

    // Validasi form terlebih dahulu
    if (!validateForm()) {
      return; // Stop jika ada error
    }

    setIsSubmitting(true); // Show loading (disable submit button)

    try {
      // Parse data ke tipe yang sesuai
      const data = {
        nama: formData.nama.trim(), // Hilangkan whitespace di awal/akhir
        deskripsi: formData.deskripsi.trim(), // Deskripsi produk (optional)
        harga: parseFloat(formData.harga), // Konversi ke float (decimal number)
        stok: parseInt(formData.stok, 10), // Konversi ke integer (whole number)
        satuan: formData.satuan // String (pcs, kg, liter, dll)
      };

      await onSubmit(data); // Panggil callback dari parent (App.jsx) dengan data form

      // Reset form setelah submit berhasil
      setFormData({
        nama: '',
        deskripsi: '',
        harga: '',
        stok: '',
        satuan: 'pcs'
      });
      setErrors({});
    } catch (error) {
      console.error('Form submit error:', error); // Log error untuk debug
    } finally {
      setIsSubmitting(false); // Hide loading
    }
  };

  // Tentukan mode edit atau tambah berdasarkan initialData
  const isEditing = !!initialData; // true = ada initialData (mode edit) | false = mode tambah
  const buttonText = isEditing ? 'Update Barang' : 'Tambah Barang'; // Text tombol dinamis

  return (
    <div className="barang-form-container">
      <form onSubmit={handleSubmit} className="barang-form">
        {/* ============ SECTION 1: INFORMASI DASAR BARANG ============ */}
        {/* Bagian ini untuk input nama dan deskripsi produk */}
        
        {/* INPUT FIELD 1: NAMA BARANG - REQUIRED FIELD */}
        {/* type="text": Field untuk input text biasa (bukan number, email, dll) */}
        {/* value={formData.nama}: Controlled input (React manage input value) */}
        {/* onChange={handleChange}: Setiap keystroke update state formData */}
        {/* disabled={isSubmitting || isLoading}: Disable input saat sedang proses submit/parent sedang loading */}
        {/* className={errors.nama ? 'error' : ''}: Tambah CSS class 'error' jika ada validasi error */}
        <div className="form-group">
          <label htmlFor="nama">Nama Produk *</label>
          <input
            type="text"
            id="nama"
            name="nama"
            value={formData.nama}
            onChange={handleChange}
            placeholder="Contoh: Laptop Dell XPS 13"
            disabled={isSubmitting || isLoading}
            className={errors.nama ? 'error' : ''}
          />
          {/* Tampilkan error message jika ada error di field nama */}
          {errors.nama && <span className="error-message">{errors.nama}</span>}
        </div>

        {/* INPUT FIELD 2: DESKRIPSI BARANG - OPTIONAL FIELD */}
        {/* type="textarea": Multi-line text input (bukan input biasa) */}
        {/* rows="3": Default tinggi 3 baris, user bisa scroll jika ketik lebih panjang */}
        {/* Optional field = tidak harus diisi (validasi tidak check ini) */}
        <div className="form-group">
          <label htmlFor="deskripsi">Deskripsi Produk</label>
          <textarea
            id="deskripsi"
            name="deskripsi"
            value={formData.deskripsi}
            onChange={handleChange}
            placeholder="Deskripsikan produk Anda di sini (opsional)"
            disabled={isSubmitting || isLoading}
            rows="3"
            className={errors.deskripsi ? 'error' : ''}
          />
          {errors.deskripsi && <span className="error-message">{errors.deskripsi}</span>}
        </div>

        {/* ============ SECTION 2: SPESIFIKASI & HARGA ============ */}
        {/* Bagian ini untuk input harga (wajib diisi) */}
        
        {/* INPUT FIELD 3: HARGA BARANG - REQUIRED FIELD, NUMBER */}
        {/* type="number": Input khusus angka (browser show +/- button, validate number format) */}
        {/* min="1": Browser tidak allow submit jika < 1 (client-side validation) */}
        {/* value={formData.harga}: String di state, tapi input number auto convert */}
        {/* onChange={handleChange}: Update state saat user ubah nilai */}
        <div className="form-group">
          <label htmlFor="harga">Harga (Rp) *</label>
          <input
            type="number"
            id="harga"
            name="harga"
            value={formData.harga}
            onChange={handleChange}
            placeholder="Contoh: 500000"
            min="1"
            disabled={isSubmitting || isLoading}
            className={errors.harga ? 'error' : ''}
          />
          {/* Tampilkan error message jika harga kosong atau tidak valid (bukan angka, <= 0) */}
          {errors.harga && <span className="error-message">{errors.harga}</span>}
        </div>

        {/* ============ SECTION 3: STOK & SATUAN ============ */}
        {/* Bagian ini untuk input stok (jumlah barang) dan satuan (pcs, kg, dll) */}
        {/* form-row: CSS class untuk membuat stok dan satuan side-by-side (sama baris) */}
        <div className="form-row">
          {/* INPUT FIELD 4: STOK BARANG - REQUIRED FIELD, INTEGER */}
          {/* type="number": Input angka khusus */}
          {/* step="1": Increment/decrement sebesar 1 (tidak boleh desimal) */}
          {/* min="0": Browser tidak allow < 0 (tidak boleh stok negatif) */}
          <div className="form-group">
            <label htmlFor="stok">Stok *</label>
            <input
              type="number"
              id="stok"
              name="stok"
              value={formData.stok}
              onChange={handleChange}
              placeholder="Contoh: 25"
              min="0"
              step="1"
              disabled={isSubmitting || isLoading}
              className={errors.stok ? 'error' : ''}
            />
            {/* Tampilkan error message jika stok kosong atau tidak valid (desimal, negatif) */}
            {errors.stok && <span className="error-message">{errors.stok}</span>}
          </div>

          {/* INPUT FIELD 5: SATUAN BARANG - SELECT DROPDOWN */}
          {/* type="select": Dropdown dengan option predefined (pcs, kg, liter, dll) */}
          {/* User tidak bisa ketik custom value, harus pilih dari list */}
          {/* Default value='pcs' = Pieces (satuan paling umum) */}
          <div className="form-group">
            <label htmlFor="satuan">Satuan *</label>
            <select
              id="satuan"
              name="satuan"
              value={formData.satuan}
              onChange={handleChange}
              disabled={isSubmitting || isLoading}
              className={errors.satuan ? 'error' : ''}
            >
              {/* OPTION LIST: Pilihan satuan yang tersedia */}
              {/* User select satu option → formData.satuan update dengan value tersebut */}
              <option value="pcs">Pcs (Pieces)</option>
              <option value="kg">Kg (Kilogram)</option>
              <option value="liter">Liter</option>
              <option value="lusin">Lusin</option>
              <option value="meter">Meter</option>
              <option value="box">Box</option>
              <option value="pack">Pack</option>
            </select>
            {/* Tampilkan error message jika satuan tidak dipilih (jarang terjadi) */}
            {errors.satuan && <span className="error-message">{errors.satuan}</span>}
          </div>
        </div>

        {/* ============ SUBMIT BUTTON ============ */}
        {/* Tombol untuk submit form (CREATE atau UPDATE barang) */}
        {/* type="submit": Trigger handleSubmit saat di-click */}
        {/* disabled={isSubmitting || isLoading}: Disable tombol saat form sedang submit/parent loading */}
        {/* className="btn btn-primary": CSS class styling (biru, bold) */}
        {/* buttonText = 'Tambah Barang' (mode CREATE) atau 'Update Barang' (mode EDIT) */}
        <button
          type="submit"
          className="btn btn-primary"
          disabled={isSubmitting || isLoading}
        >
          {/* Tombol text dinamis: */}
          {/* Jika isSubmitting=true: tampil 'Loading...' (user tahu sedang process) */}
          {/* Jika isSubmitting=false: tampil 'Tambah Barang' atau 'Update Barang' */}
          {isSubmitting ? 'Loading...' : buttonText}
        </button>
      </form>
    </div>
  );
}
