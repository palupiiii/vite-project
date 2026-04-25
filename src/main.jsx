import { StrictMode } from 'react'; // React strict mode untuk development - detect issues lebih awal
import { createRoot } from 'react-dom/client'; // Vite/React 18+ API untuk render root element
import './index.css'; // Global CSS styling
import App from './App.jsx'; // Main component aplikasi

// ============ ENTRY POINT APLIKASI ============
// Vite build tool automatically membaca file ini (dikonfigurasi di vite.config.js)
// 
// Flow:
// 1. Vite load index.html (dari root project)
// 2. index.html load <script type="module" src="/src/main.jsx"></script>
// 3. main.jsx dijalankan oleh browser
// 4. React render app ke <div id="root"></div> di HTML
// 5. App component render (dan all children components)
// 
// createRoot() = React 18 API untuk root entry point (replace ReactDOM.render)
// getElementById('root') = cari <div id="root"></div> di index.html
// StrictMode = wrapper untuk development error detection (tidak tampil di production build)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* === REACT STRICT MODE === */}
    {/* Wrapper component untuk development-only error detection */}
    {/* Cek: */}
    {/*   - Double render pada mount (detect state management issues) */}
    {/*   - Deprecated lifecycle method usage */}
    {/*   - Deprecated string ref API */}
    {/* Not included di production build - hanya development & testing */}
    
    {/* === APP COMPONENT === */}
    {/* Main component aplikasi dengan routing & authentication */}
    {/* Render App ke <div id="root"></div> di index.html */}
    {/* App component include: */}
    {/*   - Authentication check (check if user sudah login) */}
    {/*   - React Router setup untuk page navigation */}
    {/*   - All pages & components (Login, FormInputPage, DataBarangPage) */}
    <App />
  </StrictMode>,
);
