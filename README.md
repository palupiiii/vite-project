# Aplikasi Manajemen Barang Toko

Aplikasi web modern untuk mengelola inventaris barang toko dengan fitur CRUD lengkap, database real-time, dan user interface yang responsif.

## Ringkasan Singkat

Aplikasi CRUD (Create, Read, Update, Delete) menggunakan:
- **Frontend**: React 19 + Vite (build tool modern)
- **Backend**: Supabase (PostgreSQL + REST API)
- **Styling**: CSS3 dengan responsive design
- **Architecture**: Component-based dengan OOP

Fitur utama:
- Tambah barang baru
- Lihat semua barang
- Edit data barang
- Hapus barang
- Format harga otomatis (Rupiah)
- Status stok real-time
- Dashboard summary

---

## Quick Start

### 1. Install Dependencies
```bash
npm install
npm install @supabase/supabase-js
```

### 2. Setup Supabase
- Buat project di [supabase.com](https://supabase.com)
- Jalankan SQL untuk membuat tabel (lihat SETUP_GUIDE.md)
- Copy credentials ke `.env.local`

### 3. Jalankan Aplikasi
```bash
npm run dev
```

Buka `http://localhost:5173` di browser

---

## Struktur Project

```
src/
├── components/              # React components
│   ├── BarangForm.jsx      # Form untuk add/edit
│   ├── BarangForm.css
│   ├── BarangList.jsx      # Container list & summary
│   ├── BarangList.css
│   ├── BarangItem.jsx      # Individual item
│   └── BarangItem.css
├── models/
│   └── Barang.js           # Class model dengan OOP
├── services/
│   └── supabaseClient.js   # Database operations
├── App.jsx                 # Main orchestrator component
├── App.css                 # Global styles
├── index.css               # Base styles
└── main.jsx                # Entry point

.env.local.example          # Template environment
DOKUMENTASI.md              # Full documentation
SETUP_GUIDE.md             # Step-by-step setup
ALUR_DATA.md               # Data flow diagrams
README.md                  # File ini
```

---

## Dokumentasi

### DOKUMENTASI.md
Dokumentasi lengkap tentang:
- Struktur komponen dan cara menggunakannya
- Service layer dan operasi database
- Model Barang dengan OOP
- Best practice React
- Troubleshooting

**Baca ini untuk memahami detail aplikasi**

### SETUP_GUIDE.md
Panduan step-by-step:
- Setup Node.js & npm
- Konfigurasi Supabase
- Database setup & SQL
- Menjalankan aplikasi
- Testing fitur

**Baca ini jika baru pertama kali setup**

### ALUR_DATA.md
Penjelasan alur data dengan diagram:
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
| Build Tool | Vite 8 | Fast development & build |
| Styling | CSS3 | Modern styling |
| Database | PostgreSQL | Data storage |
| API | Supabase REST | Database operations |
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

### React Patterns
- State lifting
- Props drilling
- Controlled components
- useEffect for side effects
- Custom data fetching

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

### Database
- CRUD operations
- SQL queries
- REST API endpoints
- Data indexing

---

## Fitur Detail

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
**Solution**: Jalankan SQL query di Supabase SQL Editor (lihat SETUP_GUIDE.md)

### Issue: "Gagal mengambil data barang"
**Solution**: 
- Check credentials di `.env.local`
- Check browser console (F12) untuk error detail
- Verify table exists di Supabase

---

## Next Steps / Pengembangan

Ide untuk extend aplikasi:

1. **Authentication**
   - Login/register user
   - Per-user data isolation

2. **Advanced Features**
   - Search & filter barang
   - Export to CSV
   - Batch import
   - Price adjustment

3. **Analytics**
   - Stock trend chart
   - Sales report
   - Best sellers

4. **Performance**
   - Pagination
   - Caching
   - Virtualized list

5. **UI/UX**
   - Dark mode
   - Theme customization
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
1. SETUP_GUIDE.md - untuk setup issues
2. DOKUMENTASI.md - untuk understanding
3. ALUR_DATA.md - untuk how it works
4. Browser console - untuk error details

---

## Credits

Built with:
- React for UI
- Vite for tooling
- Supabase for backend
- Love for learning

---

**Last Updated**: 22 April 2026

Happy Coding!
