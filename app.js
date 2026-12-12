const INITIAL_CENTER = [-8.13, 111.90];
const INITIAL_ZOOM = 11;

const map = L.map("map", {
  center: INITIAL_CENTER,
  zoom: INITIAL_ZOOM,
});

// Basemaps
const osm = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "&copy; OpenStreetMap contributors",
});

const esriSat = L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  {
    maxZoom: 19,
    attribution: "Tiles &copy; Esri",
  }
);

osm.addTo(map);

const baseMaps = {
  "OpenStreetMap": osm,
  "Citra Satelit (Esri)": esriSat,
};

// Layer groups
const kecLayer = L.layerGroup().addTo(map);
const bufferLayer = L.layerGroup();
const jalanLayer = L.layerGroup().addTo(map);
const ruteLayer = L.layerGroup().addTo(map);
const pantaiLayer = L.layerGroup().addTo(map);
const simpulLayer = L.layerGroup().addTo(map);

const overlayMaps = {
  "Pantai JLS (Digitasi)": pantaiLayer,
  "Simpul Transportasi": simpulLayer,
  "Rute Aksesibilitas JLS": ruteLayer,
  "Zona Buffer Jalan 1 km": bufferLayer,
  "Jaringan Jalan Utama": jalanLayer,
  "Batas Kecamatan & BPS": kecLayer,
};

L.control.layers(baseMaps, overlayMaps, { collapsed: true }).addTo(map);

// Simpan daftar pantai untuk fitur pencarian
const beachIndex = [];

function loadGeoJSON(url, options, targetGroup) {
  return fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(`Gagal memuat ${url}`);
      return res.json();
    })
    .then((data) => {
      const layer = L.geoJSON(data, options);
      layer.addTo(targetGroup);
      return layer;
    })
    .catch((err) => console.warn(err.message));
}

// 1. Batas Kecamatan & Data BPS
loadGeoJSON(
  "data/kecamatan.geojson",
  {
    style: {
      color: "#4f46e5",
      weight: 1.5,
      fillColor: "#6366f1",
      fillOpacity: 0.1,
    },
    onEachFeature: (feature, layer) => {
      const p = feature.properties || {};
      const nama = p.NAME_3 || "-";
      const ibukota = p.Sheet1_Ibu_Kota || "-";
      const luas = p.Sheet1_Luas_Km2 ?? "-";
      const jmlPantai = p.nama_wisata_count ?? 0;
      layer.bindPopup(
        `<div class="popup-title">Kecamatan ${nama}</div>
         <div class="popup-meta">
           Ibu Kota: ${ibukota}<br>
           Luas Wilayah: ${luas} km²<br>
           Jumlah Pantai JLS: <strong>${jmlPantai}</strong>
         </div>`
      );
    },
  },
  kecLayer
);

// 2. Buffer Jalan 1 km
loadGeoJSON(
  "data/buffer_jalan.geojson",
  {
    style: {
      color: "#d97706",
      weight: 1,
      fillColor: "#f59e0b",
      fillOpacity: 0.28,
    },
    onEachFeature: (feature, layer) => {
      layer.bindPopup(
        `<div class="popup-title">Zona Buffer Jalan 1 km</div>
         <div class="popup-meta">Area jangkauan radius 1.000 meter dari jaringan jalan utama.</div>`
      );
    },
  },
  bufferLayer
);

// 3. Jaringan Jalan Utama
loadGeoJSON(
  "data/jalan.geojson",
  {
    style: {
      color: "#64748b",
      weight: 1.8,
      opacity: 0.85,
    },
    onEachFeature: (feature, layer) => {
      const p = feature.properties || {};
      const nama = p.name || "Jalan Tanpa Nama";
      const kelas = p.highway || "-";
      layer.bindPopup(
        `<div class="popup-title">${nama}</div>
         <div class="popup-meta">Kelas Jalan: ${kelas}</div>`
      );
    },
  },
  jalanLayer
);

