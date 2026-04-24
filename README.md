# Aplikasi Manajemen Barang Toko

Aplikasi web modern untuk mengelola inventaris barang toko dengan fitur CRUD lengkap, database real-time, dan user interface yang responsif.

## Ringkasan Singkat

Aplikasi CRUD (Create, Read, Update, Delete) menggunakan:
- **Frontend**: React 19 + Vite (build tool modern)
- **Backend**: Supabase (PostgreSQL + REST API)
- **Styling**: CSS3 dengan responsive design
- **Architecture**: Component-based dengan OOP

Fitur utama:
- 🔐 **Login System** - Akun user dikelola oleh admin
- ➕ Tambah barang baru
- 👁️ Lihat semua barang
- ✏️ Edit data barang
- 🗑️ Hapus barang
- 💰 Format harga otomatis (Rupiah)
- 📊 Status stok real-time
- 📈 Dashboard summary dengan statistik

---

## Quick Start

### 1. Setup Supabase
Ikuti panduan lengkap di **SUPABASE_SETUP.md** untuk:
- Membuat project Supabase
- Mendapatkan credentials
- Membuat akun user (admin)

### 2. Install Dependencies
```bash
npm install
npm install @supabase/supabase-js
```

### 3. Jalankan Aplikasi
```bash
npm run dev
```

Buka `http://localhost:5173` → Login dengan akun yang sudah dibuat di Supabase

**🔑 Tutorial lengkap setup**: Lihat **SUPABASE_SETUP.md**

---

## Struktur Project

```
src/
├── components/              # React components
│   ├── Login.jsx           # Login page - Email & password form
│   ├── Login.css           # Login styling
│   ├── BarangForm.jsx      # Form untuk add/edit
│   ├── BarangForm.css
│   ├── BarangList.jsx      # Container list & summary
│   ├── BarangList.css
│   ├── BarangItem.jsx      # Individual item
│   └── BarangItem.css
├── models/
│   └── Barang.js           # Class model dengan OOP
├── services/
│   ├── supabaseClient.js   # Database operations (CRUD)
│   └── authService.js      # Authentication operations (Login/Logout)
├── App.jsx                 # Main orchestrator component dengan auth state
├── App.css                 # Global styles
├── index.css               # Base styles
└── main.jsx                # Entry point

.env.local                  # Environment variables (JANGAN COMMIT!)
.env.local.example          # Template environment
SUPABASE_SETUP.md          # Setup & user creation guide
DOKUMENTASI.md             # Full documentation
ALUR_DATA.md               # Data flow diagrams
README.md                  # File ini
```

---

## Dokumentasi

### 📖 SUPABASE_SETUP.md (⭐ BACA INI DULU!)
Panduan lengkap setup sistem dengan 11 bagian:
1. Prasyarat
2. Langkah setup Supabase
3. **Membuat akun user (admin)** ← Paling penting!
4. Daftar demo account
5. Database tabel barang
6. Cara jalankan aplikasi
7. Testing scenarios
8. Troubleshooting
9. Dokumentasi resmi
10. Summary & timeline
11. Security tips

**Mulai dari sini jika setup pertama kali!**

### DOKUMENTASI.md
Dokumentasi lengkap tentang:
- Struktur komponen dan cara menggunakannya
- Service layer (auth service + database service)
- Model Barang dengan OOP
- Best practice React
- Authentication flow
- Troubleshooting

**Baca ini untuk memahami detail aplikasi**

### ALUR_DATA.md
Penjelasan alur data dengan diagram:
- Alur login & session management
- Alur load data (READ)
- Alur tambah (CREATE)
- Alur edit (UPDATE)
- Alur hapus (DELETE)
- Dijelaskan step-by-step

**Baca ini untuk memahami cara aplikasi bekerja**

---

## Tech Stack

| Layer | Technology | Kegunaan |
|-------|-----------|----------|
| Frontend UI | React 19 | Component-based UI |
| Build Tool | Vite 5.0.0 | Fast development & build |
| Styling | CSS3 | Modern responsive CSS |
| **Authentication** | **Supabase Auth** | **Email/password login** |
| Database | PostgreSQL | Data storage di Supabase |
| API | Supabase REST API | Database & Auth operations |
| Package Manager | NPM | Dependency management |

---

## Learning Outcomes

Dengan menggunakan project ini, Anda akan belajar:

### React Basics
- Functional components
- Hooks (useState, useEffect)
- Props dan component composition
- Event handling
- Conditional rendering
- Form handling & validation

### React Patterns
- State lifting
- Props drilling
- Controlled components
- useEffect for side effects
- Custom data fetching
- Protected routes

### Authentication
- Email/password authentication
- Session management
- Auth state subscription
- Error handling
- User feedback & loading states

### OOP Concepts
- Class definition
- Constructor
- Instance methods
- Validation
- Data transformation

### API Integration
- Async/await
- REST API calls
- Error handling
- Data transformation
- Auth API vs Database API

