// =====================================
// THINGSPEAK CONFIGURATION
// =====================================

let temperatureHistory = {};
const THINGSPEAK_CHANNEL_ID = '3629358';
const THINGSPEAK_READ_API_KEY = 'EMHI74OGY8GIB160';

const THINGSPEAK_URL =
    `https://api.thingspeak.com/channels/${THINGSPEAK_CHANNEL_ID}/feeds.json?api_key=${THINGSPEAK_READ_API_KEY}&results=60`;

/* =====================================
   GEOMONITOR
   Kabupaten Bandung, Jawa Barat
===================================== */

// 1. INISIALISASI PETA

window.map = L.map('map').setView([-7.0253, 107.5198], 11);
const map = window.map;

// SATELLITE MAP - ESRI WORLD IMAGERY
L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles &copy; Esri, Maxar, Earthstar Geographics',
        maxZoom: 19
    }
).addTo(map);

// LABEL NAMA WILAYAH DI ATAS CITRA SATELIT
L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Labels &copy; Esri',
        maxZoom: 19,
        pane: 'overlayPane'
    }
).addTo(map);

// =====================================
// BATAS ADMINISTRASI KABUPATEN
// DATA: BNPB INARISK
// =====================================

const batasKabupaten = L.esri.featureLayer({
    url: 'https://gis.bnpb.go.id/server/rest/services/inarisk/batas_administrasi/MapServer/2',

    where: "WADMKK = 'Bandung' AND WADMPR = 'Jawa Barat'",

    style: function () {
        return {
            color: '#D62828',
            weight: 4,
            opacity: 1,
            fillColor: '#D62828',
            fillOpacity: 0.03
        };
    },

    onEachFeature: function (feature, layer) {
        layer.bindPopup(`
            <strong>Kabupaten Bandung</strong><br>
            Provinsi Jawa Barat<br>
            Sumber: BNPB InaRISK
        `);
    }
}).addTo(map);


// ======================================
// BATAS KECAMATAN KABUPATEN BANDUNG
// ======================================
const daftarLayerKecamatan = [];
window.batasKecamatan = L.esri.featureLayer({
    url: 'https://gis.bnpb.go.id/server/rest/services/inarisk/batas_administrasi/MapServer/3',

    where: "WADMKK = 'Bandung' AND WADMPR = 'Jawa Barat'",

    style: function () {
        return {
            color: '#0066CC',
            weight: 2,
            opacity: 1,
            dashArray: '6, 4',
            fillColor: '#0066CC',
            fillOpacity: 0.02
        };
    },

    onEachFeature: function (feature, layer) {
        const namaKecamatan = feature.properties.WADMKC;

        // Simpan layer kecamatan
        daftarLayerKecamatan.push(layer);

        layer.bindPopup(`
            <div style="font-family: Arial; min-width: 160px;">
                <strong style="color: #176B4D;">
                    ${namaKecamatan}
                </strong>
                <hr>
                Kabupaten Bandung<br>
                Provinsi Jawa Barat<br>
                <small>Sumber: BNPB InaRISK</small>
            </div>
        `);

        // Label nama kecamatan
        layer.bindTooltip(namaKecamatan, {
            permanent: false,
            direction: 'center',
            className: 'kecamatan-label',
            opacity: 1
        });

        // Periksa zoom ketika wilayah ditambahkan
        layer.on('add', function () {
            if (map.getZoom() >= 12) {
                layer.openTooltip();
            }
        });
    }

}).addTo(map);



// ======================================
// LABEL KECAMATAN BERDASARKAN ZOOM
// ======================================

map.on('zoomend', function () {
    const zoomLevel = map.getZoom();

    daftarLayerKecamatan.forEach(function (layer) {
        if (!layer.getTooltip()) return;

        if (zoomLevel >= 12) {
            layer.openTooltip();
        } else {
            layer.closeTooltip();
        }
    });
});



// Kontrol untuk mengatur tampilan batas wilayah
L.control.layers(
    null, {
        "Batas Kabupaten": batasKabupaten,
        "Batas Kecamatan": batasKecamatan
    }, {
        collapsed: true
    }
).addTo(map);