// 4. Rute Aksesibilitas JLS
loadGeoJSON(
  "data/rute_jls.geojson",
  {
    style: {
      color: "#dc2626",
      weight: 3.2,
      opacity: 0.9,
    },
    onEachFeature: (feature, layer) => {
      const p = feature.properties || {};
      const pantai = p.nama_wisata || "-";
      const jarakKm =
        p.cost !== null && p.cost !== undefined
          ? `${(Number(p.cost) / 1000).toFixed(2)} km`
          : "Tidak terhubung jaringan utama";
      layer.bindPopup(
        `<div class="popup-title">Rute ke ${pantai}</div>
         <div class="popup-meta">
           Titik Awal: Stasiun Tulungagung<br>
           Panjang Rute: <strong>${jarakKm}</strong>
         </div>`
      );
    },
  },
  ruteLayer
);

// 5. Titik Pantai JLS (Digitasi)
loadGeoJSON(
  "data/pantai_jls.geojson",
  {
    pointToLayer: (feature, latlng) => {
      const akses = (feature.properties && feature.properties.akses_jls) || "";
      const isJls = akses.toLowerCase().includes("langsung");
      return L.circleMarker(latlng, {
        radius: 7,
        fillColor: isJls ? "#0ea5e9" : "#f97316",
        color: "#ffffff",
        weight: 2,
        opacity: 1,
        fillOpacity: 0.95,
      });
    },
    onEachFeature: (feature, layer) => {
      const p = feature.properties || {};
      const nama = p.nama_wisata || "Pantai";
      const kec = p.kecamatan || "-";
      const akses = p.akses_jls || "-";
      layer.bindPopup(
        `<div class="popup-title">${nama}</div>
         <div class="popup-meta">
           Kecamatan: ${kec}<br>
           Akses JLS: <strong>${akses}</strong>
         </div>`
      );
      layer.bindTooltip(nama, { direction: "top", offset: [0, -6] });

      const latlng = layer.getLatLng();
      beachIndex.push({ nama, kec, akses, latlng, layer });
    },
  },
  pantaiLayer
);

// 6. Simpul Transportasi
loadGeoJSON(
  "data/simpul_transportasi.geojson",
  {
    pointToLayer: (feature, latlng) =>
      L.circleMarker(latlng, {
        radius: 8,
        fillColor: "#16a34a",
        color: "#ffffff",
        weight: 2,
        opacity: 1,
        fillOpacity: 1,
      }),
    onEachFeature: (feature, layer) => {
      const p = feature.properties || {};
      const nama = p.nama || "Simpul Transportasi";
      const jenis = p.jenis || "-";
      layer.bindPopup(
        `<div class="popup-title">${nama}</div>
         <div class="popup-meta">Jenis: ${jenis}</div>`
      );
      layer.bindTooltip(nama, { direction: "top", offset: [0, -6] });
    },
  },
  simpulLayer
);

// Fitur Pencarian Pantai
const searchInput = document.getElementById("searchInput");
const searchResults = document.getElementById("searchResults");
const resetBtn = document.getElementById("resetBtn");

searchInput.addEventListener("input", () => {
  const q = searchInput.value.trim().toLowerCase();
  searchResults.innerHTML = "";
  if (!q) {
    searchResults.hidden = true;
    return;
  }

  const matches = beachIndex
    .filter(
      (item) =>
        item.nama.toLowerCase().includes(q) ||
        item.kec.toLowerCase().includes(q)
    )
    .slice(0, 8);

  if (matches.length === 0) {
    searchResults.hidden = true;
    return;
  }

  matches.forEach((item) => {
    const li = document.createElement("li");
    li.innerHTML = `${item.nama}<small>Kec. ${item.kec} &middot; ${item.akses}</small>`;
    li.addEventListener("click", () => {
      map.flyTo(item.latlng, 15, { duration: 0.9 });
      item.layer.openPopup();
      searchInput.value = item.nama;
      searchResults.hidden = true;
    });
    searchResults.appendChild(li);
  });

  searchResults.hidden = false;
});

document.addEventListener("click", (e) => {
  if (!e.target.closest(".search-wrap")) {
    searchResults.hidden = true;
  }
});

resetBtn.addEventListener("click", () => {
  map.flyTo(INITIAL_CENTER, INITIAL_ZOOM, { duration: 0.8 });
  searchInput.value = "";
  searchResults.hidden = true;
});

// Toggle Legenda
const toggleLegendBtn = document.getElementById("toggleLegendBtn");
const legendBody = document.getElementById("legendBody");
toggleLegendBtn.addEventListener("click", () => {
  const collapsed = legendBody.classList.toggle("collapsed");
  toggleLegendBtn.textContent = collapsed ? "+" : "–";
});