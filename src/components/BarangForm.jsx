import { useEffect, useState } from 'react'; // React hooks untuk state & lifecycle
import './BarangForm.css'; // Styling component ini

// REUSABLE COMPONENT: Form untuk CREATE/UPDATE barang
// Props diterima dari parent (App.jsx):
// - onSubmit: callback function saat form submit
// - initialData: barang yang akan di-edit (null = mode tambah)
// - isLoading: loading state dari parent
export function BarangForm({ onSubmit, initialData = null, isLoading = false }) {
  // STATE: Penyimpanan data form
  const [formData, setFormData] = useState({
    nama: '', // Nama barang
    harga: '', // Harga barang
    stok: '', // Jumlah stok
    satuan: 'pcs' // Satuan barang (default: pcs)
  });

  const [errors, setErrors] = useState({}); // Menyimpan error message per field
  const [isSubmitting, setIsSubmitting] = useState(false); // Loading state saat submit

  // LIFECYCLE HOOK: Isi form saat initialData berubah (mode edit)
  // Dependency [initialData] = run setiap kali initialData berubah
  useEffect(() => {
    if (initialData) {
      // Mode EDIT: isi form dengan data barang yang dipilih
      setFormData({
        nama: initialData.nama || '',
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
      newErrors.nama = 'Nama barang tidak boleh kosong';
    }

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
      newErrors.stok = 'Stok harus berupa angka bulat non-negatif';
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
        harga: parseFloat(formData.harga), // Konversi ke float (decimal number)
        stok: parseInt(formData.stok, 10), // Konversi ke integer (whole number)
        satuan: formData.satuan // String (pcs, kg, liter, dll)
      };

      await onSubmit(data); // Panggil callback dari parent (App.jsx) dengan data form

      // Reset form setelah submit berhasil
      setFormData({
        nama: '',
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
      <h2>{isEditing ? 'Edit Barang' : 'Tambah Barang Baru'}</h2>
      
      <form onSubmit={handleSubmit} className="barang-form">
        {/* INPUT FIELD 1: NAMA BARANG */}
        <div className="form-group">
          <label htmlFor="nama">Nama Barang *</label>
          <input
            type="text"
            id="nama"
            name="nama"
            value={formData.nama} // Controlled input: value dari state
            onChange={handleChange} // Event: panggil handleChange saat user ketik
            placeholder="Masukkan nama barang..."
            disabled={isSubmitting || isLoading} // Disable saat loading/submitting
            className={errors.nama ? 'error' : ''} // Add class 'error' jika ada error
          />
          {errors.nama && <span className="error-message">{errors.nama}</span>} {/* Show error message */}
        </div>

        {/* INPUT FIELD 2: HARGA BARANG */}
        <div className="form-group">
          <label htmlFor="harga">Harga (Rp) *</label>
          <input
            type="number"
            id="harga"
            name="harga"
            value={formData.harga}
            onChange={handleChange}
            placeholder="Masukkan harga..."
            min="1" // HTML5 validation: minimum value
            disabled={isSubmitting || isLoading}
            className={errors.harga ? 'error' : ''}
          />
          {errors.harga && <span className="error-message">{errors.harga}</span>}
        </div>

        {/* INPUT FIELD 3 & 4: STOK DAN SATUAN (2 KOLOM) */}
        <div className="form-row"> {/* CSS Grid: 2 kolom */}
          <div className="form-group">
            <label htmlFor="stok">Stok *</label>
            <input
              type="number"
              id="stok"
              name="stok"
              value={formData.stok}
              onChange={handleChange}
              placeholder="Masukkan stok..."
              min="0" // HTML5 validation: minimum value
              step="1" // HTML5 validation: harus angka bulat (increment 1)
              disabled={isSubmitting || isLoading}
              className={errors.stok ? 'error' : ''}
            />
            {errors.stok && <span className="error-message">{errors.stok}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="satuan">Satuan *</label>
            <select
              id="satuan"
              name="satuan"
              value={formData.satuan}
              onChange={handleChange} // Sama dengan input field
              disabled={isSubmitting || isLoading}
              className={errors.satuan ? 'error' : ''}
            >
              {/* DROPDOWN OPTIONS: Pilihan satuan */}
              <option value="pcs">Pcs (Pieces)</option>
              <option value="kg">Kg (Kilogram)</option>
              <option value="liter">Liter</option>
              <option value="lusin">Lusin</option>
              <option value="meter">Meter</option>
              <option value="box">Box</option>
              <option value="pack">Pack</option>
            </select>
            {errors.satuan && <span className="error-message">{errors.satuan}</span>}
          </div>
        </div>

        {/* SUBMIT BUTTON */}
        <button
          type="submit"
          className="btn btn-primary"
          disabled={isSubmitting || isLoading} // Disable saat loading/submitting
        >
          {isSubmitting ? 'Loading...' : buttonText} {/* Show loading atau button text */}
        </button>
      </form>
    </div>
  );
}