// ======================================
// LEGENDA PETA GEOMONITOR
// ======================================

const legend = L.control({
    position: 'bottomleft'
});

legend.onAdd = function () {

    const div = L.DomUtil.create('div', 'map-legend');

    div.innerHTML = `
        <div style="
            background: white;
            padding: 12px 15px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
            font-family: Arial, sans-serif;
            min-width: 180px;
        ">

            <h4 style="
                margin: 0 0 12px;
                font-size: 14px;
                color: #176B4D;
            ">
                LEGENDA PETA
            </h4>

            <div style="
                display: flex;
                align-items: center;
                margin-bottom: 9px;
                gap: 10px;
            ">
                <span style="
                    width: 30px;
                    border-top: 4px solid #D62828;
                "></span>
                <span style="font-size: 12px;">
                    Batas Kabupaten
                </span>
            </div>

            <div style="
                display: flex;
                align-items: center;
                margin-bottom: 9px;
                gap: 10px;
            ">
                <span style="
                    width: 30px;
                    border-top: 2px dashed #0066CC;
                "></span>
                <span style="font-size: 12px;">
                    Batas Kecamatan
                </span>
            </div>

            <div style="
                display: flex;
                align-items: center;
                gap: 10px;
            ">
                <span style="
                    width: 12px;
                    height: 12px;
                    background: #2583D8;
                    border-radius: 50%;
                    margin-left: 9px;
                    margin-right: 9px;
                "></span>
                <span style="font-size: 12px;">
                    Titik Pemantauan
                </span>
            </div>

        </div>
    `;

    return div;
};

legend.addTo(map);


// 2. DATA TITIK PEMANTAUAN

// Seluruh nilai suhu dan history di bawah adalah simulasi.

const monitoringPoints = [{
        id: 1,
        name: 'Stadion Si Jalak Harupat',
        location: 'Kutawaringin',
        lat: -6.9965,
        lng: 107.5297,
        temperature: null,
        photo: 'foto/titik1.jpg',
        history: [25, 26, 25.5, 27, 26.5, 28, 27]
    },
    {
        id: 2,
        name: 'Pusat Soreang',
        location: 'Soreang',
        lat: -7.0252,
        lng: 107.5260,
        temperature: null,
        photo: 'foto/titik2.jpg',
        history: [25, 26, 25.5, 27, 26.5, 28, 27]
    },
    {
        id: 3,
        name: 'Alun-alun Majalaya',
        location: 'Majalaya',
        lat: -7.0480,
        lng: 107.7540,
        temperature: null,
        photo: 'foto/titik3.jpg',
        history: [27, 28, 28.5, 29, 28, 30, 29]
    },
    {
        id: 4,
        name: 'Situ Cileunca',
        location: 'Pangalengan',
        lat: -7.1900,
        lng: 107.5500,
        temperature: null,
        photo: 'foto/titik4.jpg',
        history: [18, 19, 18.5, 20, 19.5, 21, 20]
    },
    {
        id: 5,
        name: 'Kawah Putih',
        location: 'Pasirjambu',
        lat: -7.1662,
        lng: 107.4022,
        temperature: null,
        photo: 'foto/titik5.jpg',
        history: [20, 21, 20.5, 22, 21.5, 23, 22]
    },
    {
        id: 6,
        name: 'Situ Patenggang',
        location: 'Rancabali',
        lat: -7.1668,
        lng: 107.3580,
        temperature: null,
        photo: 'foto/titik6.jpg',
        history: [19, 20, 19.5, 21, 20.5, 22, 21]
    }
];

window.monitoringPoints = monitoringPoints;


// 3. LABEL WAKTU GRAFIK

const timeLabels = [
    '07.00',
    '09.00',
    '11.00',
    '13.00',
    '15.00',
    '17.00',
    '19.00'
];


// 4. INISIALISASI GRAFIK

const chartCanvas = document.getElementById('temperatureChart');

