/**
 * Komponen BarangForm
 * 
 * Fungsi: Menampilkan form untuk tambah/edit data barang
 * 
 * Props:
 * - onSubmit: Callback function saat form di-submit
 * - initialData: Data barang untuk mode edit (opsional)
 * - isLoading: Status loading dari parent component
 * 
 * Fitur:
 * - Form input untuk nama, harga, dan stok
 * - Validasi input sebelum submit
 * - Mode tambah/edit yang dinamis
 * - Error handling
 */

import { useEffect, useState } from 'react';
import './BarangForm.css';

export function BarangForm({ onSubmit, initialData = null, isLoading = false }) {
  const [formData, setFormData] = useState({
    nama: '',
    harga: '',
    stok: '',
    satuan: 'pcs'
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Set initial data jika ada (mode edit)
  useEffect(() => {
    if (initialData) {
      setFormData({
        nama: initialData.nama || '',
        harga: initialData.harga || '',
        stok: initialData.stok || '',
        satuan: initialData.satuan || 'pcs'
      });
    }
  }, [initialData]);

  /**
   * Handle perubahan input field
   */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error saat user mulai mengubah
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  /**
   * Validasi form data
   */
  const validateForm = () => {
    const newErrors = {};

    if (!formData.nama.trim()) {
      newErrors.nama = 'Nama barang tidak boleh kosong';
    }

    if (!formData.harga) {
      newErrors.harga = 'Harga harus diisi';
    } else if (isNaN(formData.harga) || formData.harga <= 0) {
      newErrors.harga = 'Harga harus berupa angka positif';
    }

    if (formData.stok === '') {
      newErrors.stok = 'Stok harus diisi';
    } else if (!Number.isInteger(Number(formData.stok)) || formData.stok < 0) {
      newErrors.stok = 'Stok harus berupa angka bulat non-negatif';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Handle form submit
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const data = {
        nama: formData.nama.trim(),
        harga: parseFloat(formData.harga),
        stok: parseInt(formData.stok, 10),
        satuan: formData.satuan
      };

      await onSubmit(data);

      // Reset form setelah submit berhasil
      setFormData({
        nama: '',
        harga: '',
        stok: '',
        satuan: 'pcs'
      });
      setErrors({});
    } catch (error) {
      console.error('Form submit error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isEditing = !!initialData;
  const buttonText = isEditing ? 'Update Barang' : 'Tambah Barang';

  return (
    <div className="barang-form-container">
      <h2>{isEditing ? 'Edit Barang' : 'Tambah Barang Baru'}</h2>
      
      <form onSubmit={handleSubmit} className="barang-form">
        {/* Field Nama Barang */}
        <div className="form-group">
          <label htmlFor="nama">Nama Barang *</label>
          <input
            type="text"
            id="nama"
            name="nama"
            value={formData.nama}
            onChange={handleChange}
            placeholder="Masukkan nama barang..."
            disabled={isSubmitting || isLoading}
            className={errors.nama ? 'error' : ''}
          />
          {errors.nama && <span className="error-message">{errors.nama}</span>}
        </div>

        {/* Field Harga */}
        <div className="form-group">
          <label htmlFor="harga">Harga (Rp) *</label>
          <input
            type="number"
            id="harga"
            name="harga"
            value={formData.harga}
            onChange={handleChange}
            placeholder="Masukkan harga..."
            min="1"
            disabled={isSubmitting || isLoading}
            className={errors.harga ? 'error' : ''}
          />
          {errors.harga && <span className="error-message">{errors.harga}</span>}
        </div>

        {/* Field Stok dan Satuan */}
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="stok">Stok *</label>
            <input
              type="number"
              id="stok"
              name="stok"
              value={formData.stok}
              onChange={handleChange}
              placeholder="Masukkan stok..."
              min="0"
              step="1"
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
              onChange={handleChange}
              disabled={isSubmitting || isLoading}
              className={errors.satuan ? 'error' : ''}
            >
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

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting || isLoading}
          className="submit-button"
        >
          {isSubmitting || isLoading ? 'Processing...' : buttonText}
        </button>
      </form>

      <p className="form-note">* Semua field wajib diisi</p>
    </div>
  );
}
