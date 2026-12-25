/* =====================================
   GEOMONITOR - FILTER KECAMATAN
===================================== */

document.addEventListener('DOMContentLoaded', function () {

    const map = window.map;
    const monitoringPoints = window.monitoringPoints;
    const batasKecamatan = window.batasKecamatan;

    const filterSelect = document.getElementById('filter-kecamatan');
    const filterInfo = document.getElementById('filter-info');

    if (!map || !monitoringPoints || !batasKecamatan || !filterSelect) {
        console.error('Data peta atau filter tidak ditemukan.');
        return;
    }

    let daftarKecamatan = [];

    // 1. Mengambil data polygon kecamatan
    function muatKecamatan() {

        daftarKecamatan = [];

        filterSelect.innerHTML =
            '<option value="all">Semua Kecamatan</option>';

        batasKecamatan.eachFeature(function (layer) {

            const feature = layer.feature;
            const nama = feature.properties.WADMKC;

            if (!nama) return;

            const sudahAda = daftarKecamatan.some(
                item => item.nama === nama
            );

            if (!sudahAda) {

                daftarKecamatan.push({
                    nama: nama,
                    feature: feature,
                    layer: layer
                });

                const option = document.createElement('option');
                option.value = nama;
                option.textContent = nama;

                filterSelect.appendChild(option);
            }
        });

        console.log('Kecamatan berhasil dimuat:', daftarKecamatan);
    }

    // 2. Menampilkan atau menyembunyikan marker
    function terapkanFilter(namaKecamatan) {

        let jumlahTampil = 0;

        monitoringPoints.forEach(function (point) {

            const marker = point.marker;

            if (!marker) return;

            if (namaKecamatan === 'all') {

                if (!map.hasLayer(marker)) {
                    marker.addTo(map);
                }

                jumlahTampil++;
                return;
            }

            const kecamatanDipilih = daftarKecamatan.find(
                item => item.nama === namaKecamatan
            );

            if (!kecamatanDipilih) return;

            const titik = turf.point([
                point.lng,
                point.lat
            ]);

            const beradaDiKecamatan = turf.booleanPointInPolygon(
                titik,
                kecamatanDipilih.feature
            );

            if (beradaDiKecamatan) {

                if (!map.hasLayer(marker)) {
                    marker.addTo(map);
                }

                jumlahTampil++;

            } else {

                if (map.hasLayer(marker)) {
                    map.removeLayer(marker);
                }
            }
        });

        // 3. Memperbarui informasi filter
        if (namaKecamatan === 'all') {

            filterInfo.textContent =
                `Menampilkan seluruh ${jumlahTampil} titik pemantauan.`;

        } else {

            filterInfo.textContent =
                `Menampilkan ${jumlahTampil} titik pemantauan di Kecamatan ${namaKecamatan}.`;
        }
    }

    // 4. Menjalankan filter saat dropdown berubah
    filterSelect.addEventListener('change', function () {

        terapkanFilter(this.value);

    });

    // 5. Menunggu data kecamatan selesai dimuat
    batasKecamatan.on('load', function () {

        muatKecamatan();

        terapkanFilter('all');

    });

});