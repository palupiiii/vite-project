# Ringkasan File & Struktur Project

Panduan cepat untuk memahami setiap file dalam project.

---

## Struktur Folder Lengkap

```
vite-project/
├── README.md                    # Overview project (mulai dari sini!)
├── DOKUMENTASI.md              # Dokumentasi lengkap
├── SETUP_GUIDE.md              # Panduan setup step-by-step
├── ALUR_DATA.md                # Diagram alur data
├── FILE_STRUCTURE.md           # File ini
├── .env.local.example          # Template environment variables
├── .env.local                  # ⚠️ JANGAN di-commit (personal credentials)
├── .gitignore                  # Git ignore rules
├── eslint.config.js            # ESLint configuration
├── vite.config.js              # Vite configuration
├── index.html                  # HTML entry point
├── package.json                # NPM dependencies & scripts
├── package-lock.json           # Lock file dependencies
│
├── public/                     # Static assets
│   └── (favicon, images, dll)
│
├── node_modules/               # Installed dependencies (gitignore)
│   └── (banyak folder...)
│
└── src/                        # SOURCE CODE (Paling penting!)
    ├── main.jsx                # React entry point
    ├── App.jsx                 # Main orchestrator component
    ├── App.css                 # Global styles
    ├── index.css               # Base styles & CSS Reset
    ├── assets/                 # Images, logos
    │   ├── react.svg
    │   ├── vite.svg
    │   └── hero.png
    │
    ├── components/             # React components
    │   ├── BarangForm.jsx      # Form input (add/edit)
    │   ├── BarangForm.css      # Form styling
    │   ├── BarangList.jsx      # List container & summary
    │   ├── BarangList.css      # List styling
    │   ├── BarangItem.jsx      # Individual item
    │   └── BarangItem.css      # Item styling
    │
    ├── models/                 # Data models (OOP)
    │   └── Barang.js           # Barang class dengan validasi
    │
    └── services/               # Business logic & API
        └── supabaseClient.js   # Supabase initialization & CRUD operations
```

---

## Penjelasan File Penting

### PERLU DIBACA DULU (Priority)

#### 1. **README.md**
- **Fungsi**: Overview project
- **Isi**: Quick start, fitur, tech stack
- **Baca ketika**: Pertama kali melihat project

#### 2. **SETUP_GUIDE.md**
- **Fungsi**: Panduan setup lengkap
- **Isi**: Install npm, setup Supabase, SQL query, menjalankan app
- **Baca ketika**: Setup project baru, ada error setup

#### 3. **DOKUMENTASI.md**
- **Fungsi**: Dokumentasi teknis lengkap
- **Isi**: Penjelasan komponen, service, model, best practice
- **Baca ketika**: Ingin memahami detail implementasi

#### 4. **ALUR_DATA.md**
- **Fungsi**: Diagram alur data dengan penjelasan
- **Isi**: Step-by-step untuk READ, CREATE, UPDATE, DELETE
- **Baca ketika**: Ingin memahami cara aplikasi bekerja

---

### FILE KONFIGURASI

#### **.env.local.example**
```env
# Ini adalah template environment variables
# Rename ke .env.local dan isi dengan credentials Supabase Anda
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
```
- **Penting**: Jangan commit `.env.local` (sudah di .gitignore)
- **Gunakan**: Copy ke `.env.local` dan edit values

#### **.gitignore**
- Memberi tahu git file mana yang tidak perlu di-commit
- Includes: `.env.local`, `node_modules/`, build outputs

#### **vite.config.js**
- Konfigurasi Vite build tool
- Setup React plugin untuk HMR (Hot Module Replacement)

#### **eslint.config.js**
- Konfigurasi ESLint untuk code quality
- Rules untuk React best practices

#### **package.json**
```json
{
  "name": "vite-project",
  "scripts": {
    "dev": "npm run dev",      // Development server
    "build": "vite build",     // Production build
    "lint": "eslint .",        // Code linting
    "preview": "vite preview"  // Preview build
  },
  "dependencies": {
    "react": "^19.2.5",
    "react-dom": "^19.2.5",
    "@supabase/supabase-js": "^2.38.0"  // ← Added
  }
}
```

#### **index.html**
- HTML entry point untuk aplikasi
- Terdapat tag `<div id="root"></div>` untuk React mount

---

### SOURCE CODE FILES