### Database
- CRUD operations
- SQL queries
- REST API endpoints
- Data indexing
- Row Level Security

---

## Fitur Detail

### 0. Login System
- Form email & password
- Validasi input (email tidak kosong, password tidak kosong)
- Error message jika login gagal
- Success message saat login berhasil
- Session persistence (tetap login setelah refresh)
- Logout button di header
- Demo account untuk testing
- **Catatan**: Akun dibuat oleh admin via Supabase, tidak ada self-registration

### 1. Tambah Barang Baru
- Form validation sebelum submit
- Validasi di client & class model
- Success message feedback
- Form auto-clear setelah submit

### 2. Lihat Daftar Barang
- List dari Supabase database
- Summary: Total barang, stok, nilai inventori
- Status badge untuk ketersediaan
- Sorted by created_at (newest first)

### 3. Edit Barang
- Klik tombol Edit → form ter-populate
- Change mode dari "Tambah" → "Update"
- Update partial (field tertentu)
- Form clear setelah update successful

### 4. Hapus Barang
- Konfirmasi sebelum delete
- Delete dari Supabase
- Update state (filter out)
- Success feedback

---

## Konfigurasi

### Environment Variables (.env.local)
```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
```

### Database Schema
```sql
CREATE TABLE barang (
    id BIGSERIAL PRIMARY KEY,
    nama VARCHAR(255) NOT NULL,
    harga DECIMAL(12, 0) NOT NULL,
    stok INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);
```

---

## Commands

```bash
# Install dependencies
npm install

# Development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Linting
npm run lint
```

---

## Use Cases

### Use Case 1: Toko Retail
Kelola inventory barang toko dengan mudah, track stok real-time.

### Use Case 2: Warehouse Management
Monitor stok di gudang, cepat identifikasi barang yang habis.

### Use Case 3: Point of Sales
Integrasi dengan POS system untuk update inventory.

### Use Case 4: Educational
Belajar React, Database, dan Full-stack development.

---

## Common Issues

### Issue: Supabase credentials not found
**Solution**: Buat `.env.local` dengan copy dari `.env.local.example`

### Issue: Table not found
**Solution**: Lihat SUPABASE_SETUP.md bagian 5 tentang Database setup

### Issue: "Gagal mengambil data barang"
**Solution**: 
- Check credentials di `.env.local`
- Check browser console (F12) untuk error detail
- Verify table exists di Supabase

### Issue: Login gagal - "Invalid credentials"
**Solution**: 
- Pastikan akun sudah dibuat di Supabase (lihat SUPABASE_SETUP.md bagian 3)
- Periksa email dan password benar
- Cek apakah user sudah konfirmasi email (jika diperlukan)

### Issue: Login berhasil tapi tidak bisa lihat data
**Solution**:
- Pastikan table `barang` sudah dibuat (lihat SUPABASE_SETUP.md bagian 5)
- Check Row Level Security policies di Supabase
- Buka browser console untuk error detail

---

## Next Steps / Pengembangan

Ide untuk extend aplikasi:

1. **Advanced Features**
   - Search & filter barang
   - Export to CSV/Excel
   - Batch import dari file
   - Price adjustment history
   - Supplier management

2. **Access Control**
   - Role-based access (admin/manager/staff)
   - Per-user data isolation
   - Audit log untuk track perubahan

3. **Analytics**
   - Stock trend chart
   - Sales report
   - Best sellers analysis
   - Inventory value graph

4. **Performance**
   - Pagination untuk large datasets
   - Caching strategy
   - Virtualized list
   - Image optimization

5. **UI/UX**
   - Dark mode
   - Theme customization
   - Mobile-responsive improvement
   - Mobile app (React Native)

---

## Resources

- [React Docs](https://react.dev)
- [Vite Docs](https://vitejs.dev)
- [Supabase Docs](https://supabase.com/docs)
- [JavaScript MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
- [CSS Reference](https://developer.mozilla.org/en-US/docs/Web/CSS)

---

## License

Open source - Feel free to use and modify

---

## Author

Created as a learning project for React + Supabase integration.

---

## Support

Stuck? Check:
1. **SUPABASE_SETUP.md** - Untuk setup & authentication issues
2. DOKUMENTASI.md - Untuk understanding aplikasi
3. ALUR_DATA.md - Untuk how it works
4. Browser console (F12) - Untuk error details

---

## Credits

Built with:
- React for UI
- Vite for tooling
- Supabase for backend
- Love for learning

---

**Last Updated**: 25 April 2026

## 🔐 Authentication System

Aplikasi menggunakan **Supabase Auth** untuk email/password login:

- **No self-registration**: Akun user dibuat oleh admin via Supabase Dashboard
- **Session persistence**: User tetap login setelah refresh browser
- **Error handling**: Pesan error jelas jika login gagal
- **Demo account**: Untuk testing (email: test@example.com, password: password123)

Lihat **SUPABASE_SETUP.md** untuk panduan lengkap membuat akun user.

Happy Coding!
