
const NAMA_VARIABEL = ["x", "y", "z", "w", "v", "u"];
const EPSILON = 1e-10;

// ==========================================
// 1. MEMBUAT INPUT MATRIKS
// ==========================================

function buatMatriks() {
    const jumlah = parseInt(document.getElementById("jumlah").value);
    const container = document.getElementById("matriks-input");

    container.innerHTML = "";

    if (isNaN(jumlah) || jumlah < 2 || jumlah > 6) {
        container.innerHTML = "<p>Jumlah variabel harus 2 sampai 6.</p>";
        return;
    }

    const tabel = document.createElement("table");
    tabel.className = "matrix-input-table";

    // Baris judul
    const thead = document.createElement("thead");
    const header = document.createElement("tr");

    for (let j = 0; j < jumlah; j++) {
        const th = document.createElement("th");
        th.textContent = NAMA_VARIABEL[j];
        header.appendChild(th);
    }

    const thKonstanta = document.createElement("th");
    thKonstanta.textContent = "Konstanta";
    header.appendChild(thKonstanta);

    thead.appendChild(header);
    tabel.appendChild(thead);

    // Isi matriks
    const tbody = document.createElement("tbody");

    for (let i = 0; i < jumlah; i++) {
        const tr = document.createElement("tr");

        for (let j = 0; j <= jumlah; j++) {
            const td = document.createElement("td");

            if (j === jumlah) {
                td.className = "konstanta-cell";
            }

            const input = document.createElement("input");

            input.type = "number";
            input.step = "any";
            input.id = `m-${i}-${j}`;
            input.placeholder = "0";
            input.className = "matrix-input";

            td.appendChild(input);
            tr.appendChild(td);
        }

        tbody.appendChild(tr);
    }

    tabel.appendChild(tbody);
    container.appendChild(tabel);

    document.getElementById("hasil").innerHTML = "";
    document.getElementById("hasil-akhir").innerHTML = "";
    document.getElementById("langkah").innerHTML = "";
}

// ==========================================
// 2. FORMAT ANGKA
// ==========================================

function formatAngka(angka) {
    if (Math.abs(angka) < EPSILON) {
        return "0";
    }

    if (Math.abs(angka - Math.round(angka)) < EPSILON) {
        return String(Math.round(angka));
    }

    return Number(angka.toFixed(6)).toString();
}

// ==========================================
// 3. MEMBACA MATRIKS DARI INPUT
// ==========================================

function ambilMatriks() {
    const jumlah = parseInt(document.getElementById("jumlah").value);
    const matriks = [];

    for (let i = 0; i < jumlah; i++) {
        const baris = [];

        for (let j = 0; j <= jumlah; j++) {
            const input = document.getElementById(`m-${i}-${j}`);

            if (!input || input.value.trim() === "") {
                throw new Error(
                    `Baris ${i + 1}, kolom ${j + 1} belum diisi.`
                );
            }

            const nilai = Number(input.value);

            if (!Number.isFinite(nilai)) {
                throw new Error("Masukkan angka yang valid.");
            }

            baris.push(nilai);
        }

        matriks.push(baris);
    }

    return matriks;
}

// ==========================================
// 4. MENAMPILKAN MATRIKS
// ==========================================

function tampilMatriks(matriks) {
    let html = '<table class="matrix-table">';

    matriks.forEach(baris => {
        html += "<tr>";

        baris.forEach((nilai, index) => {
            const kelas = index === baris.length - 1
                ? "konstanta-cell"
                : "";

            html += `
                <td class="${kelas}">
                    ${formatAngka(nilai)}
                </td>
            `;
        });

        html += "</tr>";
    });

    html += "</table>";

    return html;
}

// ==========================================
// 5. MENYIMPAN LANGKAH PERHITUNGAN
// ==========================================

let daftarLangkah = [];

function simpanLangkah(judul, keterangan, matriks) {
    daftarLangkah.push({
        judul,
        keterangan,
        matriks: matriks.map(baris => [...baris])
    });
}

function tampilkanLangkah() {
    const container = document.getElementById("langkah");

    let html = "";

    daftarLangkah.forEach((langkah, index) => {
        html += `
            <div class="langkah-item">
                <h3>Langkah ${index + 1}: ${langkah.judul}</h3>
                <p>${langkah.keterangan}</p>
                ${tampilMatriks(langkah.matriks)}
            </div>
        `;
    });

    container.innerHTML = html;
}