#### **src/main.jsx** (Entry Point)
```javascript
// Ini adalah file pertama yang dijalankan
// Menandai React app ke DOM #root
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

---

#### **src/App.jsx** (Main Orchestrator) KEY FILE
```javascript
/**
 * Main component yang orchestrate semua bagian aplikasi
 * 
 * Tanggung jawab:
 * - Manage global state (barangList, selectedBarang, error, dll)
 * - Fetch data dari Supabase
 * - Handle CRUD operations
 * - Pass props ke child components
 */

// Import komponen & services
import { BarangForm } from './components/BarangForm'
import { BarangList } from './components/BarangList'
import { getAllBarang, addBarang, updateBarang, deleteBarang } from './services/supabaseClient'

// Manage semua state
const [barangList, setBarangList] = useState([])
const [selectedBarang, setSelectedBarang] = useState(null)
const [error, setError] = useState(null)

// Fetch data saat mount
useEffect(() => {
  fetchBarangList()
}, [])

// Pass handler ke children
<BarangForm onSubmit={handleFormSubmit} />
<BarangList onEdit={handleEdit} onDelete={handleDelete} />
```

---

#### **src/App.css** (Global Styles)
```css
/* Styling untuk header, main, footer */
/* Alert messages, buttons, responsive */

.app-header { /* Purple gradient header */ }
.alert { /* Error & success messages */ }
.cancel-edit-button { /* Cancel edit button */ }
```

---

#### **src/index.css** (Base Styles & CSS Reset)
```css
/* Global CSS variables */
:root {
  --primary: #667eea;
  --success: #4CAF50;
  --font-family: system-ui, sans-serif;
  /* dll */
}

/* Typography, form elements reset */
body { /* font, colors */ }
h1, h2, h3 { /* heading styles */ }
input, textarea { /* form reset */ }
```

---

### COMPONENTS (src/components/)

#### **BarangForm.jsx** (Form Input)
```javascript
/**
 * Form untuk tambah & edit barang
 * 
 * Props:
 * - onSubmit: callback saat submit
 * - initialData: untuk mode edit
 * - isLoading: loading state
 * 
 * Features:
 * - Validasi input
 * - Error messages per field
 * - Dynamic button text (Tambah/Update)
 */

export function BarangForm({ onSubmit, initialData, isLoading }) {
  // State management untuk form
  const [formData, setFormData] = useState(...)
  const [errors, setErrors] = useState(...)
  
  // Validasi & submit handler
  const handleSubmit = async (e) => { ... }
  
  return (
    <form onSubmit={handleSubmit}>
      {/* Input fields */}
      {/* Error messages */}
      {/* Submit button */}
    </form>
  )
}
```

#### **BarangForm.css** (Form Styling)
```css
.barang-form-container { /* Container */ }
.form-group { /* Input group */ }
.form-group input { /* Input field */ }
.submit-button { /* Submit button */ }
.error-message { /* Error text */ }
```

---

#### **BarangList.jsx** (List Container)
```javascript
/**
 * Menampilkan list barang dengan summary
 * 
 * Props:
 * - barangList: Array of Barang
 * - onEdit: edit handler
 * - onDelete: delete handler
 * 
 * Features:
 * - Empty state
 * - Loading state
 * - Summary (total, stok, nilai)
 * - Map items ke BarangItem
 */

export function BarangList({
  barangList,
  onEdit,
  onDelete,
  isLoading
}) {
  // Handle empty & loading states
  if (isLoading) return <LoadingState />
  if (barangList.length === 0) return <EmptyState />
  
  // Calculate & display summary
  const totalStok = barangList.reduce(...)
  const totalNilai = barangList.reduce(...)
  
  // Render list items
  return (
    <div>
      <SummaryInfo stats={...} />
      <BarangItem barangList.map(...) />
    </div>
  )
}
```

#### **BarangList.css** (List Styling)
```css
.list-summary { /* Summary stats */ }
.barang-list { /* List container */ }
.empty-state { /* Empty message */ }
.loading-state { /* Spinner */ }
```

---

#### **BarangItem.jsx** (Individual Item)
```javascript
/**
 * Menampilkan satu barang dalam list
 * 
 * Props:
 * - barang: Barang object
 * - onEdit: edit handler
 * - onDelete: delete handler
 * 
 * Features:
 * - Show barang info (nama, harga, stok)
 * - Status badge (Available/Out of Stock)
 * - Edit & Delete buttons
 * - Delete confirmation
 */

