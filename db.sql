-- Database: kasir_umkm
-- Dibuat untuk Aplikasi Kasir UMKM Sederhana

CREATE DATABASE IF NOT EXISTS kasir_umkm;
USE kasir_umkm;

-- Tabel Pelanggan
CREATE TABLE pelanggan (
    id_pelanggan INT PRIMARY KEY AUTO_INCREMENT,
    nama_pelanggan VARCHAR(100) NOT NULL,
    no_telepon VARCHAR(15),
    alamat TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Tabel Produk
CREATE TABLE produk (
    id_produk INT PRIMARY KEY AUTO_INCREMENT,
    nama_produk VARCHAR(100) NOT NULL,
    harga DECIMAL(10,2) NOT NULL,
    stok INT NOT NULL DEFAULT 0,
    kategori VARCHAR(50),
    deskripsi TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Tabel Penjualan
CREATE TABLE penjualan (
    id_penjualan INT PRIMARY KEY AUTO_INCREMENT,
    id_pelanggan INT,
    tanggal_penjualan DATETIME DEFAULT CURRENT_TIMESTAMP,
    total_harga DECIMAL(10,2) NOT NULL,
    bayar DECIMAL(10,2) NOT NULL,
    kembalian DECIMAL(10,2) NOT NULL,
    status ENUM('selesai', 'pending', 'batal') DEFAULT 'selesai',
    FOREIGN KEY (id_pelanggan) REFERENCES pelanggan(id_pelanggan) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Tabel Detail Penjualan
CREATE TABLE detail_penjualan (
    id_detail INT PRIMARY KEY AUTO_INCREMENT,
    id_penjualan INT NOT NULL,
    id_produk INT NOT NULL,
    jumlah INT NOT NULL,
    harga_satuan DECIMAL(10,2) NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (id_penjualan) REFERENCES penjualan(id_penjualan) ON DELETE CASCADE,
    FOREIGN KEY (id_produk) REFERENCES produk(id_produk) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Insert Data Dummy untuk Pelanggan
INSERT INTO pelanggan (nama_pelanggan, no_telepon, alamat) VALUES
('Umum', '-', '-'),
('Budi Santoso', '081234567890', 'Jl. Merdeka No. 10, Jakarta'),
('Siti Aminah', '082345678901', 'Jl. Sudirman No. 25, Bandung'),
('Andi Wijaya', '083456789012', 'Jl. Gajah Mada No. 15, Surabaya'),
('Dewi Lestari', '084567890123', 'Jl. Diponegoro No. 30, Yogyakarta');

-- Insert Data Dummy untuk Produk
INSERT INTO produk (nama_produk, harga, stok, kategori, deskripsi) VALUES
('Kopi Arabica 100g', 45000.00, 50, 'Minuman', 'Kopi arabica premium kualitas ekspor'),
('Teh Hijau 50g', 25000.00, 75, 'Minuman', 'Teh hijau organik tanpa pengawet'),
('Gula Pasir 1kg', 15000.00, 100, 'Sembako', 'Gula pasir putih kristal'),
('Minyak Goreng 2L', 32000.00, 80, 'Sembako', 'Minyak goreng sawit berkualitas'),
('Beras Premium 5kg', 75000.00, 60, 'Sembako', 'Beras premium pulen dan wangi'),
('Susu UHT 1L', 18000.00, 90, 'Minuman', 'Susu UHT full cream'),
('Telur Ayam 1kg', 28000.00, 45, 'Protein', 'Telur ayam negeri segar'),
('Mie Instan', 3500.00, 200, 'Makanan', 'Mie instan rasa ayam bawang'),
('Sabun Mandi', 5000.00, 150, 'Kebutuhan', 'Sabun mandi batangan'),
('Pasta Gigi', 12000.00, 100, 'Kebutuhan', 'Pasta gigi keluarga ukuran besar');

-- Insert Data Dummy Penjualan (untuk testing)
INSERT INTO penjualan (id_pelanggan, total_harga, bayar, kembalian) VALUES
(2, 90000.00, 100000.00, 10000.00),
(3, 50000.00, 50000.00, 0.00);

-- Insert Data Dummy Detail Penjualan
INSERT INTO detail_penjualan (id_penjualan, id_produk, jumlah, harga_satuan, subtotal) VALUES
(1, 1, 2, 45000.00, 90000.00),
(2, 2, 2, 25000.00, 50000.00);

-- View untuk Laporan Penjualan
CREATE VIEW view_laporan_penjualan AS
SELECT 
    p.id_penjualan,
    p.tanggal_penjualan,
    pl.nama_pelanggan,
    p.total_harga,
    p.bayar,
    p.kembalian,
    p.status
FROM penjualan p
LEFT JOIN pelanggan pl ON p.id_pelanggan = pl.id_pelanggan
ORDER BY p.tanggal_penjualan DESC;