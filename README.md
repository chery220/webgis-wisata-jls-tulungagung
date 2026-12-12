# WebGIS Pariwisata Pantai JLS — Kabupaten Tulungagung

Aplikasi peta digital interaktif berbasis web untuk memvisualisasikan sebaran objek wisata pantai di sepanjang Jalur Lintas Selatan (JLS) serta hasil analisis aksesibilitas di Kabupaten Tulungagung, Provinsi Jawa Timur.

## Fitur Utama
- **Pilihan Basemap:** OpenStreetMap dan Citra Satelit (Esri World Imagery).
- **6 Layer Interaktif (Toggle):**
  1. Pantai JLS (Digitasi Mandiri) — dibedakan berdasarkan akses langsung JLS dan jalan lokal.
  2. Simpul Transportasi (Stasiun Tulungagung & Terminal Gayatri).
  3. Rute Aksesibilitas JLS (*Network Analysis Shortest Path*).
  4. Zona Buffer Jalan 1 km.
  5. Jaringan Jalan Utama (`primary`, `secondary`, `tertiary`).
  6. Batas Administrasi Kecamatan & Data Statistik BPS.
- **Popup & Tooltip Atribut:** Menampilkan nama pantai, kecamatan, status akses JLS, panjang rute (km), serta luas wilayah kecamatan.
- **Pencarian Lokasi:** Kolom pencarian cepat untuk melompat (*fly-to*) ke pantai tujuan.
- **Desain Responsif:** Mendukung tampilan layar desktop dan perangkat mobile.

## Teknologi yang Digunakan
- HTML5, CSS3, JavaScript
- [Leaflet.js v1.9.4](https://www.google.com/search?q=https%3A%2F%2Fleafletjs.com%2F)
- Data spasial format GeoJSON (`EPSG:4326`)

## Link Web Map Online
- URL: `https://chery220.github.io/webgis-wisata-jls-tulungagung/`