export function BarangItem({ barang, onEdit, onDelete }) {
  const handleDeleteClick = () => {
    if (window.confirm(`Yakin hapus "${barang.nama}"?`)) {
      onDelete(barang.id)
    }
  }
  
  return (
    <div className="barang-item">
      {/* Barang info */}
      {/* Status badge */}
      {/* Action buttons */}
    </div>
  )
}
```

#### **BarangItem.css** (Item Styling)
```css
.barang-item { /* Item container */ }
.barang-nama { /* Product name */ }
.stock-badge { /* Status badge */ }
.btn { /* Buttons */ }
```

---

### MODELS (src/models/)

#### **Barang.js** (OOP Class) KEY FILE
```javascript
/**
 * Class Barang - Data model dengan OOP
 * 
 * Tanggung jawab:
 * - Menyajikan struktur data barang
 * - Validasi data
 * - Method-method utility
 */

export class Barang {
  constructor(nama, harga, stok, id = null) {
    // Validasi di constructor
    if (!nama) throw new Error('Nama tidak valid')
    if (harga <= 0) throw new Error('Harga tidak valid')
    if (stok < 0) throw new Error('Stok tidak valid')
    
    this.id = id
    this.nama = nama
    this.harga = harga
    this.stok = stok
  }
  
  // Instance methods
  isValid() { /* Check valid */ }
  toJSON() { /* Convert ke JSON */ }
  update(data) { /* Update properties */ }
  getFormattedHarga() { /* Format ke Rp */ }
  isAvailable() { /* Check stok > 0 */ }
}
```

---

### SERVICES (src/services/)

#### **supabaseClient.js** (Database Layer) KEY FILE
```javascript
/**
 * Service layer untuk Supabase
 * 
 * Tanggung jawab:
 * - Initialize Supabase client
 * - CRUD operations (getAllBarang, addBarang, etc)
 * - Error handling
 * - Data transformation (JSON → Barang object)
 */

import { createClient } from '@supabase/supabase-js'

// Initialize client
const supabase = createClient(url, key)

// Database operations
export async function getAllBarang() {
  // SELECT * FROM barang
  // Return Array<Barang>
}

export async function addBarang(barang) {
  // INSERT INTO barang
  // Return Barang with ID
}

export async function updateBarang(id, data) {
  // UPDATE barang SET ...
  // Return updated Barang
}

export async function deleteBarang(id) {
  // DELETE FROM barang
}
```

---

## Alur Import/Export

```javascript
// 1. Entry point
main.jsx → App.jsx

// 2. App.jsx import components
App.jsx → {BarangForm, BarangList}

// 3. BarangList render BarangItem
BarangList.jsx → BarangItem.jsx

// 4. App.jsx import services
App.jsx → supabaseClient.js

// 5. supabaseClient import model
supabaseClient.js → Barang.js

// 6. App.jsx import models
App.jsx → Barang.js
```

---

## Data Types & Flow

```
User Input
    ↓
BarangForm (component)
    ↓
App.jsx (state management)
    ↓
supabaseClient (service)
    ↓
Barang (model/validation)
    ↓
Supabase Database
```

---

## Built-in Commands

```bash
# Development
npm run dev          # Start dev server

# Production
npm run build        # Build untuk production
npm run preview      # Preview production build

# Code Quality
npm run lint         # Check code with ESLint
```

---

## Key Takeaways

1. **Modular Structure**: Setiap file punya tanggung jawab tertentu
2. **Separation of Concerns**: UI (components) vs Logic (services) vs Data (models)
3. **Reusability**: Components & functions dapat digunakan ulang
4. **Testability**: Mudah di-test karena structure yang jelas
5. **Maintainability**: Mudah diubah & diupdate tanpa efek samping

---

## "Saya ingin... "

| Kebutuhan | File yang baca/edit |
|-----------|-------------------|
| Tambah field baru | `Barang.js` + `BarangForm.jsx` |
| Ubah styling button | `App.css` atau component CSS |
| Tambah validasi | `Barang.js` constructor |
| Change action saat submit | `App.jsx` handleFormSubmit() |
| Tambah alert message | `App.jsx` setSuccessMessage() |
| Ubah format harga | `Barang.js` getFormattedHarga() |
| Tambah filter | `supabaseClient.js` getAllBarang() |
| Ubah query database | `supabaseClient.js` function |

---

**Happy Exploring!**

Terakhir diupdate: 22 April 2026