// ==========================================
// 6. OPERASI BARIS ELEMENTER
// ==========================================

// Mengalikan satu baris dengan angka tertentu
function kaliBaris(matriks, baris, pengali) {
    for (let j = 0; j < matriks[baris].length; j++) {
        matriks[baris][j] *= pengali;

        if (Math.abs(matriks[baris][j]) < EPSILON) {
            matriks[baris][j] = 0;
        }
    }
}

// Mengurangi baris target dengan hasil perkalian
// baris acuan dikalikan faktor
function eliminasiBaris(matriks, target, acuan, faktor, kolom) {
    for (let j = 0; j < matriks[target].length; j++) {
        matriks[target][j] -= faktor * matriks[acuan][j];

        if (Math.abs(matriks[target][j]) < EPSILON) {
            matriks[target][j] = 0;
        }
    }

    // Pastikan angka yang sedang dieliminasi benar-benar nol
    matriks[target][kolom] = 0;
}

// ==========================================
// 7. PROSES GAUSS-JORDAN
// ==========================================

function hitungGaussJordan() {
    try {
        daftarLangkah = [];

        const matriks = ambilMatriks();
        const jumlah = matriks.length;

        simpanLangkah(
            "Matriks Awal",
            "Matriks diperoleh dari persamaan SPL yang dimasukkan.",
            matriks
        );

        let barisPivot = 0;
        const kolomPivot = [];

        // --------------------------------------
        // TAHAP 1:
        // MEMBUAT 1 UTAMA DAN NOL DI SEGITIGA BAWAH
        // --------------------------------------

        for (let kolom = 0; kolom < jumlah; kolom++) {

            // Cari angka bukan nol sebagai calon pivot
            let calonPivot = -1;

            for (let i = barisPivot; i < jumlah; i++) {
                if (Math.abs(matriks[i][kolom]) > EPSILON) {
                    calonPivot = i;
                    break;
                }
            }

            // Jika tidak ada calon pivot, lanjut ke kolom berikutnya
            if (calonPivot === -1) {
                continue;
            }

            // Tukar baris jika posisi pivot bernilai nol
            if (calonPivot !== barisPivot) {
                [matriks[calonPivot], matriks[barisPivot]] =
                    [matriks[barisPivot], matriks[calonPivot]];

                simpanLangkah(
                    "Menukar Baris",
                    `Baris ${calonPivot + 1} ditukar dengan baris ${barisPivot + 1} agar mendapatkan calon 1 utama.`,
                    matriks
                );
            }

            // ----------------------------------
            // LANGKAH A:
            // MEMBUAT 1 UTAMA
            // ----------------------------------

            const nilaiPivot = matriks[barisPivot][kolom];

            if (Math.abs(nilaiPivot - 1) > EPSILON) {
                const pengali = 1 / nilaiPivot;

                kaliBaris(matriks, barisPivot, pengali);

                simpanLangkah(
                    "Membuat 1 Utama",
                    `Baris ${barisPivot + 1} dikalikan ${formatAngka(pengali)} agar angka kolom ${kolom + 1} menjadi 1.`,
                    matriks
                );
            } else {
                simpanLangkah(
                    "1 Utama Sudah Terbentuk",
                    `Angka pada baris ${barisPivot + 1} kolom ${kolom + 1} sudah bernilai 1, sehingga tidak perlu diubah.`,
                    matriks
                );
            }

            kolomPivot.push({
                baris: barisPivot,
                kolom: kolom
            });

            // ----------------------------------
            // LANGKAH B:
            // MEMBUAT ANGKA DI BAWAH PIVOT JADI 0
            // ----------------------------------

            for (let i = barisPivot + 1; i < jumlah; i++) {
                const angka = matriks[i][kolom];

                if (Math.abs(angka) < EPSILON) {
                    continue;
                }

                // Baris target dikurangi hasil perkalian
                // baris pivot dengan angka yang dieliminasi
                const faktor = angka;

                eliminasiBaris(
                    matriks,
                    i,
                    barisPivot,
                    faktor,
                    kolom
                );

                simpanLangkah(
                    "Eliminasi Segitiga Bawah",
                    `Baris ${i + 1} dikurangi ${formatAngka(faktor)} kali baris ${barisPivot + 1}, sehingga angka pada baris ${i + 1} kolom ${kolom + 1} menjadi 0.`,
                    matriks
                );
            }

            barisPivot++;
        }

        // --------------------------------------
        // TAHAP 2:
        // MEMERIKSA APAKAH SPL MEMILIKI SOLUSI
        // --------------------------------------

        for (let i = 0; i < jumlah; i++) {
            let semuaKoefisienNol = true;

            for (let j = 0; j < jumlah; j++) {
                if (Math.abs(matriks[i][j]) > EPSILON) {
                    semuaKoefisienNol = false;
                    break;
                }
            }

            if (
                semuaKoefisienNol &&
                Math.abs(matriks[i][jumlah]) > EPSILON
            ) {
                document.getElementById("hasil").innerHTML = `
                    <h2>Hasil Perhitungan</h2>
                    <p class="hasil-error">
                        SPL tidak memiliki solusi karena terdapat baris
                        dengan semua koefisien nol tetapi konstanta tidak nol.
                    </p>
                `;

                tampilkanLangkah();
                document.getElementById("hasil-akhir").innerHTML = "";
                return;
            }
        }

        // --------------------------------------
        // TAHAP 3:
        // MEMBUAT ANGKA DI SEGITIGA ATAS JADI 0
        // DIMULAI DARI KOLOM PALING KANAN
        // --------------------------------------

        for (let p = kolomPivot.length - 1; p >= 0; p--) {
            const pivot = kolomPivot[p];

            const baris = pivot.baris;
            const kolom = pivot.kolom;

            // Pastikan angka pivot bernilai 1
            for (let i = baris - 1; i >= 0; i--) {
                const angka = matriks[i][kolom];

                if (Math.abs(angka) < EPSILON) {
                    continue;
                }

                const faktor = angka;

                eliminasiBaris(
                    matriks,
                    i,
                    baris,
                    faktor,
                    kolom
                );

                simpanLangkah(
                    "Eliminasi Segitiga Atas",
                    `Baris ${i + 1} dikurangi ${formatAngka(faktor)} kali baris ${baris + 1}, sehingga angka pada baris ${i + 1} kolom ${kolom + 1} menjadi 0.`,
                    matriks
                );
            }
        }

        // --------------------------------------
        // TAHAP 4:
        // MENAMPILKAN HASIL AKHIR
        // --------------------------------------

        tampilkanLangkah();
        tampilkanHasilAkhir(matriks, kolomPivot, jumlah);

    } catch (error) {
        document.getElementById("hasil").innerHTML = `
            <p class="hasil-error">${error.message}</p>
        `;
    }
}

