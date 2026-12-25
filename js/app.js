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
// Sumber: BNPB InaRISK
// ======================================

// ======================================
// BATAS KECAMATAN KABUPATEN BANDUNG
// ======================================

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

    batasKecamatan.eachLayer(function (layer) {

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

// Seluruh nilai suhu di bawah adalah simulasi.

const monitoringPoints = [{
        name: 'Titik Pemantauan 1',
        location: 'Soreang',
        lat: -7.0242,
        lng: 107.5187,
        temperature: null,
        photo: null,
        history: [25, 26, 25.5, 27, 26.5, 28, 27]
    },
    {
        name: 'Titik Pemantauan 2',
        location: 'Ciwidey',
        lat: -7.0825,
        lng: 107.4600,
        temperature: null,
        photo: null,
        history: [20, 21, 20.5, 22, 21.5, 23, 22]
    },
    {
        name: 'Titik Pemantauan 3',
        location: 'Baleendah',
        lat: -7.0020,
        lng: 107.6210,
        temperature: null,
        photo: null,
        history: [27, 28, 28.5, 29, 28, 30, 29]
    },
    {
        name: 'Titik Pemantauan 4',
        location: 'Dayeuhkolot',
        lat: -6.9870,
        lng: 107.6200,
        temperature: null,
        photo: null,
        history: [26, 27, 27.5, 28, 29, 28.5, 30]
    },
    {
        name: 'Titik Pemantauan 5',
        location: 'Pangalengan',
        lat: -7.1800,
        lng: 107.5750,
        temperature: null,
        photo: null,
        history: [18, 19, 18.5, 20, 19.5, 21, 20]
    },
    {
        name: 'Titik Pemantauan 6',
        location: 'Cicalengka',
        lat: -6.9820,
        lng: 107.8310,
        temperature: null,
        photo: null,
        history: [25, 26, 27, 26.5, 28, 27.5, 29]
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
        labels: timeLabels,

        datasets: [{
            label: 'Suhu (°C)',
            data: monitoringPoints[0].history,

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

    temperatureChart.data.datasets[0].data = point.history;

    temperatureChart.data.datasets[0].label =
        'Suhu Simulasi - ' + point.location;

    temperatureChart.update();

    updateStatistics(point);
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