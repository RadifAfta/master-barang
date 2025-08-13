-- Create database
CREATE DATABASE IF NOT EXISTS inventory_db;
USE inventory_db;

-- Table: kategori_barang
CREATE TABLE kategori_barang (
  kode_kategori VARCHAR(10) PRIMARY KEY,
  nama_kategori VARCHAR(100) NOT NULL,
  keterangan TEXT
);

-- Table: master_barang
CREATE TABLE master_barang (
  kode_barang VARCHAR(20) PRIMARY KEY,
  nama_barang VARCHAR(100) NOT NULL,
  tanggal_pembuatan DATE NOT NULL,
  kategori VARCHAR(10),
  satuan VARCHAR(20),
  ada_stock BOOLEAN DEFAULT TRUE,
  keterangan TEXT,
  stock INT DEFAULT 0,
  FOREIGN KEY (kategori) REFERENCES kategori_barang(kode_kategori)
);

-- Insert sample data
INSERT INTO kategori_barang (kode_kategori, nama_kategori, keterangan) VALUES
('KT001', 'Elektronik', 'Kategori barang elektronik'),
('KT002', 'Furniture', 'Kategori barang furniture'),
('KT003', 'Pakaian', 'Kategori barang pakaian'),
('KT004', 'Makanan', 'Kategori makanan dan minuman'),
('KT005', 'Alat Tulis', 'Kategori alat tulis kantor'),
('KT006', 'Olahraga', 'Kategori perlengkapan olahraga');

INSERT INTO master_barang (kode_barang, nama_barang, tanggal_pembuatan, kategori, satuan, ada_stock, keterangan, stock) VALUES
('BR001', 'Laptop Dell', '2024-01-15', 'KT001', 'PCS', TRUE, 'Laptop untuk kantor', 25),
('BR002', 'Mouse Wireless', '2024-01-20', 'KT001', 'PCS', TRUE, 'Mouse gaming', 50),
('BR003', 'Meja Kantor', '2024-02-01', 'KT002', 'PCS', TRUE, 'Meja kayu', 15),
('BR004', 'Kursi Ergonomis', '2024-02-05', 'KT002', 'PCS', FALSE, 'Kursi kantor', 0),
('BR005', 'Kemeja Formal', '2024-02-10', 'KT003', 'PCS', TRUE, 'Kemeja putih', 100),
('BR006', 'Printer Epson', '2024-02-12', 'KT001', 'PCS', TRUE, 'Printer kantor', 10),
('BR007', 'Pensil 2B', '2024-02-15', 'KT005', 'PCS', TRUE, 'Pensil untuk menulis', 200),
('BR008', 'Bola Sepak', '2024-02-18', 'KT006', 'PCS', TRUE, 'Bola untuk olahraga', 30),
('BR009', 'Notebook', '2024-02-20', 'KT005', 'PCS', TRUE, 'Buku catatan', 120),
('BR010', 'Jas Hujan', '2024-02-22', 'KT003', 'PCS', TRUE, 'Jas hujan dewasa', 60),
('BR011', 'Lemari Arsip', '2024-02-25', 'KT002', 'PCS', TRUE, 'Lemari dokumen', 8),
('BR012', 'Sepatu Olahraga', '2024-02-28', 'KT006', 'PCS', TRUE, 'Sepatu lari', 40),
('BR013', 'Smartphone Samsung', '2024-03-01', 'KT001', 'PCS', TRUE, 'HP Android', 35),
('BR014', 'Kaos Polos', '2024-03-03', 'KT003', 'PCS', TRUE, 'Kaos berbagai warna', 150),
('BR015', 'Roti Tawar', '2024-03-05', 'KT004', 'PCS', TRUE, 'Roti untuk sarapan', 80),
('BR016', 'Pulpen Biru', '2024-03-07', 'KT005', 'PCS', TRUE, 'Pulpen tinta biru', 300),
('BR017', 'Susu UHT', '2024-03-09', 'KT004', 'PCS', TRUE, 'Susu kotak', 90),
('BR018', 'Rak Buku', '2024-03-11', 'KT002', 'PCS', TRUE, 'Rak untuk buku', 12),
('BR019', 'Headset Bluetooth', '2024-03-13', 'KT001', 'PCS', TRUE, 'Headset wireless', 22),
('BR020', 'Celana Jeans', '2024-03-15', 'KT003', 'PCS', TRUE, 'Celana panjang', 70);