const temperatureChart = new Chart(chartCanvas, {
    type: 'line',

    data: {
        labels: [],

        datasets: [{
            label: 'Suhu (°C)',
            data: [],

            borderColor: '#ffe9e9',
            backgroundColor: 'rgba(23, 107, 77, 0.10)',

            borderWidth: 3,
            fill: true,
            tension: 0.4,

            pointRadius: 4,
            pointBackgroundColor: '#9bafa8',
            pointHoverRadius: 7
        }]
    },

    options: {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
            legend: {
                display: true,
                position: 'top'
            }
        },

        scales: {
            y: {
                title: {
                    display: true,
                    text: 'Suhu (°C)'
                }
            },

            x: {
                title: {
                    display: true,
                    text: 'Waktu Pengamatan (Simulasi)'
                }
            }
        }
    }
});


// 5. MEMPERBARUI STATISTIK

function updateStatistics(point) {

    const temperatures = point.history;

    const average = temperatures.reduce(
        (total, value) => total + value, 0
    ) / temperatures.length;

    const highest = Math.max(...temperatures);
    const lowest = Math.min(...temperatures);

    document.getElementById('stat-average').textContent =
        average.toFixed(1) + ' °C';

    document.getElementById('stat-highest').textContent =
        highest.toFixed(1) + ' °C';

    document.getElementById('stat-lowest').textContent =
        lowest.toFixed(1) + ' °C';
}


// 6. MEMPERBARUI GRAFIK

function updateTemperatureChart(point) {

    const riwayat = temperatureHistory[point.id] || [];

    // Urutkan data dari waktu terlama ke terbaru
    const dataUrut = [...riwayat].sort(
        (a, b) => new Date(a.waktu) - new Date(b.waktu)
    );

    const labels = dataUrut.map(item =>
        new Date(item.waktu).toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit'
        })
    );

    const suhu = dataUrut.map(item => item.suhu);

    // Perbarui grafik
    temperatureChart.data.labels = labels;
    temperatureChart.data.datasets[0].data = suhu;
    temperatureChart.data.datasets[0].label =
        `Suhu - ${point.name}`;

    temperatureChart.update();

    // Hitung statistik
    const rataRata = suhu.length ?
        suhu.reduce((total, nilai) => total + nilai, 0) / suhu.length :
        null;

    const tertinggi = suhu.length ?
        Math.max(...suhu) :
        null;

    const terendah = suhu.length ?
        Math.min(...suhu) :
        null;

    document.getElementById('stat-average').textContent =
        rataRata !== null ? rataRata.toFixed(1) + ' °C' : '-- °C';

    document.getElementById('stat-highest').textContent =
        tertinggi !== null ? tertinggi.toFixed(1) + ' °C' : '-- °C';

    document.getElementById('stat-lowest').textContent =
        terendah !== null ? terendah.toFixed(1) + ' °C' : '-- °C';
}



// 7. MEMPERBARUI PANEL DETAIL

function showPointDetail(point) {

    document.getElementById('detail-name').textContent =
        point.name;

    document.getElementById('detail-location').textContent =
        point.location + ', Kabupaten Bandung';

    document.getElementById('detail-lat').textContent =
        point.lat.toFixed(6);

    document.getElementById('detail-lng').textContent =
        point.lng.toFixed(6);

    // Suhu aktual tetap belum tersedia.
    document.getElementById('detail-temperature').textContent =
        point.temperature !== null ?
        point.temperature + ' °C' :
        '-- °C';

    const photoContainer = document.getElementById('detail-photo');

    if (point.photo) {

        const image = document.createElement('img');

        image.src = point.photo;
        image.alt = 'Dokumentasi ' + point.name;
        image.className = 'monitoring-photo';

        photoContainer.replaceChildren(image);

    } else {

        photoContainer.innerHTML = `
            <div class="photo-placeholder">
                <span>📷</span>
                <p>Dokumentasi belum tersedia</p>
            </div>
        `;
    }

    const status = document.querySelector('.detail-status');

    status.textContent = point.temperature !== null ?
        'DATA SENSOR TERSEDIA' :
        'BELUM ADA DATA SENSOR';

    // Grafik dan statistik mengikuti titik yang dipilih.
    updateTemperatureChart(point);
}


// 8. MEMBUAT MARKER PETA