// ==========================================
// 8. MENAMPILKAN HASIL AKHIR
// ==========================================

function tampilkanHasilAkhir(matriks, kolomPivot, jumlah) {
    const hasil = document.getElementById("hasil");
    const hasilAkhir = document.getElementById("hasil-akhir");

    const jumlahPivot = kolomPivot.length;

    let html = `
        <h2>Hasil Perhitungan</h2>
        ${tampilMatriks(matriks)}
    `;

    if (jumlahPivot < jumlah) {
        html += `
            <h3>SPL Memiliki Banyak Solusi</h3>
            <p>
                Sistem persamaan memiliki variabel bebas,
                sehingga solusinya tidak tunggal.
            </p>
        `;

        hasil.innerHTML = html;
        hasilAkhir.innerHTML = "";
        return;
    }

    html += `<h3>Solusi SPL</h3>`;

    let solusiHTML = `
        <div class="solusi-container">
    `;

    for (let i = 0; i < jumlah; i++) {
        const nama = NAMA_VARIABEL[i];
        const nilai = matriks[i][jumlah];

        solusiHTML += `
            <p>
                <strong>${nama}</strong> =
                ${formatAngka(nilai)}
            </p>
        `;
    }

    solusiHTML += `</div>`;

    hasil.innerHTML = html;
    hasilAkhir.innerHTML = solusiHTML;
}

// ==========================================
// 9. RESET FORM
// ==========================================

function resetForm() {
    document.getElementById("matriks-input").innerHTML = "";
    document.getElementById("hasil").innerHTML = "";
    document.getElementById("hasil-akhir").innerHTML = "";
    document.getElementById("langkah").innerHTML = "";

    document.getElementById("jumlah").value = "3";

    daftarLangkah = [];
}
