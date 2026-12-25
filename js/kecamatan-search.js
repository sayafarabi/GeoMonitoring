/* =====================================
   GEOMONITOR - PENCARIAN KECAMATAN
===================================== */

document.addEventListener('DOMContentLoaded', function () {

    const searchInput = document.getElementById('search-kecamatan');
    const searchButton = document.getElementById('btn-search-kecamatan');
    const datalist = document.getElementById('daftar-kecamatan');

    const map = window.map;
    const batasKecamatan = window.batasKecamatan;

    if (!searchInput || !searchButton || !datalist) {
        console.error('Elemen pencarian tidak ditemukan.');
        return;
    }

    if (!map || !batasKecamatan) {
        console.error('Peta atau layer kecamatan tidak ditemukan.');
        return;
    }

    let daftarKecamatan = [];

    // Mengambil data kecamatan dari BNPB
    function muatDaftarKecamatan() {

        batasKecamatan.eachFeature(function (layer) {

            const nama = layer.feature.properties.WADMKC;

            if (nama) {
                const sudahAda = daftarKecamatan.some(
                    item => item.nama.toLowerCase() === nama.toLowerCase()
                );

                if (!sudahAda) {
                    daftarKecamatan.push({
                        nama: nama,
                        layer: layer
                    });

                    const option = document.createElement('option');
                    option.value = nama;
                    datalist.appendChild(option);
                }
            }

        });

        console.log('Daftar kecamatan:', daftarKecamatan);
    }

    // Memuat data setiap kali layer selesai diperbarui
    batasKecamatan.on('load', muatDaftarKecamatan);

    // Pencarian kecamatan
    function cariKecamatan() {

        const kataKunci = searchInput.value.trim().toLowerCase();

        if (!kataKunci) {
            alert('Masukkan nama kecamatan.');
            return;
        }

        const hasil = daftarKecamatan.find(function (item) {
            return item.nama.toLowerCase() === kataKunci;
        });

        if (!hasil) {
            alert('Kecamatan tidak ditemukan. Pilih nama dari daftar.');
            return;
        }

        const layer = hasil.layer;

        // Zoom menuju wilayah kecamatan
        map.fitBounds(layer.getBounds(), {
            padding: [40, 40],
            maxZoom: 14
        });

        // Buka popup informasi
        layer.openPopup();

        console.log('Kecamatan ditemukan:', hasil.nama);
    }

    searchButton.addEventListener('click', cariKecamatan);

    searchInput.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') {
            cariKecamatan();
        }
    });

});
     