monitoringPoints.forEach((point, index) => {

    const marker = L.marker([
        point.lat,
        point.lng
    ]).addTo(map);

    point.marker = marker;

    marker.bindPopup(`
        <div style="font-family: Arial; min-width: 160px;">
            <h3 style="margin-bottom: 8px; color: #176B4D;">
                ${point.name}
            </h3>

            <p><strong>Lokasi:</strong> ${point.location}</p>

            <p><strong>Koordinat:</strong></p>

            <p>${point.lat}, ${point.lng}</p>

            <p><strong>Suhu:</strong> Belum tersedia</p>
        </div>
    `);

    marker.on('click', function () {
        showPointDetail(point);

        // Sinkronisasi pilihan filter grafik.
        document.getElementById('point-filter').value = index;
    });

});

// =====================================
// UPDATE DATA SUHU THINGSPEAK
// =====================================

async function ambilDataThingSpeak() {
    try {
        const response = await fetch(THINGSPEAK_URL);

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const data = await response.json();
        temperatureHistory = {};

        data.feeds.forEach(feed => {
            const id = Number(feed.field1);
            const suhu = Number(feed.field2);

            if (
                id >= 1 &&
                id <= 6 &&
                feed.field2 !== null &&
                feed.field2 !== "" &&
                Number.isFinite(suhu)
            ) {
                if (!temperatureHistory[id]) {
                    temperatureHistory[id] = [];
                }

                temperatureHistory[id].push({
                    suhu: suhu,
                    waktu: feed.created_at
                });
            }
        });

        const dataTerbaru = {};

        data.feeds.forEach(feed => {
            const id = Number(feed.field1);
            const suhu = Number(feed.field2);

            if (
                id >= 1 &&
                id <= 6 &&
                feed.field2 !== null &&
                feed.field2 !== "" &&
                Number.isFinite(suhu)
            ) {
                dataTerbaru[id] = {
                    suhu: suhu,
                    waktu: feed.created_at
                };
            }
        });

        monitoringPoints.forEach(point => {
            const dataPoint = dataTerbaru[point.id];

            if (dataPoint && point.marker) {
                point.temperature = dataPoint.suhu;

                point.marker.setPopupContent(`
                    <div style="font-family: Arial; min-width: 160px;">
                        <h3 style="color: #176B4D;">
                            ${point.name}
                        </h3>
                        <p><strong>Lokasi:</strong> ${point.location}</p>
                        <p><strong>Koordinat:</strong></p>
                        <p>${point.lat}, ${point.lng}</p>
                        <p><strong>Suhu:</strong> ${dataPoint.suhu.toFixed(1)} °C</p>
                        <small>Update: ${new Date(dataPoint.waktu).toLocaleString('id-ID')}</small>
                    </div>
                `);
            }
        });

        updateOverviewStats(dataTerbaru);

        console.log("Suhu berhasil diperbarui:", dataTerbaru);

    } catch (error) {
        console.error("Gagal mengambil data ThingSpeak:", error);
    }
}

// =====================================
// FUNGSI STATISTIK DASHBOARD
// =====================================

function updateOverviewStats(dataTerbaru) {

    const daftarSuhu = monitoringPoints
        .map(point => ({
            nama: point.name,
            suhu: dataTerbaru[point.id] ?.suhu
        }))
        .filter(item => Number.isFinite(item.suhu));

    if (daftarSuhu.length === 0) return;

    const totalSuhu = daftarSuhu.reduce(
        (total, item) => total + item.suhu, 0
    );

    const rataRata = totalSuhu / daftarSuhu.length;

    const tertinggi = daftarSuhu.reduce(
        (a, b) => b.suhu > a.suhu ? b : a
    );

    const terendah = daftarSuhu.reduce(
        (a, b) => b.suhu < a.suhu ? b : a
    );

    document.getElementById('overview-average').textContent =
        rataRata.toFixed(1) + ' °C';

    document.getElementById('overview-highest').textContent =
        tertinggi.suhu.toFixed(1) + ' °C';

    document.getElementById('overview-lowest').textContent =
        terendah.suhu.toFixed(1) + ' °C';

    document.getElementById('overview-highest-location').textContent =
        tertinggi.nama;

    document.getElementById('overview-lowest-location').textContent =
        terendah.nama;
}

// =====================================
// JALANKAN UPDATE OTOMATIS
// =====================================

ambilDataThingSpeak();
setInterval(ambilDataThingSpeak, 30000);


// 9. FILTER TITIK PEMANTAUAN

document.getElementById('point-filter').addEventListener(
    'change',
    function () {

        const selectedIndex = Number(this.value);

        const selectedPoint = monitoringPoints[selectedIndex];

        showPointDetail(selectedPoint);

        map.flyTo(
            [selectedPoint.lat, selectedPoint.lng],
            13
        );
    }
);


// 10. MENYESUAIKAN AREA PETA

const monitoringBounds = L.latLngBounds(
    monitoringPoints.map(point => [
        point.lat,
        point.lng
    ])
);

map.fitBounds(monitoringBounds, {
    padding: [40, 40]
});


// 11. TAMPILKAN DATA AWAL

showPointDetail(monitoringPoints[0]);

/* =========================================
   INTEGRASI DATA QGIS KE GEOMONITOR
========================================= */

// Menyimpan layer hasil QGIS
const qgisLayerGroup = L.layerGroup().addTo(map);

// Mengambil dan menampilkan data GeoJSON
async function loadQGISData() {
    try {
        const [batasData, bufferData, titikData] = await Promise.all([
            fetch('qgis-data/batas_kabupaten.geojson').then(res => {
                if (!res.ok) throw new Error('Gagal memuat batas kabupaten');
                return res.json();
            }),
            fetch('qgis-data/buffer_pemantauan.geojson').then(res => {
                if (!res.ok) throw new Error('Gagal memuat buffer');
                return res.json();
            }),
            fetch('qgis-data/titik_pemantauan.geojson').then(res => {
                if (!res.ok) throw new Error('Gagal memuat titik pemantauan');
                return res.json();
            })
        ]);

        // 1. BATAS KABUPATEN
        const batasQGIS = L.geoJSON(batasData, {
            style: {
                color: '#333333',
                weight: 3,
                fillOpacity: 0.02
            }
        });

        batasQGIS.addTo(qgisLayerGroup);

        // 2. AREA BUFFER
        const bufferQGIS = L.geoJSON(bufferData, {
            style: {
                color: '#2563eb',
                weight: 2,
                fillColor: '#60a5fa',
                fillOpacity: 0.15
            },
            onEachFeature: function (feature, layer) {
                const p = feature.properties;

                layer.bindPopup(`
                    <strong>Area Buffer Pemantauan</strong><br>
                    Lokasi: ${p.nama || '-'}<br>
                    Kecamatan: ${p.kecamatan || '-'}
                `);
            }
        });

        bufferQGIS.addTo(qgisLayerGroup);

        // 3. TITIK PEMANTAUAN
        const titikQGIS = L.geoJSON(titikData, {
            pointToLayer: function (feature, latlng) {
                return L.circleMarker(latlng, {
                    radius: 7,
                    color: '#ffffff',
                    weight: 2,
                    fillColor: '#dc2626',
                    fillOpacity: 1
                });
            },

            onEachFeature: function (feature, layer) {
                const p = feature.properties;

                layer.bindPopup(`
                    <strong>${p.nama || 'Titik Pemantauan'}</strong><br>
                    Kecamatan: ${p.kecamatan || '-'}<br>
                    Suhu: ${p.suhu_c ?? 'Belum tersedia'}<br>
                    Waktu: ${p.waktu || 'Belum tersedia'}
                `);
            }
        });

        titikQGIS.addTo(qgisLayerGroup);

        // Fokus ke batas wilayah Kabupaten Bandung
        map.fitBounds(batasQGIS.getBounds(), {
            padding: [40, 40],
            maxZoom: 11
        });

        console.log('Data QGIS berhasil dimuat!');
        console.log('Jumlah titik:', titikData.features.length);
        console.log('Batas kabupaten:', batasQGIS.getBounds());
        console.log('Buffer:', bufferQGIS.getLayers().length);
        console.log('Titik:', titikQGIS.getLayers().length);

    } catch (error) {
        console.error('Gagal memuat data QGIS:', error);
    }
}

// Jalankan integrasi
loadQGISData();


